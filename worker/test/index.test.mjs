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
