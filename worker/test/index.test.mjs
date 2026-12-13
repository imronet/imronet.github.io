import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const ENV = {
  ALLOWED_ORIGINS: "https://im.ronet.site",
};

const VALID_PREVIEW_URL =
  "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/aa/bb/cc/mzaf_123456.plus.aac.p.m4a";
const VALID_REDIRECT_URL =
  "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/dd/ee/ff/mzaf_654321.plus.aac.p.m4a";

function createMemoryCache() {
  const store = new Map();
  return {
    async match(req) {
      const key = typeof req === "string" ? req : req.url;
      const entry = store.get(key);
      return entry ? entry.clone() : undefined;
    },
    async put(req, res) {
      const key = typeof req === "string" ? req : req.url;
      store.set(key, res.clone());
    },
  };
}

function createCtx() {
  const pending = [];
  return {
    waitUntil(promise) {
      pending.push(promise);
    },
    async flush() {
      await Promise.all(pending);
    },
  };
}

function withMockRuntime(fetchImpl, fn) {
  return async () => {
    const prevFetch = globalThis.fetch;
    const prevCaches = globalThis.caches;
    globalThis.fetch = fetchImpl;
    globalThis.caches = { default: createMemoryCache() };
    try {
      await fn();
    } finally {
      globalThis.fetch = prevFetch;
      globalThis.caches = prevCaches;
    }
  };
}

const SPOTIFY_ENV = {
  ...ENV,
  SPOTIFY_CLIENT_ID: "fixture-id",
  SPOTIFY_CLIENT_SECRET: "fixture-secret",
  SPOTIFY_REFRESH_TOKEN: "fixture-refresh",
};
const ART_URL = "https://i.scdn.co/image/small";
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const TRACK = {
  name: "Night Drive",
  artists: [{ name: "Ronet" }],
  album: { name: "After Hours", images: [{ width: 64, height: 64, url: ART_URL }] },
  external_urls: { spotify: "https://open.spotify.com/track/test" },
};

function playback(item = TRACK) {
  return Response.json({ is_playing: true, currently_playing_type: "track", item });
}

function withSpotify(player, cover, run) {
  const calls = [];
  return withMockRuntime(async (url, init) => {
    const host = new URL(url).hostname;
    if (host === "accounts.spotify.com") {
      return Response.json({ access_token: "fixture-token" });
    }
    if (host === "api.spotify.com") return player();
    calls.push({ url, init });
    return cover();
  }, () => run(calls));
}

