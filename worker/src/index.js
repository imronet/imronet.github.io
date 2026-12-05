/**
 * ============================================================================
 * IM.RONET.SITE // TELEMETRY & AUDIO PREVIEW CLOUDFLARE WORKER
 * Pure ES module Worker -- Zero npm dependencies
 * ============================================================================
 * Endpoints:
 *   GET /health              -> { ok: true }
 *   GET /now-playing         -> Spotify currently-playing (15s edge cache)
 *   GET /tracks?ids=...      -> iTunes Lookup metadata (country=CO, 1h cache)
 *   GET /preview/:trackId    -> CORS-enabled M4A preview stream proxy
 * ============================================================================
 */

const TRACK_ID_RE = /^\d{4,15}$/;
const PREVIEW_PATH_RE = /^\/preview\/(\d{4,15})$/;
const RANGE_HEADER_RE = /^bytes=\d*-\d*(,\s*\d*-\d*)*$/;
const ALLOWED_PREVIEW_HOST = "audio-ssl.itunes.apple.com";
const MAX_TRACK_IDS = 10;

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_NOW_PLAYING_URL =
  "https://api.spotify.com/v1/me/player/currently-playing";
const ITUNES_LOOKUP_BASE = "https://itunes.apple.com/lookup";
const ITUNES_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const NOW_PLAYING_TTL_SECONDS = 15;
const TRACKS_TTL_SECONDS = 3600;
const PREVIEW_META_TTL_SECONDS = 3600;
const PREVIEW_STREAM_TTL_SECONDS = 1800;

// Isolate-local short-lived Spotify access token cache
let spotifyTokenCache = {
  accessToken: null,
  expiresAt: 0,
};

/* ============================================================================
   CORS & RESPONSE HELPERS
   ============================================================================ */

function parseAllowedOrigins(env) {
  const raw = typeof env?.ALLOWED_ORIGINS === "string" ? env.ALLOWED_ORIGINS : "";
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
  );
}

function getCorsContext(request, env) {
  const origin = request.headers.get("Origin");
  const allowedOrigins = parseAllowedOrigins(env);
  const isAllowed = Boolean(origin && allowedOrigins.has(origin));
  return { origin, isAllowed };
}

function applyCorsHeaders(headers, cors, extraExpose = false) {
  headers.set("Vary", "Origin");
  if (cors.isAllowed && cors.origin) {
    headers.set("Access-Control-Allow-Origin", cors.origin);
    if (extraExpose) {
      headers.set(
        "Access-Control-Expose-Headers",
        "Content-Length, Content-Range, Accept-Ranges"
      );
    }
  } else {
    headers.delete("Access-Control-Allow-Origin");
  }
  return headers;
}

function jsonResponse(
  body,
  status,
  cors,
  cacheControl = "no-store",
  extraHeaders = null
) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
  });
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      if (value !== undefined && value !== null) {
        headers.set(key, String(value));
      }
    }
  }
  applyCorsHeaders(headers, cors);
  return new Response(JSON.stringify(body), { status, headers });
}

function handleOptions(request, cors) {
  if (cors.origin && !cors.isAllowed) {
    const headers = new Headers({ Vary: "Origin" });
    return new Response(null, { status: 403, headers });
  }

  const headers = new Headers({
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range",
    "Access-Control-Max-Age": "86400",
  });
  if (cors.isAllowed && cors.origin) {
    headers.set("Access-Control-Allow-Origin", cors.origin);
  }
  return new Response(null, { status: 204, headers });
}

function withCorsClone(cachedResponse, cors, extraExpose = false) {
  const headers = new Headers(cachedResponse.headers);
  applyCorsHeaders(headers, cors, extraExpose);
  return new Response(cachedResponse.body, {
    status: cachedResponse.status,
    statusText: cachedResponse.statusText,
    headers,
  });
}

function isValidPreviewUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.toLowerCase() === ALLOWED_PREVIEW_HOST &&
      parsed.port === "" &&
      parsed.username === "" &&
      parsed.password === "" &&
      parsed.pathname.toLowerCase().endsWith(".m4a")
    );
  } catch {
    return false;
  }
}

/* ============================================================================
   SPOTIFY: GET /now-playing
   ============================================================================ */

