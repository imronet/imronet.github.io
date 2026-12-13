# im.ronet.site // Telemetry & Audio Preview Worker

Lightweight Cloudflare Worker (pure JS, zero npm dependencies) powering two live integrations on `im.ronet.site`:

- `GET /health` -- Liveness check (`{ ok: true }`).
- `GET /now-playing` -- Spotify currently-playing status cached for 15s at the edge. Returns `{ isPlaying: false }` cleanly if idle or unconfigured.
- `GET /now-playing.svg` -- Self-contained 840 x 112 Spotify badge for GitHub. Use [dark](https://signal.ronet.site/now-playing.svg) (default) or [light](https://signal.ronet.site/now-playing.svg?theme=light). Shares the 15s playback cache and returns a standby image when Spotify is idle or unavailable.
- `GET /tracks?ids=id1,id2,...` -- Fresh iTunes Lookup metadata (`country=CO`, max 10 numeric IDs, 1h edge cache).
- `GET /preview/:trackId` -- Streaming M4A 30s preview proxy with strict anti-SSRF host pinning (`audio-ssl.itunes.apple.com`), `Range` forwarding, and allowlisted CORS headers so Web Audio API (`AnalyserNode`) can read real frequency data.

---

## 1. Create a Spotify App

1. Open the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and click **Create app**.
2. Fill in app name and description (e.g., `im-ronet-now-playing`).
3. Add a loopback Redirect URI:
   ```text
   http://127.0.0.1:8888/callback
   ```
4. Under **APIs used**, select **Web API** and save.
5. Copy your **Client ID** and **Client Secret** from the app settings.

---

## 2. Generate `SPOTIFY_REFRESH_TOKEN` (2 minutes)

1. Open this URL in your browser (replace `<CLIENT_ID>`):

   ```text
   https://accounts.spotify.com/authorize?client_id=<CLIENT_ID>&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A8888%2Fcallback&scope=user-read-currently-playing
   ```

2. Approve access. Your browser will redirect to `http://127.0.0.1:8888/callback?code=<AUTH_CODE>` (the page does not need to load -- copy the `<AUTH_CODE>` value from the address bar).

3. Exchange `<AUTH_CODE>` for a refresh token using `curl`:

   ```bash
   curl -sS -X POST "https://accounts.spotify.com/api/token" \
     -u "<CLIENT_ID>:<CLIENT_SECRET>" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "grant_type=authorization_code" \
     -d "code=<AUTH_CODE>" \
     -d "redirect_uri=http://127.0.0.1:8888/callback"
   ```

4. Copy the `refresh_token` value from the JSON response.

---

## 3. Configure Secrets & Deploy with Wrangler

From the `worker/` directory:

```bash
cd worker
npx wrangler login
npx wrangler secret put SPOTIFY_CLIENT_ID
npx wrangler secret put SPOTIFY_CLIENT_SECRET
npx wrangler secret put SPOTIFY_REFRESH_TOKEN
npx wrangler deploy
```

Note the deployed Worker URL printed by Wrangler (for example, `https://im-ronet-telemetry.<subdomain>.workers.dev`).

Verify deployment:

```bash
curl -sS "https://im-ronet-telemetry.<subdomain>.workers.dev/health"
curl -sS "https://im-ronet-telemetry.<subdomain>.workers.dev/now-playing"
```

---

## 4. Connect the Static Portfolio (`data.js`)

In the root `data.js` file:

1. Set `SITE_CONFIG.telemetry.workerBaseUrl` to your deployed Worker URL (without a trailing slash).
2. Replace the empty `id` values in `SITE_CONFIG.audio.tracks` with numeric Apple Music / iTunes track IDs (found in the track URL, e.g. `?i=1234567890`).
3. If you host the portfolio on a custom origin beyond `https://im.ronet.site`, add it to `ALLOWED_ORIGINS` in `worker/wrangler.toml` and re-deploy.
