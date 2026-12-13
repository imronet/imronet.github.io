/**
 * ============================================================================
 * IM.RONET.SITE // TELEMETRY & AUDIO PREVIEW CLOUDFLARE WORKER
 * Pure ES module Worker -- Zero npm dependencies
 * ============================================================================
 * Endpoints:
 *   GET /health              -> { ok: true }
 *   GET /now-playing         -> Spotify currently-playing (15s edge cache)
 *   GET /now-playing.svg     -> Self-contained Spotify badge (dark or light)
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

async function getSpotifyAccessToken(env, forceRefresh, signal) {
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
    signal,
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

async function fetchSpotifyCurrentlyPlaying(env, signal) {
  let token = await getSpotifyAccessToken(env, false, signal);
  if (!token) return { isPlaying: false };

  let res = await fetch(SPOTIFY_NOW_PLAYING_URL, {
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  // Refresh once on expired/revoked isolate-cached access token
  if (res.status === 401) {
    token = await getSpotifyAccessToken(env, true, signal);
    if (!token) return { isPlaying: false };
    res = await fetch(SPOTIFY_NOW_PLAYING_URL, {
      signal,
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
    album: typeof data.item.album?.name === "string" ? data.item.album.name : "",
    artwork: selectThumbnail(data.item.album?.images),
  };
}

async function getNowPlaying(request, env, ctx, signal) {
  const standby = { payload: { isPlaying: false }, cacheControl: "no-store" };
  const hasSecrets = Boolean(
    env?.SPOTIFY_CLIENT_ID &&
      env?.SPOTIFY_CLIENT_SECRET &&
      env?.SPOTIFY_REFRESH_TOKEN
  );

  if (!hasSecrets) return standby;

  try {
    const cache = caches.default;
    const cacheKey = new Request(new URL("/__cache/now-playing", request.url));
    const cacheControl = `public, max-age=${NOW_PLAYING_TTL_SECONDS}`;
    const cached = await cache.match(cacheKey);
    if (cached) return { payload: await cached.json(), cacheControl };

    const payload = await fetchSpotifyCurrentlyPlaying(env, signal);
    const cacheCopy = Response.json(payload, {
      headers: { "Cache-Control": cacheControl },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheCopy));
    return { payload, cacheControl };
  } catch {
    return standby;
  }
}

async function handleNowPlaying(request, env, ctx, cors) {
  const { payload, cacheControl } = await getNowPlaying(request, env, ctx);
  // Keep the public JSON contract independent of badge-only fields.
  const { isPlaying, title, artist, url } = payload;
  return jsonResponse({ isPlaying, title, artist, url }, 200, cors, cacheControl);
}

/* ============================================================================
   SPOTIFY: GET /now-playing.svg
   ============================================================================ */

const MAX_ART_BYTES = 262144;
const BADGE_HEADERS = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  "Cache-Control": "no-cache, max-age=30, s-maxage=30, stale-while-revalidate=60",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
  Vary: "Accept-Encoding",
};
const BADGE_THEMES = {
  dark: { bg: "#0D0D0D", border: "#262626", text: "#EDE9DD", meta: "#8E8C84" },
  light: { bg: "#F6F4EE", border: "#D6D1C4", text: "#161614", meta: "#5F5C54" },
};

function thumbnailUrl(value) {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.hostname === "i.scdn.co" &&
      !url.port && !url.username && !url.password
    ) return url.href;
  } catch {
    return "";
  }
  return "";
}

function selectThumbnail(images) {
  if (!Array.isArray(images)) return "";
  let smallest = Infinity;
  let thumbnail = "";
  for (const image of images) {
    // Spotify's small square cover is typically 64px.
    if (
      !Number.isInteger(image?.width) ||
      image.width !== image.height ||
      image.width < 64 ||
      image.width >= smallest
    ) {
      continue;
    }
    const url = thumbnailUrl(image.url);
    if (url) {
      thumbnail = url;
      smallest = image.width;
    }
  }
  return thumbnail;
}

function matchesImageType(bytes, type) {
  switch (type) {
    case "image/jpeg":
      return bytes.startsWith("\xff\xd8\xff");
    case "image/png":
      return bytes.startsWith("\x89PNG\r\n\x1a\n");
    case "image/webp":
      return bytes.startsWith("RIFF") && bytes.slice(8, 12) === "WEBP";
    default:
      return false;
  }
}