async function getSpotifyAccessToken(env, forceRefresh = false) {
  const now = Date.now();
  if (
    !forceRefresh &&
    spotifyTokenCache.accessToken &&
    now < spotifyTokenCache.expiresAt
  ) {
    return spotifyTokenCache.accessToken;
  }

  const credentials = btoa(
    `${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`
  );
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: env.SPOTIFY_REFRESH_TOKEN,
  });

  const tokenRes = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!tokenRes.ok) {
    spotifyTokenCache = { accessToken: null, expiresAt: 0 };
    return null;
  }

  const tokenData = await tokenRes.json();
  if (!tokenData || typeof tokenData.access_token !== "string") {
    spotifyTokenCache = { accessToken: null, expiresAt: 0 };
    return null;
  }

  const expiresInSec = Number(tokenData.expires_in) || 3600;
  const ttlMs = Math.max(0, expiresInSec - 60) * 1000;
  spotifyTokenCache = {
    accessToken: tokenData.access_token,
    expiresAt: Date.now() + ttlMs,
  };

  return spotifyTokenCache.accessToken;
}

async function fetchSpotifyCurrentlyPlaying(env) {
  let token = await getSpotifyAccessToken(env, false);
  if (!token) return { isPlaying: false };

  let res = await fetch(SPOTIFY_NOW_PLAYING_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  // Refresh once on expired/revoked isolate-cached access token
  if (res.status === 401) {
    token = await getSpotifyAccessToken(env, true);
    if (!token) return { isPlaying: false };
    res = await fetch(SPOTIFY_NOW_PLAYING_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
  }

  if (res.status === 204 || !res.ok) {
    return { isPlaying: false };
  }

  const data = await res.json();
  if (
    !data ||
    data.is_playing !== true ||
    data.currently_playing_type !== "track" ||
    !data.item
  ) {
    return { isPlaying: false };
  }

  const title =
    typeof data.item.name === "string" ? data.item.name.trim() : "";
  const artist = Array.isArray(data.item.artists)
    ? data.item.artists
        .map((entry) => (typeof entry?.name === "string" ? entry.name.trim() : ""))
        .filter(Boolean)
        .join(", ")
    : "";
  const url =
    typeof data.item.external_urls?.spotify === "string"
      ? data.item.external_urls.spotify
      : "";

  if (!title || !artist) {
    return { isPlaying: false };
  }

  return {
    isPlaying: true,
    title,
    artist,
    url,
  };
}

async function handleNowPlaying(request, env, ctx, cors) {
  const hasSecrets = Boolean(
    env?.SPOTIFY_CLIENT_ID &&
      env?.SPOTIFY_CLIENT_SECRET &&
      env?.SPOTIFY_REFRESH_TOKEN
  );

  if (!hasSecrets) {
    return jsonResponse({ isPlaying: false }, 200, cors, "no-store");
  }

  const cache = caches.default;
  const cacheUrl = new URL("/__cache/now-playing", request.url);
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

  const cached = await cache.match(cacheKey);
  if (cached) {
    return withCorsClone(cached, cors);
  }

  try {
    const payload = await fetchSpotifyCurrentlyPlaying(env);
    const cacheControl = `public, max-age=${NOW_PLAYING_TTL_SECONDS}`;
    const bodyText = JSON.stringify(payload);

    const cacheCopy = new Response(bodyText, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": cacheControl,
        "X-Content-Type-Options": "nosniff",
      },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheCopy));

    return jsonResponse(payload, 200, cors, cacheControl);
  } catch {
    return jsonResponse({ isPlaying: false }, 200, cors, "no-store");
  }
}

/* ============================================================================
   ITUNES LOOKUP: GET /tracks?ids=...
   ============================================================================ */

async function lookupItunesRaw(ids) {
  const lookupUrl = `${ITUNES_LOOKUP_BASE}?id=${encodeURIComponent(
    ids.join(",")
  )}&country=CO`;
  const res = await fetch(lookupUrl, {
    headers: {
      Accept: "application/json",
      "User-Agent": ITUNES_USER_AGENT,
    },
  });
  if (res.status !== 200) {
    console.warn(`[itunes-lookup] upstream returned status ${res.status}`);
    return { ok: false, status: res.status, results: null };
  }
  const data = await res.json();
  return {
    ok: true,
    status: res.status,
    results: Array.isArray(data?.results) ? data.results : [],
  };
}