async function badge(query = "", env = SPOTIFY_ENV) {
  const ctx = createCtx();
  const req = new Request(`https://signal.ronet.site/now-playing.svg${query}`);
  const res = await worker.fetch(req, env, ctx);
  await ctx.flush();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Content-Type"), "image/svg+xml; charset=utf-8");
  assert.equal(res.headers.get("Cache-Control"),
    "no-cache, max-age=30, s-maxage=30, stale-while-revalidate=60");
  assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(res.headers.get("Content-Security-Policy"),
    "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox");
  assert.equal(res.headers.get("Vary"), "Accept-Encoding");
  const svg = await res.text();
  assert.match(svg, /viewBox="0 0 840 112"/);
  assert.doesNotMatch(svg, /<(script|foreignObject)\b|<[^>]+\son\w+\s*=|href="https?:/i);
  assert.doesNotMatch(svg + JSON.stringify([...res.headers]), /fixture-|Error:|\bat fetch/);
  return svg;
}

test("SVG themes and JSON share one Spotify lookup without changing JSON or CORS", async () => {
  let lookups = 0;
  const images = [
    { width: 300, height: 300, url: "https://i.scdn.co/image/large" },
    { width: 64, height: 80, url: "https://i.scdn.co/image/portrait" },
    ...TRACK.album.images,
  ];
  await withSpotify(
    () => {
      lookups++;
      return playback({ ...TRACK, album: { ...TRACK.album, images } });
    },
    () => new Response(Buffer.from(PNG, "base64"), { headers: { "Content-Type": "image/png" } }),
    async (calls) => {
      const dark = await badge();
      assert.match(dark, /SIGNAL \/\/ NOW PLAYING/);
      assert.match(dark, /Night Drive/);
      assert.match(dark, /Ronet · After Hours/);
      assert.ok(dark.includes(`href="data:image/png;base64,${PNG}"`));
      assert.equal(calls[0].url, ART_URL);
      assert.equal(calls[0].init.redirect, "manual");
      assert.ok(calls[0].init.signal instanceof AbortSignal);
      assert.equal(new Headers(calls[0].init.headers).has("Authorization"), false);
      assert.equal(await badge("?theme=dark"), dark);
      assert.equal(await badge("?theme=unknown"), dark);
      const light = await badge("?theme=light");
      for (const color of ["#0D0D0D", "#262626", "#EDE9DD", "#8E8C84", "#FF5A3A"]) {
        assert.ok(dark.includes(color));
      }
      for (const color of ["#F6F4EE", "#D6D1C4", "#161614", "#5F5C54", "#FF5A3A"]) {
        assert.ok(light.includes(color));
      }
      const req = new Request("https://signal.ronet.site/now-playing", {
        headers: { Origin: ENV.ALLOWED_ORIGINS },
      });
      const res = await worker.fetch(req, SPOTIFY_ENV, createCtx());
      assert.equal(res.headers.get("Access-Control-Allow-Origin"), ENV.ALLOWED_ORIGINS);
      assert.equal(res.headers.get("Cache-Control"), "public, max-age=15");
      assert.deepEqual(await res.json(), {
        isPlaying: true, title: TRACK.name, artist: "Ronet", url: TRACK.external_urls.spotify,
      });
      assert.equal(lookups, 1);
    }
  )();
});

test("SVG escapes XML and truncates each field before encoding", async () => {
  const name = "\x00&<>\"'\x1f\x7f\ud800\ufffe" + "界".repeat(90);
  await withSpotify(
    () => playback({ name, artists: [{ name }], album: { name } }),
    null,
    async () => {
      const svg = await badge();
      assert.equal(svg.match(/&amp;&lt;&gt;&quot;&apos;界+\.\.\./g)?.length, 3);
      assert.doesNotMatch(svg, /[\x00-\x09\x0b-\x1f\x7f\ufffd\ufffe]|界{23}/);
    }
  )();
});

for (const [reason, player] of [
  ["idle", () => new Response(null, { status: 204 })],
  ["paused", () => Response.json({ is_playing: false })],
  ["rate limit", () => new Response("fixture-token", { status: 429 })],
  ["invalid JSON", () => new Response("fixture-secret")],
  ["offline", () => { throw new Error("fixture-refresh"); }],
]) {
  test(`SVG serves standby on ${reason}`, withSpotify(player, null, async () => {
    const svg = await badge("?theme=light");
    assert.match(svg, /SIGNAL \/\/ STANDBY/);
    assert.match(svg, /No active playback on Spotify/);
    assert.doesNotMatch(svg, /<image|#FF5A3A/);
    assert.match(await badge("", ENV), /STANDBY/);
  }));
}

test("SVG rejects untrusted thumbnail URLs before fetch", async () => {
  for (const url of [
    "http://i.scdn.co/a", "https://i.scdn.co.example.com/a", "https://user@i.scdn.co/a",
    "https://i.scdn.co:8443/a", "data:image/png;base64,AAAA", "invalid",
  ]) {
    const album = { images: [{ width: 64, height: 64, url }] };
    await withSpotify(() => playback({ ...TRACK, album }), null, async (calls) => {
      assert.match(await badge(), /Night Drive/);
      assert.equal(calls.length, 0);
    })();
  }
});

test("Rejected artwork keeps the track and disc without following redirects", async () => {
  const headers = { "Content-Type": "image/png" };
  const png = Buffer.from(PNG, "base64");
  for (const cover of [
    () => Response.redirect("https://example.com/cover"),
    () => new Response(png, { headers: { "Content-Type": "image/svg+xml" } }),
    () => new Response("<svg/>", { headers }),
    () => new Response(png, { headers: { ...headers, "Content-Length": "262145" } }),
    () => new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(png);
        controller.enqueue(new Uint8Array(262145 - png.length));
        controller.close();
      },
    }), { headers }),
    () => { throw new DOMException("fixture-secret", "TimeoutError"); },
  ]) {
    await withSpotify(() => playback(), cover, async (calls) => {
      const svg = await badge();
      assert.equal(calls.length, 1);
      assert.match(svg, /Night Drive/);
      assert.match(svg, /<circle r="28"/);
      assert.doesNotMatch(svg, /<image/);
    })();
  }
});

test(
  "GET /tracks sends Accept and User-Agent headers and propagates X-Upstream-Status on failure",
  withMockRuntime(
    async (input, init) => {
      const url = typeof input === "string" ? input : input.url;
      assert.ok(url.startsWith("https://itunes.apple.com/lookup?"));
      const headers = new Headers(init?.headers);
      assert.equal(headers.get("Accept"), "application/json");
      assert.ok(
        headers.get("User-Agent")?.includes("Mozilla/5.0"),
        "Expected standard browser User-Agent"
      );
      return new Response("Forbidden", { status: 403 });
    },
    async () => {
      const ctx = createCtx();
      const req = new Request("https://signal.ronet.site/tracks?ids=123456789", {
        headers: { Origin: "https://im.ronet.site" },
      });
      const res = await worker.fetch(req, ENV, ctx);
      assert.equal(res.status, 502);
      assert.equal(res.headers.get("X-Upstream-Status"), "403");
      assert.equal(
        res.headers.get("Access-Control-Allow-Origin"),
        "https://im.ronet.site"
      );
      const body = await res.json();
      assert.equal(body.error, "Upstream lookup failed.");
    }
  )
);