async function embedThumbnail(artwork) {
  const url = thumbnailUrl(artwork);
  if (!url) return "";
  try {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(2500),
    });
    const type = res.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
    if (
      res.status !== 200 || !res.body ||
      !["image/jpeg", "image/png", "image/webp"].includes(type) ||
      Number(res.headers.get("Content-Length")) > MAX_ART_BYTES
    ) {
      await res.body?.cancel();
      return "";
    }

    // Enforce the cap even for chunked bodies and inaccurate Content-Length.
    const reader = res.body.getReader();
    let binary = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (binary.length + value.byteLength > MAX_ART_BYTES) {
        await reader.cancel();
        return "";
      }
      for (let i = 0; i < value.length; i += 8192) {
        binary += String.fromCharCode(...value.subarray(i, i + 8192));
      }
    }
    if (matchesImageType(binary, type)) return `data:${type};base64,${btoa(binary)}`;
  } catch {
    // Artwork is optional. Keep the track visible on timeouts and network errors.
  }
  return "";
}

function cleanLabel(value) {
  return typeof value === "string"
    ? value.replace(/[\x00-\x1f\x7f\ud800-\udfff\ufffe\uffff]/gu, "").trim()
    : "";
}

function svgLabel(value, columns) {
  // Reserve two monospace cells for potentially wide fallback glyphs.
  let width = 0;
  let end = 0;
  for (const char of value) {
    width += char.codePointAt(0) > 255 ? 2 : 1;
    if (width <= columns - 3) end += char.length;
    if (width > columns) {
      value = value.slice(0, end).trimEnd() + "...";
      break;
    }
  }
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderBadge(theme, track, artwork) {
  const { bg, border, text, meta } = theme;
  const title = cleanLabel(track?.title);
  const artist = cleanLabel(track?.artist);
  const album = cleanLabel(track?.album);
  const active = Boolean(track?.isPlaying && title && artist);
  const status = active ? "SIGNAL // NOW PLAYING" : "SIGNAL // STANDBY";
  const signal = active ? "#FF5A3A" : meta;
  const credits = album
    ? `${svgLabel(artist, 32)} · ${svgLabel(album, 32)}`
    : svgLabel(artist, 67);
  const cover = active && artwork
    ? `<defs><clipPath id="cover"><rect x="28" y="18" width="76" height="76" rx="2"/></clipPath></defs>
  <image x="28" y="18" width="76" height="76" clip-path="url(#cover)" href="${artwork}"/>`
    : `<g transform="translate(66 56)" fill="none" stroke="${border}">
    <circle r="28" stroke="${meta}"/><circle r="23"/><circle r="19"/>
    <circle r="10" fill="${border}"/><circle r="3" fill="${bg}" stroke="${meta}"/>
    <path d="M-22 -7a23 23 0 0 1 15 -15M22 7a23 23 0 0 1 -15 15" stroke="${meta}"/>
  </g>`;
  const lines = active
    ? `<text x="128" y="63" font-size="20" font-weight="bold" fill="${text}">${svgLabel(title, 50)}</text>
  <text x="128" y="89" font-size="15">${credits}</text>`
    : `<text x="128" y="73" font-size="16">No active playback on Spotify</text>`;
  const waveform = active
    ? "M760 26v4m6 -7v10m6 -8v6m6 -12v18m6 -14v10m6 -7v4m6 -10v16m6 -12v8m6 -6v4"
    : "M760 28h52";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="112" viewBox="0 0 840 112" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" style="font-variant-numeric:tabular-nums" fill="${meta}">
  <title>${status}</title>
  <rect x="0.5" y="0.5" width="839" height="111" rx="8" fill="${bg}" stroke="${border}"/>
  ${cover}
  <rect x="28.5" y="18.5" width="75" height="75" rx="2" fill="none" stroke="${border}"/>
  <circle cx="132" cy="${active ? 28 : 41}" r="4" fill="${signal}"/>
  <text x="148" y="${active ? 33 : 46}" font-size="13" letter-spacing="1">${status}</text>
  <path d="${waveform}" stroke="${signal}" stroke-width="2"/>
  ${lines}
</svg>`;
}

async function handleNowPlayingSvg(request, url, env, ctx) {
  const theme = url.searchParams.get("theme") === "light"
    ? BADGE_THEMES.light
    : BADGE_THEMES.dark;
  let svg;
  try {
    const { payload } = await getNowPlaying(request, env, ctx, AbortSignal.timeout(5000));
    const artwork = payload.isPlaying ? await embedThumbnail(payload.artwork) : "";
    svg = renderBadge(theme, payload, artwork);
  } catch {
    svg = renderBadge(theme);
  }
  return new Response(request.method === "HEAD" ? null : svg, { headers: BADGE_HEADERS });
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

    if (pathname === "/now-playing.svg") {
      return handleNowPlayingSvg(request, url, env, ctx);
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