async function handleTracks(request, url, ctx, cors) {
  const rawIds = url.searchParams.get("ids") || "";
  const parsedIds = rawIds
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (parsedIds.length === 0 || parsedIds.length > MAX_TRACK_IDS) {
    return jsonResponse(
      { error: "Provide between 1 and 10 valid numeric track IDs." },
      400,
      cors
    );
  }

  const uniqueIds = [];
  const seen = new Set();
  for (const id of parsedIds) {
    if (!TRACK_ID_RE.test(id)) {
      return jsonResponse({ error: "Invalid track ID format." }, 400, cors);
    }
    if (!seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  const cache = caches.default;
  const cacheUrl = new URL(
    `/__cache/tracks?ids=${uniqueIds.join(",")}`,
    request.url
  );
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

  const cached = await cache.match(cacheKey);
  if (cached) {
    return withCorsClone(cached, cors);
  }

  try {
    const lookup = await lookupItunesRaw(uniqueIds);
    if (!lookup.ok) {
      const diagHeaders =
        Number.isFinite(lookup.status)
          ? { "X-Upstream-Status": String(lookup.status) }
          : null;
      return jsonResponse(
        { error: "Upstream lookup failed." },
        502,
        cors,
        "no-store",
        diagHeaders
      );
    }
    const results = lookup.results;

    const byId = new Map();
    for (const item of results) {
      if (!item || item.wrapperType !== "track" || !item.trackId) continue;
      const idStr = String(item.trackId);
      byId.set(idStr, {
        id: idStr,
        title: typeof item.trackName === "string" ? item.trackName : "",
        artist: typeof item.artistName === "string" ? item.artistName : "",
        durationMs: Number.isFinite(item.trackTimeMillis)
          ? item.trackTimeMillis
          : 0,
        trackViewUrl:
          typeof item.trackViewUrl === "string" ? item.trackViewUrl : "",
        hasPreview: isValidPreviewUrl(item.previewUrl),
      });
    }

    const sanitized = uniqueIds
      .map((id) => byId.get(id))
      .filter(Boolean);

    const cacheControl = `public, max-age=${TRACKS_TTL_SECONDS}`;
    const cacheCopy = new Response(JSON.stringify(sanitized), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": cacheControl,
        "X-Content-Type-Options": "nosniff",
      },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheCopy));

    return jsonResponse(sanitized, 200, cors, cacheControl);
  } catch {
    return jsonResponse({ error: "Upstream lookup error." }, 502, cors);
  }
}

/* ============================================================================
   AUDIO PREVIEW PROXY: GET /preview/:trackId
   ============================================================================ */

async function resolvePreviewUrl(request, trackId, ctx) {
  const cache = caches.default;
  const cacheUrl = new URL(`/__cache/preview-meta/${trackId}`, request.url);
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

  const cached = await cache.match(cacheKey);
  if (cached) {
    const data = await cached.json();
    return {
      found: Boolean(data?.found),
      previewUrl: typeof data?.previewUrl === "string" ? data.previewUrl : "",
    };
  }

  const lookup = await lookupItunesRaw([trackId]);
  if (!lookup.ok) {
    return { error: true, upstreamStatus: lookup.status };
  }
  const results = lookup.results;

  const match = results.find(
    (item) => item && item.wrapperType === "track" && String(item.trackId) === trackId
  );

  const resolved = {
    found: Boolean(match && typeof match.previewUrl === "string" && match.previewUrl),
    previewUrl:
      match && typeof match.previewUrl === "string" ? match.previewUrl : "",
  };

  if (resolved.found) {
    const cacheCopy = new Response(JSON.stringify(resolved), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": `public, max-age=${PREVIEW_META_TTL_SECONDS}`,
      },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheCopy));
  }

  return resolved;
}