test(
  "GET /preview/:trackId returns 502 + X-Upstream-Status when lookup fails and no ?u= fallback is given",
  withMockRuntime(
    async () => new Response("Too Many Requests", { status: 429 }),
    async () => {
      const ctx = createCtx();
      const req = new Request("https://signal.ronet.site/preview/123456789", {
        headers: { Origin: "https://im.ronet.site" },
      });
      const res = await worker.fetch(req, ENV, ctx);
      assert.equal(res.status, 502);
      assert.equal(res.headers.get("X-Upstream-Status"), "429");
    }
  )
);

test(
  "GET /preview/:trackId?u=<valid> uses fallback ONLY when server-side lookup fails",
  withMockRuntime(
    async (input, init) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.startsWith("https://itunes.apple.com/lookup")) {
        return new Response("Blocked", { status: 403 });
      }
      assert.equal(url, VALID_PREVIEW_URL);
      assert.equal(init?.redirect, "manual");
      return new Response("FAKE_M4A_BYTES", {
        status: 200,
        headers: {
          "Content-Type": "audio/mp4",
          "Content-Length": "14",
        },
      });
    },
    async () => {
      const ctx = createCtx();
      const req = new Request(
        `https://signal.ronet.site/preview/123456789?u=${encodeURIComponent(
          VALID_PREVIEW_URL
        )}`,
        { headers: { Origin: "https://im.ronet.site" } }
      );
      const res = await worker.fetch(req, ENV, ctx);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("Content-Type"), "audio/mp4");
      assert.equal(
        res.headers.get("Access-Control-Allow-Origin"),
        "https://im.ronet.site"
      );
      assert.equal(await res.text(), "FAKE_M4A_BYTES");
    }
  )
);

test(
  "GET /preview/:trackId?u=<invalid> strictly blocks SSRF / invalid fallback URLs",
  withMockRuntime(
    async () => new Response("Blocked", { status: 403 }),
    async () => {
      const badUrls = [
        "http://audio-ssl.itunes.apple.com/track.m4a",
        "https://evil.example/track.m4a",
        "https://audio-ssl.itunes.apple.com/track.mp3",
        "https://audio-ssl.itunes.apple.com:8443/track.m4a",
        "https://user:pass@audio-ssl.itunes.apple.com/track.m4a",
        "not-a-url",
      ];

      for (const bad of badUrls) {
        const ctx = createCtx();
        const req = new Request(
          `https://signal.ronet.site/preview/123456789?u=${encodeURIComponent(bad)}`,
          { headers: { Origin: "https://im.ronet.site" } }
        );
        const res = await worker.fetch(req, ENV, ctx);
        assert.equal(res.status, 403, `Expected 403 for fallback URL: ${bad}`);
      }
    }
  )
);

test(
  "GET /preview/:trackId follows at most 1 redirect on https://audio-ssl.itunes.apple.com/*.m4a",
  withMockRuntime(
    async (input) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.startsWith("https://itunes.apple.com/lookup")) {
        return new Response("Blocked", { status: 403 });
      }
      if (url === VALID_PREVIEW_URL) {
        return new Response(null, {
          status: 302,
          headers: { Location: VALID_REDIRECT_URL },
        });
      }
      if (url === VALID_REDIRECT_URL) {
        return new Response("REDIRECTED_M4A", {
          status: 200,
          headers: { "Content-Type": "audio/mp4" },
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const ctx = createCtx();
      const req = new Request(
        `https://signal.ronet.site/preview/123456789?u=${encodeURIComponent(
          VALID_PREVIEW_URL
        )}`,
        { headers: { Origin: "https://im.ronet.site" } }
      );
      const res = await worker.fetch(req, ENV, ctx);
      assert.equal(res.status, 200);
      assert.equal(await res.text(), "REDIRECTED_M4A");
    }
  )
);

test(
  "GET /preview/:trackId rejects redirect to unauthorized host and rejects >1 redirect",
  withMockRuntime(
    async (input) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.startsWith("https://itunes.apple.com/lookup")) {
        return new Response("Blocked", { status: 403 });
      }
      if (url === VALID_PREVIEW_URL) {
        return new Response(null, {
          status: 302,
          headers: { Location: "https://evil.example/steal.m4a" },
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    },
    async () => {
      const ctx = createCtx();
      const req = new Request(
        `https://signal.ronet.site/preview/123456789?u=${encodeURIComponent(
          VALID_PREVIEW_URL
        )}`,
        { headers: { Origin: "https://im.ronet.site" } }
      );
      const res = await worker.fetch(req, ENV, ctx);
      assert.equal(res.status, 502);
      const body = await res.json();
      assert.equal(body.error, "Upstream redirect rejected.");
    }
  )
);