async function handlePreview(request, url, trackId, ctx, cors) {
  if (!TRACK_ID_RE.test(trackId)) {
    return jsonResponse({ error: "Invalid trackId." }, 400, cors);
  }

  let resolved;
  try {
    resolved = await resolvePreviewUrl(request, trackId, ctx);
  } catch {
    resolved = { error: true, upstreamStatus: null };
  }

  let targetUrl = "";
  if (resolved.error) {
    const fallbackParam = url.searchParams.get("u");
    if (fallbackParam) {
      if (!isValidPreviewUrl(fallbackParam)) {
        return jsonResponse({ error: "Blocked preview origin." }, 403, cors);
      }
      targetUrl = fallbackParam;
    } else {
      const diagHeaders =
        Number.isFinite(resolved.upstreamStatus)
          ? { "X-Upstream-Status": String(resolved.upstreamStatus) }
          : null;
      return jsonResponse(
        { error: "Upstream lookup failed." },
        502,
        cors,
        "no-store",
        diagHeaders
      );
    }
  } else {
    if (!resolved.found || !resolved.previewUrl) {
      return jsonResponse({ error: "Preview not available." }, 404, cors);
    }
    if (!isValidPreviewUrl(resolved.previewUrl)) {
      return jsonResponse({ error: "Blocked preview origin." }, 403, cors);
    }
    targetUrl = resolved.previewUrl;
  }

  const upstreamHeaders = new Headers();
  const rangeHeader = request.headers.get("Range");
  if (rangeHeader && RANGE_HEADER_RE.test(rangeHeader.trim())) {
    upstreamHeaders.set("Range", rangeHeader.trim());
  }

  const method = request.method === "HEAD" ? "HEAD" : "GET";

  let upstreamRes;
  try {
    upstreamRes = await fetch(targetUrl, {
      method,
      headers: upstreamHeaders,
      redirect: "manual",
    });

    // Follow at most 1 redirect ONLY if Location stays on https://audio-ssl.itunes.apple.com/*.m4a
    if (upstreamRes.status >= 300 && upstreamRes.status < 400) {
      const location = upstreamRes.headers.get("Location");
      let redirectUrl = "";
      if (location) {
        try {
          redirectUrl = new URL(location, targetUrl).toString();
        } catch {
          redirectUrl = "";
        }
      }
      if (!isValidPreviewUrl(redirectUrl)) {
        return jsonResponse({ error: "Upstream redirect rejected." }, 502, cors);
      }
      upstreamRes = await fetch(redirectUrl, {
        method,
        headers: upstreamHeaders,
        redirect: "manual",
      });
    }
  } catch {
    return jsonResponse({ error: "Upstream audio fetch failed." }, 502, cors);
  }

  // Strictly block any further redirects
  if (upstreamRes.status >= 300 && upstreamRes.status < 400) {
    return jsonResponse({ error: "Upstream redirect rejected." }, 502, cors);
  }

  if (upstreamRes.status === 404) {
    return jsonResponse({ error: "Preview audio not found." }, 404, cors);
  }

  if (upstreamRes.status !== 200 && upstreamRes.status !== 206) {
    return jsonResponse({ error: "Upstream audio unavailable." }, 502, cors);
  }

  const outHeaders = new Headers();
  outHeaders.set(
    "Content-Type",
    upstreamRes.headers.get("Content-Type") || "audio/mp4"
  );

  const contentLength = upstreamRes.headers.get("Content-Length");
  if (contentLength) outHeaders.set("Content-Length", contentLength);

  const contentRange = upstreamRes.headers.get("Content-Range");
  if (contentRange) outHeaders.set("Content-Range", contentRange);

  outHeaders.set(
    "Accept-Ranges",
    upstreamRes.headers.get("Accept-Ranges") || "bytes"
  );
  outHeaders.set("Cache-Control", `public, max-age=${PREVIEW_STREAM_TTL_SECONDS}`);
  outHeaders.set("X-Content-Type-Options", "nosniff");
  applyCorsHeaders(outHeaders, cors, true);

  return new Response(
    request.method === "HEAD" ? null : upstreamRes.body,
    {
      status: upstreamRes.status,
      headers: outHeaders,
    }
  );
}

/* ============================================================================
   MAIN FETCH ROUTER
   ============================================================================ */

export default {
  async fetch(request, env, ctx) {
    const cors = getCorsContext(request, env);

    if (request.method === "OPTIONS") {
      return handleOptions(request, cors);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse({ error: "Method not allowed." }, 405, cors);
    }

    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/health") {
      return jsonResponse({ ok: true }, 200, cors, "no-store");
    }

    if (pathname === "/now-playing") {
      return handleNowPlaying(request, env, ctx, cors);
    }

    if (pathname === "/tracks") {
      return handleTracks(request, url, ctx, cors);
    }

    const previewMatch = pathname.match(PREVIEW_PATH_RE);
    if (previewMatch) {
      return handlePreview(request, url, previewMatch[1], ctx, cors);
    }

    return jsonResponse({ error: "Not found." }, 404, cors);
  },
};
