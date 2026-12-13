/**
 * ============================================================================
 * IM.RONET.SITE // INTERACTIVE TELEMETRY & UI ENGINE
 * Pure ES6+ Vanilla JS on C.A.R.D.S. v1.2.2 (@cards/vanilla + @cards/core)
 * ============================================================================
 */

import {
  attachTooltip,
  createCardsPreferences,
  mountCard,
} from "./vendor/cards/vanilla/index.js";
import { SITE_CONFIG } from "./data.js";

const REDUCED_MOTION_QUERY = window.matchMedia("(prefers-reduced-motion: reduce)");
const TRACK_ID_RE = /^\d{4,15}$/;
const ALLOWED_PREVIEW_HOST = "audio-ssl.itunes.apple.com";
const ITUNES_LOOKUP_BASE = "https://itunes.apple.com/lookup";

const QUICK_COMMAND_ORDER = [
  "help",
  "whoami",
  "beast",
  "projects",
  "log",
  "music",
  "stack",
  "links",
  "clear",
];

const COMMAND_ALIASES = {
  meow: "cat",
  pspsps: "cat",
  nfsmw: "blacklist",
  "most wanted": "blacklist",
  m3gtr: "blacklist",
  "gta 6": "gta6",
  vice: "gta6",
  "the sims": "sims",
  thesims: "sims",
  "theme default": "reset",
  default: "reset",
  bass: "skrillex",
  career: "log",
  "100.9": "radio",
  funa: "wthail",
};

const EASTER_THEME_COMMANDS = {
  blacklist: "nfsmw",
  gta6: "gta6",
  sims: "sims",
  motherlode: "sims",
};

const EASTER_THEME_LABELS = {
  nfsmw: "NFSMW",
  gta6: "GTA6",
  sims: "SIMS",
};

const EASTER_ACCENT_PREFIXES = [
  "[FELIS.SYS]",
  "[SIMS3.MEM]",
  "[BLACKLIST",
  "[SIMCITY.OPS]",
  "[CLIP",
  "[MBTI",
  "[TELEMETRY",
  "[TELEMETRIA",
  "[VICE.NET]",
  "[PLUMBOB.UI]",
  "[THEME",
  "[TEMA",
  "> TUNING",
  "> [wtHAIL]",
];

const SVG_NS = "http://www.w3.org/2000/svg";

const state = {
  lang: loadSavedLang(),
  easterTheme: null,
  vizMode: "spectrum",
  vizRunning: !REDUCED_MOTION_QUERY.matches,
  vizPhase: 0,
  vizFrameId: null,
  vizLastTick: 0,
  cmdHistory: [],
  cmdHistoryIdx: -1,
  consoleEntries: [],
  consoleDirty: false,
  nowPlaying: {
    isPlaying: false,
    title: "",
    artist: "",
    url: "",
  },
  nowPlayingTimerId: null,
  tracks: (SITE_CONFIG.audio?.tracks || []).map((track) => ({ ...track })),
  activeTrackIdx: 0,
  deckStatusKey: "stateReady",
  audioBlend: 0,
};

const cardHandles = {
  about: null,
  audio: null,
  projects: [],
  serviceLog: null,
  console: null,
  toolbox: null,
  directory: null,
};

let cardsPrefs = null;
let dossierTooltips = [];

/* ============================================================================
   HELPERS
   ============================================================================ */

function loadSavedLang() {
  try {
    const saved = window.localStorage.getItem("ronet_lang");
    if (saved === "en" || saved === "es") return saved;
  } catch {
    // Ignore storage access errors in private/restricted modes
  }
  return SITE_CONFIG.defaultLang;
}

function saveLang(lang) {
  try {
    window.localStorage.setItem("ronet_lang", lang);
  } catch {
    // Ignore storage access errors
  }
}

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function getWorkerBaseUrl() {
  const raw = SITE_CONFIG.telemetry?.workerBaseUrl;
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/\/+$/, "");
}

function formatTrackTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function createSvgIcon(pathD, className = "icon-svg", id = "") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.5");
  svg.setAttribute("stroke-linecap", "square");
  svg.setAttribute("aria-hidden", "true");
  if (id) svg.id = id;

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", pathD);
  svg.appendChild(path);
  return svg;
}

function createArrowSvg(className = "icon-svg") {
  return createSvgIcon("M5 11 11 5M6 5h5v5", className);
}

function localizedPair(getter) {
  return {
    en: getter(SITE_CONFIG.i18n.en),
    es: getter(SITE_CONFIG.i18n.es),
  };
}

/* ============================================================================
   THEME PREFERENCES (C.A.R.D.S. createCardsPreferences + ZERO-FOUC SYNC)
   ============================================================================ */

function renderThemeIcon(svg, isLight) {
  if (!svg) return;
  svg.replaceChildren();

  if (isLight) {
    // Moon glyph indicates switching back to dark / currently light
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", "M12.5 9.8A5.25 5.25 0 0 1 6.2 3.5a5.5 5.5 0 1 0 6.3 6.3Z");
    svg.appendChild(path);
    return;
  }

  // Sun glyph
  const circle = document.createElementNS(SVG_NS, "circle");
  circle.setAttribute("cx", "8");
  circle.setAttribute("cy", "8");
  circle.setAttribute("r", "3");

  const rays = document.createElementNS(SVG_NS, "path");
  rays.setAttribute(
    "d",
    "M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M12.4 3.6l-1.05 1.05M4.65 11.35 3.6 12.4"
  );
  svg.append(circle, rays);
}

function syncEasterThemeUI() {
  const chip = document.getElementById("easter-theme-chip");
  const chipLabel = document.getElementById("easter-theme-chip-label");
  if (!chip || !chipLabel) return;

  const activeTheme = state.easterTheme;
  if (!activeTheme || !EASTER_THEME_LABELS[activeTheme]) {
    chip.hidden = true;
    return;
  }

  const topbarDict = SITE_CONFIG.i18n[state.lang].topbar;
  chipLabel.textContent = `${topbarDict.easterThemePrefix} ${EASTER_THEME_LABELS[activeTheme]}`;
  chip.setAttribute("aria-label", topbarDict.easterThemeResetAria);
  chip.hidden = false;
}

function setEasterTheme(themeKey) {
  if (!EASTER_THEME_LABELS[themeKey]) return;
  state.easterTheme = themeKey;
  document.documentElement.setAttribute("data-easter-theme", themeKey);
  syncThemeUI();
}

function clearEasterTheme() {
  state.easterTheme = null;
  document.documentElement.removeAttribute("data-easter-theme");
  syncThemeUI();
}

function syncThemeUI() {
  const current = cardsPrefs ? cardsPrefs.get() : { theme: "dark" };
  const isLight = current.theme === "light";
  const topbarDict = SITE_CONFIG.i18n[state.lang].topbar;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const computedBg = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue("--cards-bg-canvas")
      .trim();
    metaTheme.setAttribute("content", computedBg || (isLight ? "#F6F4EE" : "#000000"));
  }

  const toggleBtn = document.getElementById("theme-toggle");
  const toggleLabel = document.getElementById("theme-toggle-label");
  const toggleIcon = document.getElementById("theme-toggle-icon");

  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", String(isLight));
    toggleBtn.setAttribute(
      "aria-label",
      isLight ? topbarDict.themeToDarkAria : topbarDict.themeToLightAria
    );
  }
  if (toggleLabel) {
    toggleLabel.textContent = isLight ? topbarDict.themeLight : topbarDict.themeDark;
  }
  if (toggleIcon) {
    renderThemeIcon(toggleIcon, isLight);
  }

  syncEasterThemeUI();
}

function initThemePreferences() {
  cardsPrefs = createCardsPreferences(document.documentElement, {
    storageKey: "cards.preferences",
    defaults: {
      theme: "dark",
      accent: "signal",
      density: "comfortable",
      canvas: "contained",
    },
  });

  // Always keep accent/density/canvas locked to Mythic Signal 02 contained layout
  const current = cardsPrefs.get();
  if (
    current.accent !== "signal" ||
    current.density !== "comfortable" ||
    current.canvas !== "contained"
  ) {
    cardsPrefs.set({
      theme: current.theme,
      accent: "signal",
      density: "comfortable",
      canvas: "contained",
    });
  }

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nextTheme = cardsPrefs.get().theme === "light" ? "dark" : "light";
      cardsPrefs.set({ theme: nextTheme });
      syncThemeUI();
    });
  }

  const easterChip = document.getElementById("easter-theme-chip");
  if (easterChip) {
    easterChip.addEventListener("click", () => {
      clearEasterTheme();
    });
  }

  syncThemeUI();
}

/* ============================================================================
   LIVE BOGOTA CLOCK (America/Bogota // 24h HH:MM:SS UTC-05)
   ============================================================================ */

function initBogotaClock() {
  const clockEl = document.getElementById("bogota-clock");
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: SITE_CONFIG.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const renderClock = () => {
    const now = new Date();
    const formatted = formatter.format(now);
    clockEl.textContent = `${formatted} UTC-05`;
    clockEl.setAttribute("datetime", now.toISOString());
  };

  renderClock();
  window.setInterval(renderClock, 1000);
}

/* ============================================================================
   SPOTIFY NOW PLAYING (Header Slot -- Visibility-Aware Polling)
   ============================================================================ */

function renderNowPlaying() {
  const slot = document.getElementById("now-playing-slot");
  const link = document.getElementById("now-playing-link");
  const text = document.getElementById("now-playing-text");
  if (!slot || !link || !text) return;

  const { isPlaying, title, artist, url } = state.nowPlaying;
  if (!isPlaying || !title || !artist) {
    slot.hidden = true;
    return;
  }

  const label = `${artist} — ${title}`;
  const prefix = SITE_CONFIG.i18n[state.lang].topbar.nowPlayingAria;
  const safeUrl =
    typeof url === "string" && url.startsWith("https://")
      ? url
      : "https://open.spotify.com";

  text.textContent = label;
  link.href = safeUrl;
  link.title = label;
  link.setAttribute("aria-label", `${prefix} ${label}`);
  slot.hidden = false;
}

async function fetchNowPlaying() {
  const baseUrl = getWorkerBaseUrl();
  if (!baseUrl || document.visibilityState !== "visible") return;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(`${baseUrl}/now-playing`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      state.nowPlaying = { isPlaying: false, title: "", artist: "", url: "" };
      renderNowPlaying();
      return;
    }

    const data = await res.json();
    if (
      data &&
      data.isPlaying === true &&
      typeof data.title === "string" &&
      typeof data.artist === "string" &&
      data.title.trim() &&
      data.artist.trim()
    ) {
      state.nowPlaying = {
        isPlaying: true,
        title: data.title.trim(),
        artist: data.artist.trim(),
        url: typeof data.url === "string" ? data.url : "",
      };
    } else {
      state.nowPlaying = { isPlaying: false, title: "", artist: "", url: "" };
    }
    renderNowPlaying();
  } catch {
    state.nowPlaying = { isPlaying: false, title: "", artist: "", url: "" };
    renderNowPlaying();
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function stopNowPlayingPolling() {
  if (state.nowPlayingTimerId !== null) {
    window.clearInterval(state.nowPlayingTimerId);
    state.nowPlayingTimerId = null;
  }
}

function startNowPlayingPolling() {
  const baseUrl = getWorkerBaseUrl();
  if (!baseUrl || document.visibilityState !== "visible") return;

  stopNowPlayingPolling();
  fetchNowPlaying();

  const pollMs = Math.max(
    15000,
    Number(SITE_CONFIG.telemetry?.nowPlayingPollMs) || 30000
  );
  state.nowPlayingTimerId = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      fetchNowPlaying();
    }
  }, pollMs);
}

function initNowPlaying() {
  const baseUrl = getWorkerBaseUrl();
  if (!baseUrl) {
    renderNowPlaying();
    return;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      startNowPlayingPolling();
    } else {
      stopNowPlayingPolling();
    }
  });

  if (document.visibilityState === "visible") {
    startNowPlayingPolling();
  }
}

/* ============================================================================
   HERO ASCII DECODE ANIMATION (600ms, respects prefers-reduced-motion)
   ============================================================================ */

function decodeAsciiElement(el, targetText, durationMs = 600) {
  if (!el) return;

  if (REDUCED_MOTION_QUERY.matches) {
    el.textContent = targetText;
    return;
  }

  const glyphs = "░▒▓█╔╗╚╝═║+:-#/";
  const chars = Array.from(targetText);
  const total = chars.length;
  const startTime = performance.now();

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / durationMs, 1);

    let out = "";
    for (let i = 0; i < total; i += 1) {
      const ch = chars[i];
      if (ch === "\n" || ch === " ") {
        out += ch;
        continue;
      }

      const charThreshold = (i / total) * 0.72;
      if (progress >= charThreshold + 0.28 || progress === 1) {
        out += ch;
      } else if (progress >= charThreshold * 0.5) {
        const idx = Math.floor((elapsed * 0.04 + i * 7) % glyphs.length);
        out += glyphs[idx];
      } else {
        out += "░";
      }
    }

    el.textContent = out;

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = targetText;
    }
  };

  window.requestAnimationFrame(step);
}

function initHeroAscii() {
  const desktopEl = document.getElementById("ascii-wordmark-desktop");
  const mobileEl = document.getElementById("ascii-wordmark-mobile");
  decodeAsciiElement(desktopEl, SITE_CONFIG.ascii.desktop, 600);
  decodeAsciiElement(mobileEl, SITE_CONFIG.ascii.mobile, 600);
}

/* ============================================================================
   STATIC I18N, HERO META, TICKER & FOOTER
   ============================================================================ */

function renderStaticI18n(lang) {
  const dict = SITE_CONFIG.i18n[lang];

  document.documentElement.lang = lang;
  document.title = dict.meta.title;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute("content", dict.meta.description);
  }

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    const value = getNestedValue(dict, key);
    if (typeof value === "string") {
      node.textContent = value;
    }
  });

  const clockEl = document.getElementById("bogota-clock");
  if (clockEl) {
    clockEl.setAttribute("aria-label", dict.topbar.clockLabel);
  }

  const langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.setAttribute("aria-label", dict.topbar.langToggleAria);
    langToggle.querySelectorAll("[data-lang-opt]").forEach((opt) => {
      opt.classList.toggle("is-active", opt.getAttribute("data-lang-opt") === lang);
    });
  }

  syncThemeUI();
}

function renderHeroMeta(lang) {
  const list = document.getElementById("hero-meta-list");
  if (!list) return;
  const items = SITE_CONFIG.i18n[lang].hero.meta;

  list.replaceChildren();
  items.forEach(({ key, value }) => {
    const row = document.createElement("div");
    row.className = "hero-meta-row";

    const dt = document.createElement("dt");
    dt.className = "hero-meta-key";
    dt.textContent = key;

    const dd = document.createElement("dd");
    dd.className = "hero-meta-val";
    dd.textContent = value;

    row.append(dt, dd);
    list.appendChild(row);
  });
}

function renderTicker(lang) {
  const tickerDict = SITE_CONFIG.i18n[lang].ticker;
  const section = document.getElementById("signal-ticker");
  const viewport = document.getElementById("ticker-viewport");
  const track = document.getElementById("ticker-track");
  if (!track || !tickerDict) return;

  if (section) section.setAttribute("aria-label", tickerDict.ariaLabel);
  if (viewport) viewport.setAttribute("aria-label", tickerDict.ariaLabel);

  const buildGroup = (isDuplicate) => {
    const group = document.createElement("ul");
    group.className = "ticker-group";
    if (isDuplicate) {
      group.setAttribute("aria-hidden", "true");
    }

    tickerDict.items.forEach((phrase) => {
      const li = document.createElement("li");
      li.className = "ticker-item";

      const textSpan = document.createElement("span");
      textSpan.className = "ticker-item-text";
      textSpan.textContent = phrase;

      const sepSpan = document.createElement("span");
      sepSpan.className = "ticker-sep";
      sepSpan.setAttribute("aria-hidden", "true");
      sepSpan.textContent = "///";

      li.append(textSpan, sepSpan);
      group.appendChild(li);
    });

    return group;
  };

  track.replaceChildren(buildGroup(false), buildGroup(true));
}

function renderFooterLinks() {
  const gh = document.getElementById("footer-github");
  const li = document.getElementById("footer-linkedin");
  const cb = document.getElementById("footer-cerberoni");

  if (gh) gh.href = SITE_CONFIG.links.github;
  if (li) li.href = SITE_CONFIG.links.linkedin;
  if (cb) cb.href = SITE_CONFIG.links.cerberoni;
}

/* ============================================================================
   CARD 01: ABOUT & SUBJECT // FILE DOSSIER (@cards/vanilla dossier archetype)
   ============================================================================ */

function buildAboutSpec() {
  const enAbout = SITE_CONFIG.i18n.en.about;
  const esAbout = SITE_CONFIG.i18n.es.about;

  const fields = enAbout.dossier.map((enItem, idx) => {
    const esItem = esAbout.dossier[idx] || enItem;
    return {
      key: { en: enItem.key, es: esItem.key },
      value: { en: enItem.value, es: esItem.value },
      mono: true,
    };
  });

  return {
    id: "about-dossier",
    type: "dossier",
    header: {
      kicker: {
        en: `${enAbout.index} // ${enAbout.kicker}`,
        es: `${esAbout.index} // ${esAbout.kicker}`,
      },
      title: { en: enAbout.title, es: esAbout.title },
      badge: {
        label: { en: enAbout.statusTag, es: esAbout.statusTag },
        variant: "neutral",
      },
    },
    metaStrip: [
      {
        label: { en: enAbout.dossierLabel, es: esAbout.dossierLabel },
        value: { en: enAbout.dossierCode, es: esAbout.dossierCode },
        accent: true,
      },
      {
        label: "LANG",
        value: "ES // EN C1-C2",
      },
    ],
    fields,
    slots: {
      "body-inject": "about-narrative",
    },
  };
}

function mountAboutNarrativeSlot(container) {
  const aboutDict = SITE_CONFIG.i18n[state.lang].about;
  const wrap = document.createElement("div");
  wrap.className = "about-slot-body";

  const copy = document.createElement("div");
  copy.className = "about-copy";
  aboutDict.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    copy.appendChild(p);
  });

  const offscreen = document.createElement("div");
  offscreen.className = "offscreen-strip";

  const label = document.createElement("span");
  label.className = "cards-card__kicker";
  label.textContent = aboutDict.offscreenLabel;

  const chipList = document.createElement("ul");
  chipList.className = "cards-chip-list";
  aboutDict.offscreenItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = "cards-chip offscreen-chip";
    li.textContent = item;
    chipList.appendChild(li);
  });

  offscreen.append(label, chipList);
  wrap.append(copy, offscreen);
  container.appendChild(wrap);
}

function clearDossierTooltips() {
  dossierTooltips.forEach((tip) => tip.destroy());
  dossierTooltips = [];
}

function enhanceDossierTooltips(cardEl, lang) {
  clearDossierTooltips();
  if (!cardEl) return;

  const entries = SITE_CONFIG.i18n[lang].about.dossier;
  const values = cardEl.querySelectorAll(".cards-dossier__value");

  entries.forEach((entry, idx) => {
    if (!entry.tooltip) return;
    const dd = values[idx];
    if (!dd) return;

    const hint = document.createElement("span");
    hint.className = "dossier-val-hint";
    hint.tabIndex = 0;
    hint.textContent = entry.value;
    hint.setAttribute("aria-label", `${entry.value} (${entry.tooltip})`);
    dd.replaceChildren(hint);

    dossierTooltips.push(attachTooltip(hint, entry.tooltip));
  });
}

function renderAboutCard(lang) {
  const host = document.getElementById("slot-card-about");
  if (!host) return;

  const spec = buildAboutSpec();
  const opts = {
    locale: lang,
    fallbackLocale: "en",
    slots: {
      "about-dossier:about-narrative": mountAboutNarrativeSlot,
    },
  };

  if (cardHandles.about) {
    cardHandles.about.update(spec, opts);
  } else {
    cardHandles.about = mountCard(host, spec, opts);
  }

  enhanceDossierTooltips(cardHandles.about.element, lang);
}

/* ============================================================================
   CARD 02: SIGNAL // AUDIO (C.A.R.D.S. named body-inject slot + 50f1a54 ASCII)
   ============================================================================ */

const SCOPE_DEFAULT_COLS = 34;
const SCOPE_MIN_COLS = 16;
const SCOPE_MAX_COLS = 240;
const SCOPE_ROWS = 7;
const NOISE_CHARS = [" ", ".", ":", "-", "=", "+", "*", "#", "%"];
const PREVIEW_DEFAULT_DURATION = 30;

let scopeCols = SCOPE_DEFAULT_COLS;
let scopeResizeObserver = null;

const audioEngine = {
  el: null,
  ctx: null,
  analyser: null,
  source: null,
  timeData: null,
  loadedTrackId: null,
  fallbackTriedTrackId: null,
  previewUrls: new Map(),
  isPlaying: false,
  lastWave: new Float32Array(SCOPE_DEFAULT_COLS),
  lastRms: 0,
  lastDb: -32,
};

const spectrum = {
  cols: SCOPE_DEFAULT_COLS,
  width: 1,
  bands: [],
  analyser: null,
  bins: null,
  phase: -1,
};

function resizeSpectrum(cols) {
  spectrum.cols = cols;
  spectrum.width = cols >= 60 ? 2 : 1;
  const count = Math.floor((cols + 1) / (spectrum.width + 1));
  if (count === spectrum.bands.length) return;

  spectrum.bands = Array.from({ length: count }, (_, i) => ({
    position: (i + 0.5) / count,
    seed: (i * 0.618034) % 1,
    offset: (Math.sin(i * 73 + 1) * 137) % 1,
    level: 0,
    cap: 0,
    hold: 0,
    speed: 0,
  }));
  spectrum.phase = -1;
}

function resizeScopeBuffers(nextCols) {
  const prevWave = audioEngine.lastWave;
  const scale = prevWave.length / nextCols;
  audioEngine.lastWave = Float32Array.from(
    { length: nextCols },
    (_, x) => prevWave[Math.floor(x * scale)]
  );
}

function measureScopeCharWidth(canvas) {
  const parent = canvas.parentElement || document.body;
  if (!parent) return {};

  const cs = window.getComputedStyle(canvas);
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.position = "absolute";
  probe.style.top = "0";
  probe.style.left = "0";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  probe.style.whiteSpace = "pre";
  probe.style.padding = "0";
  probe.style.margin = "0";
  probe.style.border = "0";
  probe.style.boxSizing = cs.boxSizing;
  probe.style.fontFamily = cs.fontFamily;
  probe.style.fontSize = cs.fontSize;
  probe.style.fontWeight = cs.fontWeight;
  probe.style.fontStyle = cs.fontStyle;
  probe.style.letterSpacing = cs.letterSpacing;
  probe.style.fontVariantNumeric = cs.fontVariantNumeric;

  const sampleLen = 40;
  parent.appendChild(probe);

  probe.textContent = "M".repeat(sampleLen);
  const widthAscii = probe.getBoundingClientRect().width / sampleLen;

  if (state.vizMode === "spectrum") {
    probe.remove();
    return { ascii: widthAscii };
  }

  // Preserve the fallback glyph measurement for WAVE and NOISE only.
  probe.textContent = "█".repeat(sampleLen);
  const widthBlock = probe.getBoundingClientRect().width / sampleLen;

  parent.removeChild(probe);
  return { ascii: widthAscii, legacy: Math.max(widthAscii, widthBlock) };
}

function updateScopeColumns(forceRender = false) {
  const canvas = document.getElementById("audio-visualizer");
  if (!canvas) return;

  const cs = window.getComputedStyle(canvas);
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padRight = parseFloat(cs.paddingRight) || 0;
  const innerWidth = canvas.clientWidth - padLeft - padRight;
  if (innerWidth <= 0) return;

  const { ascii, legacy } = measureScopeCharWidth(canvas);
  if (!ascii) return;

  if (state.vizMode === "spectrum") {
    const available = parseFloat(cs.width) - padLeft - padRight;
    const cols = Math.max(1, Math.floor(available / ascii));
    const changed = cols !== spectrum.cols;
    if (changed) resizeSpectrum(cols);
    canvas.style.setProperty("--spectrum-scale", available / (cols * ascii));
    if (changed || forceRender) renderAudioFrame();
    return;
  }

  const rawCols = Math.floor((innerWidth - 1) / legacy);
  const nextCols = Math.max(SCOPE_MIN_COLS, Math.min(SCOPE_MAX_COLS, rawCols));

  if (nextCols !== scopeCols) {
    scopeCols = nextCols;
    resizeScopeBuffers(scopeCols);
    renderAudioFrame();
  } else if (forceRender) {
    renderAudioFrame();
  }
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

function lookupItunesJsonp(ids, timeoutMs = 6000) {
  return new Promise((resolve) => {
    const cbName = `__ronetItunesCb_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
    let settled = false;
    const script = document.createElement("script");

    const cleanup = () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      try {
        delete window[cbName];
      } catch {
        window[cbName] = undefined;
      }
    };

    const finish = (results) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      cleanup();
      resolve(results);
    };

    const timerId = window.setTimeout(() => finish(null), timeoutMs);

    window[cbName] = (data) => {
      finish(Array.isArray(data?.results) ? data.results : null);
    };

    script.src = `${ITUNES_LOOKUP_BASE}?id=${encodeURIComponent(
      ids.join(",")
    )}&country=CO&callback=${encodeURIComponent(cbName)}`;
    script.async = true;
    script.onerror = () => finish(null);
    document.head.appendChild(script);
  });
}

async function lookupItunesFromBrowser(ids) {
  if (!Array.isArray(ids) || ids.length === 0) return null;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `${ITUNES_LOOKUP_BASE}?id=${encodeURIComponent(ids.join(","))}&country=CO`,
      { signal: controller.signal }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.results)) {
        return data.results;
      }
    }
  } catch {
    // Fall through to JSONP fallback
  } finally {
    window.clearTimeout(timeoutId);
  }

  return lookupItunesJsonp(ids, 6000);
}

function buildPreviewProxyUrl(baseUrl, trackId) {
  const cachedPreview = audioEngine.previewUrls.get(trackId);
  if (cachedPreview && isValidPreviewUrl(cachedPreview)) {
    return `${baseUrl}/preview/${trackId}?u=${encodeURIComponent(cachedPreview)}`;
  }
  return `${baseUrl}/preview/${trackId}`;
}

async function retryTrackWithBrowserLookup(trackId) {
  const baseUrl = getWorkerBaseUrl();
  const el = audioEngine.el;
  if (!baseUrl || !el || !TRACK_ID_RE.test(trackId)) return false;

  const results = await lookupItunesFromBrowser([trackId]);
  if (!Array.isArray(results)) return false;

  const match = results.find(
    (item) =>
      item && item.wrapperType === "track" && String(item.trackId) === trackId
  );
  const previewUrl =
    match && typeof match.previewUrl === "string" ? match.previewUrl : "";

  if (!isValidPreviewUrl(previewUrl)) return false;

  audioEngine.previewUrls.set(trackId, previewUrl);

  const activeTrack = getActiveTrack();
  const activeId =
    activeTrack && typeof activeTrack.id === "string" ? activeTrack.id.trim() : "";
  if (activeId !== trackId) return false;

  el.src = buildPreviewProxyUrl(baseUrl, trackId);
  el.currentTime = 0;
  audioEngine.loadedTrackId = trackId;
  state.deckStatusKey = "stateLoading";
  updateDeckUI();

  try {
    await el.play();
    return true;
  } catch {
    return false;
  }
}

function getAudioElement() {
  if (audioEngine.el) return audioEngine.el;

  const el = new Audio();
  el.crossOrigin = "anonymous";
  el.preload = "none";

  el.addEventListener("playing", () => {
    audioEngine.isPlaying = true;
    state.deckStatusKey = "statePlaying";
    updateAudioControlsUI();
    updateDeckUI();
  });

  el.addEventListener("waiting", () => {
    if (!el.paused) {
      state.deckStatusKey = "stateLoading";
      updateDeckUI();
    }
  });

  el.addEventListener("pause", () => {
    audioEngine.isPlaying = false;
    if (!el.ended && state.deckStatusKey === "statePlaying") {
      state.deckStatusKey = "statePaused";
    }
    updateAudioControlsUI();
    updateDeckUI();
  });

  el.addEventListener("ended", () => {
    audioEngine.isPlaying = false;
    el.currentTime = 0;
    state.deckStatusKey = "stateReady";
    updateAudioControlsUI();
    updateDeckUI();
    updateDeckProgress();
  });

  el.addEventListener("timeupdate", () => {
    updateDeckProgress();
  });

  el.addEventListener("loadedmetadata", () => {
    updateDeckProgress();
  });

  el.addEventListener("error", () => {
    const failedTrackId = audioEngine.loadedTrackId;
    if (
      failedTrackId &&
      audioEngine.fallbackTriedTrackId !== failedTrackId
    ) {
      audioEngine.fallbackTriedTrackId = failedTrackId;
      retryTrackWithBrowserLookup(failedTrackId).then((recovered) => {
        if (!recovered) {
          audioEngine.isPlaying = false;
          audioEngine.loadedTrackId = null;
          state.deckStatusKey = "stateError";
          updateAudioControlsUI();
          updateDeckUI();
          updateDeckProgress();
        }
      });
      return;
    }

    audioEngine.isPlaying = false;
    audioEngine.loadedTrackId = null;
    state.deckStatusKey = "stateError";
    updateAudioControlsUI();
    updateDeckUI();
    updateDeckProgress();
  });

  audioEngine.el = el;
  return el;
}

function ensureAudioGraph() {
  const el = getAudioElement();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;

  if (!audioEngine.ctx) {
    const ctx = new AudioCtx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.78;

    const source = ctx.createMediaElementSource(el);
    source.connect(analyser);
    analyser.connect(ctx.destination);

    audioEngine.ctx = ctx;
    audioEngine.analyser = analyser;
    audioEngine.source = source;
    // A separate FFT resolves low notes without changing the waveform time window.
    spectrum.analyser = ctx.createAnalyser();
    spectrum.analyser.fftSize = 8192;
    spectrum.analyser.smoothingTimeConstant = 0.25;
    spectrum.bins = new Float32Array(spectrum.analyser.frequencyBinCount);
    source.connect(spectrum.analyser);
    audioEngine.timeData = new Uint8Array(analyser.fftSize);
  }

  if (audioEngine.ctx.state === "suspended") {
    audioEngine.ctx.resume().catch(() => {});
  }

  return true;
}

function extractAudioWaveAndRms(timeData, outWave) {
  const cols = outWave.length;
  const len = timeData.length;
  let sumSq = 0;
  for (let i = 0; i < len; i += 1) {
    const centered = (timeData[i] - 128) / 128;
    sumSq += centered * centered;
  }
  const rms = Math.sqrt(sumSq / len);

  let trigger = 0;
  const searchLimit = Math.floor(len * 0.5);
  for (let i = 1; i < searchLimit; i += 1) {
    if (timeData[i - 1] < 128 && timeData[i] >= 128) {
      trigger = i;
      break;
    }
  }

  const windowSpan = Math.min(340, len - trigger - 1);
  const step = Math.max(1, windowSpan / Math.max(1, cols));
  for (let x = 0; x < cols; x += 1) {
    const idx = Math.min(len - 1, Math.floor(trigger + x * step));
    const centered = ((timeData[idx] - 128) / 128) * 1.45;
    outWave[x] = Math.max(-1, Math.min(1, centered));
  }

  return rms;
}

function sampleLiveAudioFrame() {
  if (audioEngine.lastWave.length !== scopeCols) {
    resizeScopeBuffers(scopeCols);
  }

  const isLive = Boolean(
    audioEngine.isPlaying &&
      audioEngine.analyser &&
      audioEngine.timeData &&
      audioEngine.ctx
  );

  if (isLive) {
    audioEngine.analyser.getByteTimeDomainData(audioEngine.timeData);

    const rms = extractAudioWaveAndRms(audioEngine.timeData, audioEngine.lastWave);
    audioEngine.lastRms = rms;
    const rawDb = 20 * Math.log10(Math.max(0.001, rms));
    audioEngine.lastDb = Math.max(-60, Math.min(0, rawDb));

    state.audioBlend = Math.min(1, state.audioBlend + 0.18);
  } else if (state.audioBlend > 0) {
    state.audioBlend = Math.max(0, state.audioBlend - 0.08);
    for (let x = 0; x < scopeCols; x += 1) {
      audioEngine.lastWave[x] *= 0.86;
    }
    audioEngine.lastRms *= 0.86;
  }
}

function idleSpectrumLevel(band, t) {
  const { position, seed, offset } = band;
  const tilt = 0.065 * Math.exp(-(((position - 0.32) / 0.28) ** 2));
  const slow = Math.sin(t * (0.42 + seed * 0.38) + offset * 6.28);
  const fast = Math.sin(t * (1.15 + offset * 0.35) + seed * 6.28);
  const swell = Math.max(0, Math.cos(t * 0.65 + offset * 13)) ** 8;
  return Math.min(0.48, Math.max(0.1, 0.225 + tilt + 0.09 * slow + 0.055 * fast + 0.09 * swell));
}

function liveSpectrumLevel(i, position) {
  const { analyser, bins, bands } = spectrum;
  const binHz = analyser.context.sampleRate / analyser.fftSize;
  const ratio = Math.min(16000, analyser.context.sampleRate / 2) / 30;
  const edge = (n) => Math.round((30 / binHz) * ratio ** (n / bands.length));
  const start = edge(i);
  const end = Math.max(start + 1, edge(i + 1));

  // Average power per bin so broad treble bands do not dominate by bin count.
  let power = 0;
  for (let k = start; k < end; k += 1) power += 10 ** (bins[k] / 10);
  const db = 10 * Math.log10(power / (end - start));
  const drive = Math.max(0, (db + 78 + position * 12) / 52);
  return 0.95 * Math.tanh(drive);
}

function buildSpectrumFrame(t, blend) {
  const { cols, width, bands, analyser, bins } = spectrum;
  const still = staticSpectrum();
  if (still) t = 0;
  const first = spectrum.phase < 0 || still;
  const step = first || spectrum.phase !== t;
  spectrum.phase = t;
  const live = !still && audioEngine.isPlaying && analyser;
  if (step && live) analyser.getFloatFrequencyData(bins);

  const height = 9;
  const rows = Array.from({ length: height }, () => Array(cols).fill(" "));
  const inset = Math.floor((cols + 1 - bands.length * (width + 1)) / 2);
  let peak = 0;
  bands.forEach((band, i) => {
    if (step) {
      const idle = idleSpectrumLevel(band, t);
      const target = live ? idle * (1 - blend) + liveSpectrumLevel(i, band.position) * blend : idle;
      const rate = first ? 1 : target > band.level ? 0.78 : 0.18;
      band.level += (target - band.level) * rate;
      if (first || band.level >= band.cap) {
        band.cap = band.level;
        band.hold = 4;
        band.speed = 0;
      } else if (band.hold > 0) {
        band.hold -= 1;
      } else {
        band.speed += 0.009;
        band.cap = Math.max(band.level, band.cap - band.speed);
      }
    }

    peak = Math.max(peak, band.level);
    const x = inset + i * (width + 1);
    const body = Math.round(band.level * (height - 1));
    for (let y = 0; y < body; y += 1) {
      rows[y].fill(y < 2 ? "#" : y < 5 ? "=" : ":", x, x + width);
    }
    if (band.cap > 0.04) {
      rows[Math.round(band.cap * (height - 1))].fill("-", x, x + width);
    }
  });

  const lines = rows.reverse().map((row) => row.join(""));
  lines.push("-".repeat(cols));
  return { text: lines.join("\n"), peak };
}

function buildWaveFrame(t, blend) {
  const cols = scopeCols;
  const midRow = Math.floor(SCOPE_ROWS / 2);
  const grid = Array.from({ length: SCOPE_ROWS }, (_, r) =>
    Array.from({ length: cols }, () => (r === midRow ? "·" : " "))
  );
  let peak = 0;
  let prevSample = 0;

  for (let x = 0; x < cols; x += 1) {
    const nx = x / cols;
    const carrier = Math.sin(nx * Math.PI * 4 + t * 2.4);
    const harmonic = 0.42 * Math.sin(nx * Math.PI * 9 - t * 3.7);
    const mod = 0.72 + 0.28 * Math.sin(t * 1.1);
    const simVal = ((carrier + harmonic) / 1.42) * mod;
    const liveSample = x < audioEngine.lastWave.length ? audioEngine.lastWave[x] : 0;
    const val =
      blend > 0 ? simVal * (1 - blend) + liveSample * blend : simVal;

    peak = Math.max(peak, Math.abs(val));

    const yFloat = (1 - (val * 0.5 + 0.5)) * (SCOPE_ROWS - 1);
    const y = Math.max(0, Math.min(SCOPE_ROWS - 1, Math.round(yFloat)));

    const slope = x === 0 ? 0 : val - prevSample;
    prevSample = val;

    let glyph = "═";
    if (slope > 0.16) glyph = "╱";
    else if (slope < -0.16) glyph = "╲";
    else if (Math.abs(val) > 0.72) glyph = "█";

    grid[y][x] = glyph;
  }

  return { text: grid.map((r) => r.join("")).join("\n"), peak };
}

function buildNoiseFrame(t, blend) {
  const cols = scopeCols;
  const rows = [];
  let peak = 0;

  const audioEnergy = Math.max(0.18, Math.min(1.35, 0.22 + audioEngine.lastRms * 2.9));
  const energyScale = blend > 0 ? 1 * (1 - blend) + audioEnergy * blend : 1;

  for (let y = 0; y < SCOPE_ROWS; y += 1) {
    let line = "";
    for (let x = 0; x < cols; x += 1) {
      const sx = (x / cols) * 34;
      const wave =
        0.5 +
        0.5 *
          Math.sin(
            sx * 0.37 +
              y * 0.91 +
              t * 2.1 +
              Math.cos(sx * 0.19 - t * 1.4) * 2.2
          );
      const grain =
        Math.abs(
          Math.sin(
            (x * 12.9898 + y * 78.233 + Math.floor(t * 10) * 0.5) * 43758.5453
          )
        ) % 1;
      const density = Math.max(
        0,
        Math.min(0.999, (wave * 0.65 + grain * 0.35) * energyScale)
      );
      if (density > peak) peak = density;

      const idx = Math.max(
        0,
        Math.min(NOISE_CHARS.length - 1, Math.floor(density * NOISE_CHARS.length))
      );
      line += NOISE_CHARS[idx];
    }
    rows.push(line);
  }

  return { text: rows.join("\n"), peak };
}

function updateAudioControlsUI() {
  const dict = SITE_CONFIG.i18n[state.lang].audio;
  const statusBadge = document.getElementById("audio-status-badge");
  const toggleBtn = document.getElementById("viz-toggle");
  const toggleLabel = document.getElementById("viz-toggle-label");
  const toggleIcon = document.getElementById("viz-toggle-icon");
  const modeReadout = document.getElementById("scope-mode-readout");
  const sourceReadout = document.getElementById("scope-source-readout");
  const canvas = document.getElementById("audio-visualizer");
  const scopeControls = document.querySelector(".scope-controls");

  if (scopeControls) {
    scopeControls.setAttribute("aria-label", dict.controlsAria);
  }

  if (statusBadge) {
    if (!state.vizRunning) {
      statusBadge.textContent = dict.statusHold;
    } else if (audioEngine.isPlaying) {
      statusBadge.textContent = dict.statusAudio;
    } else {
      statusBadge.textContent = dict.statusLive;
    }
    statusBadge.classList.toggle("is-paused", !state.vizRunning);
  }

  if (sourceReadout) {
    sourceReadout.textContent = audioEngine.isPlaying
      ? dict.sourceAudio
      : dict.sourceSim;
    sourceReadout.classList.toggle("is-live", audioEngine.isPlaying);
  }

  if (toggleBtn && toggleLabel && toggleIcon) {
    toggleBtn.setAttribute("aria-pressed", String(!state.vizRunning));
    toggleLabel.textContent = state.vizRunning ? dict.stateRunning : dict.statePaused;

    const path = toggleIcon.querySelector("path");
    if (path) {
      path.setAttribute(
        "d",
        state.vizRunning ? "M5.5 3.5v9M10.5 3.5v9" : "M5 3.5 12 8l-7 4.5v-9Z"
      );
    }
  }

  if (modeReadout) {
    const modeLabel = dict.modes[state.vizMode] || state.vizMode.toUpperCase();
    modeReadout.textContent = `MODE: ${modeLabel}`;
  }

  if (canvas) {
    canvas.classList.remove("mode-wave", "mode-spectrum", "mode-noise");
    canvas.classList.add(`mode-${state.vizMode}`);
  }

  document.querySelectorAll("[data-viz-mode]").forEach((btn) => {
    const mode = btn.getAttribute("data-viz-mode");
    const isActive = mode === state.vizMode;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
    if (mode && dict.modes[mode]) {
      btn.textContent = dict.modes[mode];
    }
  });
}

function renderAudioFrame() {
  const canvas = document.getElementById("audio-visualizer");
  const peakEl = document.getElementById("scope-peak-readout");
  if (!canvas) return;

  sampleLiveAudioFrame();
  const blend = state.audioBlend;

  let result;
  if (state.vizMode === "wave") {
    result = buildWaveFrame(state.vizPhase, blend);
  } else if (state.vizMode === "noise") {
    result = buildNoiseFrame(state.vizPhase, blend);
  } else {
    result = buildSpectrumFrame(state.vizPhase, blend);
  }

  if (state.vizMode === "spectrum") {
    let frame = canvas.firstElementChild;
    if (!frame) {
      frame = document.createElement("span");
      canvas.replaceChildren(frame);
    }
    frame.textContent = result.text;
  } else {
    canvas.textContent = result.text;
  }

  if (peakEl) {
    const simDb = 20 * Math.log10(Math.max(0.08, Math.min(0.988, result.peak)));
    const blendedDb =
      blend > 0 ? simDb * (1 - blend) + audioEngine.lastDb * blend : simDb;
    const clampedDb = Math.max(-60, Math.min(0, blendedDb));
    const db = Math.abs(clampedDb) < 0.05 ? "0.0" : clampedDb.toFixed(1);
    peakEl.textContent = `PEAK: ${db} dBFS`;
  }
}

function staticSpectrum() {
  return state.vizMode === "spectrum" && REDUCED_MOTION_QUERY.matches;
}

function tickVisualizer(timestamp) {
  if (staticSpectrum()) {
    state.vizFrameId = null;
    renderAudioFrame();
    return;
  }
  if (!state.vizRunning) {
    state.vizFrameId = null;
    return;
  }

  // Smooth ~20fps hardware OLED cadence
  if (timestamp - state.vizLastTick >= 48) {
    state.vizLastTick = timestamp;
    state.vizPhase += 0.11;
    renderAudioFrame();
  }

  state.vizFrameId = window.requestAnimationFrame(tickVisualizer);
}

function startVisualizer() {
  if (staticSpectrum()) return;
  if (state.vizFrameId !== null) return;
  state.vizLastTick = performance.now();
  state.vizFrameId = window.requestAnimationFrame(tickVisualizer);
}

function stopVisualizer() {
  if (state.vizFrameId !== null) {
    window.cancelAnimationFrame(state.vizFrameId);
    state.vizFrameId = null;
  }
}

function handleScopeResize() {
  updateScopeColumns(false);
}

/* --- Audio Preview Mini-Deck --- */

function getActiveTrack() {
  if (!state.tracks.length) return null;
  const idx =
    ((state.activeTrackIdx % state.tracks.length) + state.tracks.length) %
    state.tracks.length;
  state.activeTrackIdx = idx;
  return state.tracks[idx];
}

function updateDeckProgress() {
  const timeEl = document.getElementById("deck-time-readout");
  const fillEl = document.getElementById("deck-progress-fill");
  const barEl = document.getElementById("deck-progress-bar");

  const el = audioEngine.el;
  const hasRealDuration = Boolean(el && Number.isFinite(el.duration) && el.duration > 0);
  const duration = hasRealDuration ? el.duration : PREVIEW_DEFAULT_DURATION;
  const current = hasRealDuration ? Math.min(el.currentTime, duration) : 0;
  const pct = duration > 0 ? Math.max(0, Math.min(100, (current / duration) * 100)) : 0;
  const formatted = `${formatTrackTime(current)} / ${formatTrackTime(duration)}`;

  if (timeEl) timeEl.textContent = formatted;
  if (fillEl) fillEl.style.width = `${pct.toFixed(2)}%`;
  if (barEl) {
    barEl.classList.toggle("is-disabled", !hasRealDuration);
    barEl.setAttribute("aria-valuemax", String(Math.round(duration)));
    barEl.setAttribute("aria-valuenow", String(Math.round(current)));
    barEl.setAttribute("aria-valuetext", formatted);
  }
}

function renderDeckTrackSelector() {
  const container = document.getElementById("deck-track-selector");
  if (!container) return;

  container.replaceChildren();
  state.tracks.forEach((track, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "deck-track-btn";
    const isActive = idx === state.activeTrackIdx;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));

    const idxSpan = document.createElement("span");
    idxSpan.className = "deck-track-idx";
    idxSpan.textContent = String(idx + 1).padStart(2, "0");

    const nameSpan = document.createElement("span");
    nameSpan.className = "deck-track-name";
    nameSpan.textContent = track.title;

    btn.title = `${track.artist} — ${track.title}`;
    btn.append(idxSpan, nameSpan);

    btn.addEventListener("click", () => {
      if (idx === state.activeTrackIdx && audioEngine.isPlaying) {
        pauseDeckPlayback();
      } else {
        selectAndPlayTrack(idx);
      }
    });

    container.appendChild(btn);
  });
}

function updateDeckUI() {
  const deckDict = SITE_CONFIG.i18n[state.lang].audio.deck;
  const deckEl = document.getElementById("audio-deck");
  const controlsEl = document.getElementById("deck-controls");
  const prevBtn = document.getElementById("deck-prev-btn");
  const playBtn = document.getElementById("deck-play-btn");
  const playIcon = document.getElementById("deck-play-icon");
  const nextBtn = document.getElementById("deck-next-btn");
  const progressBar = document.getElementById("deck-progress-bar");
  const selectorEl = document.getElementById("deck-track-selector");
  const titleEl = document.getElementById("deck-track-title");
  const statusEl = document.getElementById("deck-status-text");

  if (deckEl) deckEl.setAttribute("aria-label", deckDict.regionAria);
  if (controlsEl) controlsEl.setAttribute("aria-label", deckDict.controlsAria);
  if (prevBtn) prevBtn.setAttribute("aria-label", deckDict.prevAria);
  if (nextBtn) nextBtn.setAttribute("aria-label", deckDict.nextAria);
  if (progressBar) progressBar.setAttribute("aria-label", deckDict.seekAria);
  if (selectorEl) selectorEl.setAttribute("aria-label", deckDict.trackListAria);

  const track = getActiveTrack();
  if (titleEl && track) {
    const label = `${track.artist} — ${track.title}`;
    titleEl.textContent = label;
    titleEl.title = track.label ? `${label} (${track.label})` : label;
  }

  if (statusEl) {
    const statusLabel = deckDict[state.deckStatusKey] || deckDict.stateReady;
    statusEl.textContent = statusLabel;
    statusEl.classList.toggle("is-playing", state.deckStatusKey === "statePlaying");
    statusEl.classList.toggle(
      "is-notice",
      state.deckStatusKey === "stateUnconfigured" ||
        state.deckStatusKey === "stateNoTrackId" ||
        state.deckStatusKey === "stateError"
    );
  }

  if (playBtn && playIcon) {
    const playing = audioEngine.isPlaying;
    playBtn.classList.toggle("is-playing", playing);
    playBtn.setAttribute("aria-pressed", String(playing));
    playBtn.setAttribute("aria-label", playing ? deckDict.pauseAria : deckDict.playAria);

    const path = playIcon.querySelector("path");
    if (path) {
      path.setAttribute(
        "d",
        playing ? "M5.5 3.5v9M10.5 3.5v9" : "M5 3.5 12.5 8 5 12.5v-9Z"
      );
    }
  }

  renderDeckTrackSelector();
}

function pauseDeckPlayback() {
  if (audioEngine.el && !audioEngine.el.paused) {
    audioEngine.el.pause();
  }
  audioEngine.isPlaying = false;
  state.deckStatusKey = "statePaused";
  updateAudioControlsUI();
  updateDeckUI();
}

function resumeVisualizerForPlayback() {
  if (!state.vizRunning) {
    state.vizRunning = true;
    updateAudioControlsUI();
    startVisualizer();
  }
}

function selectAndPlayTrack(idx) {
  if (!state.tracks.length) return;
  state.activeTrackIdx =
    ((idx % state.tracks.length) + state.tracks.length) % state.tracks.length;
  const track = getActiveTrack();
  if (!track) return;

  const baseUrl = getWorkerBaseUrl();
  if (!baseUrl) {
    if (audioEngine.el && !audioEngine.el.paused) {
      audioEngine.el.pause();
    }
    audioEngine.isPlaying = false;
    state.deckStatusKey = "stateUnconfigured";
    updateAudioControlsUI();
    updateDeckUI();
    updateDeckProgress();
    return;
  }

  const trackId = typeof track.id === "string" ? track.id.trim() : "";
  if (!TRACK_ID_RE.test(trackId)) {
    if (audioEngine.el && !audioEngine.el.paused) {
      audioEngine.el.pause();
    }
    audioEngine.isPlaying = false;
    state.deckStatusKey = "stateNoTrackId";
    updateAudioControlsUI();
    updateDeckUI();
    updateDeckProgress();
    return;
  }

  ensureAudioGraph();
  resumeVisualizerForPlayback();

  const el = getAudioElement();
  if (audioEngine.loadedTrackId !== trackId) {
    el.pause();
    audioEngine.fallbackTriedTrackId = null;
    el.src = buildPreviewProxyUrl(baseUrl, trackId);
    el.currentTime = 0;
    audioEngine.loadedTrackId = trackId;
  }

  state.deckStatusKey = "stateLoading";
  updateDeckUI();
  updateDeckProgress();

  const playPromise = el.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      audioEngine.isPlaying = false;
      state.deckStatusKey = "stateError";
      updateAudioControlsUI();
      updateDeckUI();
    });
  }
}

function toggleDeckPlayback() {
  if (audioEngine.isPlaying) {
    pauseDeckPlayback();
    return;
  }

  const track = getActiveTrack();
  const baseUrl = getWorkerBaseUrl();
  const trackId = track && typeof track.id === "string" ? track.id.trim() : "";

  if (
    baseUrl &&
    TRACK_ID_RE.test(trackId) &&
    audioEngine.el &&
    audioEngine.loadedTrackId === trackId &&
    audioEngine.el.src
  ) {
    ensureAudioGraph();
    resumeVisualizerForPlayback();
    state.deckStatusKey = "stateLoading";
    updateDeckUI();
    const playPromise = audioEngine.el.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        audioEngine.isPlaying = false;
        state.deckStatusKey = "stateError";
        updateAudioControlsUI();
        updateDeckUI();
      });
    }
    return;
  }

  selectAndPlayTrack(state.activeTrackIdx);
}

function stepTrack(delta) {
  if (!state.tracks.length) return;
  const nextIdx =
    (state.activeTrackIdx + delta + state.tracks.length) % state.tracks.length;

  if (audioEngine.isPlaying) {
    selectAndPlayTrack(nextIdx);
    return;
  }

  state.activeTrackIdx = nextIdx;
  if (audioEngine.el) {
    audioEngine.el.pause();
    audioEngine.el.currentTime = 0;
    audioEngine.loadedTrackId = null;
  }
  state.deckStatusKey = "stateReady";
  updateDeckUI();
  updateDeckProgress();
}

function seekDeckToRatio(ratio) {
  const el = audioEngine.el;
  if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
  const clamped = Math.max(0, Math.min(1, ratio));
  el.currentTime = clamped * el.duration;
  updateDeckProgress();
}

async function hydrateTrackMetadata() {
  const baseUrl = getWorkerBaseUrl();
  if (!baseUrl) return;

  const validIds = state.tracks
    .map((t) => (typeof t.id === "string" ? t.id.trim() : ""))
    .filter((id) => TRACK_ID_RE.test(id));

  if (validIds.length === 0) return;

  const byId = new Map();
  let hydratedFromWorker = false;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(
      `${baseUrl}/tracks?ids=${encodeURIComponent(validIds.join(","))}`,
      { signal: controller.signal }
    );
    if (res.ok) {
      const payload = await res.json();
      const list = Array.isArray(payload) ? payload : payload?.tracks;
      if (Array.isArray(list)) {
        list.forEach((item) => {
          if (item && typeof item.id === "string") {
            byId.set(item.id, item);
          }
        });
        hydratedFromWorker = true;
      }
    }
  } catch {
    // Fall back to direct browser iTunes lookup below
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!hydratedFromWorker) {
    const results = await lookupItunesFromBrowser(validIds);
    if (Array.isArray(results)) {
      results.forEach((item) => {
        if (!item || item.wrapperType !== "track" || !item.trackId) return;
        const idStr = String(item.trackId);
        byId.set(idStr, {
          id: idStr,
          title: typeof item.trackName === "string" ? item.trackName : "",
          artist: typeof item.artistName === "string" ? item.artistName : "",
        });
        if (isValidPreviewUrl(item.previewUrl)) {
          audioEngine.previewUrls.set(idStr, item.previewUrl);
        }
      });
    }
  }

  let updated = false;
  state.tracks.forEach((track) => {
    const id = typeof track.id === "string" ? track.id.trim() : "";
    const fresh = byId.get(id);
    if (!fresh) return;
    if (typeof fresh.title === "string" && fresh.title.trim()) {
      track.title = fresh.title.trim();
      updated = true;
    }
    if (typeof fresh.artist === "string" && fresh.artist.trim()) {
      track.artist = fresh.artist.trim();
      updated = true;
    }
  });

  if (updated) {
    updateDeckUI();
  }
}

function buildAudioSpec() {
  const enAudio = SITE_CONFIG.i18n.en.audio;
  const esAudio = SITE_CONFIG.i18n.es.audio;

  return {
    id: "signal-audio",
    type: "telemetry",
    tone: "elevated",
    header: {
      kicker: {
        en: `${enAudio.index} // ${enAudio.kicker}`,
        es: `${esAudio.index} // ${esAudio.kicker}`,
      },
      title: { en: enAudio.title, es: esAudio.title },
    },
    slots: {
      "header-actions": "audio-status",
      "body-inject": "audio-oscilloscope",
    },
  };
}

function mountAudioStatusSlot(container) {
  const badge = document.createElement("span");
  badge.id = "audio-status-badge";
  badge.className = "audio-state-readout tabular-nums";
  badge.textContent = SITE_CONFIG.i18n[state.lang].audio.statusLive;
  container.appendChild(badge);
}

function mountAudioOscilloscopeSlot(container) {
  const audioDict = SITE_CONFIG.i18n[state.lang].audio;
  const deckDict = audioDict.deck;

  const root = document.createElement("div");
  root.className = "audio-slot-root";

  // 1. Oscilloscope module
  const scopeModule = document.createElement("div");
  scopeModule.className = "scope-module";

  const scopeScreen = document.createElement("div");
  scopeScreen.className = "scope-screen";
  scopeScreen.setAttribute("role", "region");
  scopeScreen.setAttribute("aria-label", "ASCII audio signal oscilloscope");

  const canvas = document.createElement("pre");
  canvas.id = "audio-visualizer";
  canvas.className = `scope-canvas mode-${state.vizMode}`;
  canvas.setAttribute("aria-hidden", "true");

  const telemetryBar = document.createElement("div");
  telemetryBar.className = "scope-telemetry-bar tabular-nums";

  const modeReadout = document.createElement("span");
  modeReadout.id = "scope-mode-readout";
  modeReadout.textContent = `MODE: ${audioDict.modes[state.vizMode] || "SPECTRUM"}`;

  const sourceReadout = document.createElement("span");
  sourceReadout.id = "scope-source-readout";
  sourceReadout.className = "scope-source-readout";
  sourceReadout.textContent = audioDict.sourceSim;

  const peakReadout = document.createElement("span");
  peakReadout.id = "scope-peak-readout";
  peakReadout.textContent = "PEAK: -3.2 dBFS";

  telemetryBar.append(modeReadout, sourceReadout, peakReadout);
  scopeScreen.append(canvas, telemetryBar);

  // Controls
  const controls = document.createElement("div");
  controls.className = "scope-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", audioDict.controlsAria);

  const modeGroup = document.createElement("div");
  modeGroup.className = "mode-switch-group";
  modeGroup.setAttribute("role", "group");
  modeGroup.setAttribute("aria-label", "Visualizer mode");

  ["wave", "spectrum", "noise"].forEach((mode) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.setAttribute("data-viz-mode", mode);
    const active = state.vizMode === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
    btn.textContent = audioDict.modes[mode];
    btn.addEventListener("click", () => {
      state.vizMode = mode;
      if (state.vizRunning) startVisualizer();
      updateAudioControlsUI();
      updateScopeColumns(true);
    });
    modeGroup.appendChild(btn);
  });

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.id = "viz-toggle";
  toggleBtn.className = "cards-button cards-button--sm scope-toggle-btn";
  toggleBtn.setAttribute("aria-pressed", String(!state.vizRunning));

  const toggleIcon = createSvgIcon(
    state.vizRunning ? "M5.5 3.5v9M10.5 3.5v9" : "M5 3.5 12 8l-7 4.5v-9Z",
    "icon-svg",
    "viz-toggle-icon"
  );
  const toggleLabel = document.createElement("span");
  toggleLabel.id = "viz-toggle-label";
  toggleLabel.textContent = state.vizRunning
    ? audioDict.stateRunning
    : audioDict.statePaused;

  toggleBtn.append(toggleIcon, toggleLabel);
  toggleBtn.addEventListener("click", () => {
    state.vizRunning = !state.vizRunning;
    updateAudioControlsUI();
    if (state.vizRunning) {
      startVisualizer();
    } else {
      stopVisualizer();
    }
  });

  controls.append(modeGroup, toggleBtn);
  scopeModule.append(scopeScreen, controls);

  // 2. Preview deck
  const deck = document.createElement("div");
  deck.id = "audio-deck";
  deck.className = "audio-deck";
  deck.setAttribute("role", "region");
  deck.setAttribute("aria-label", deckDict.regionAria);

  const deckTop = document.createElement("div");
  deckTop.className = "deck-top-row";

  const deckKicker = document.createElement("span");
  deckKicker.className = "mono-meta deck-kicker";
  deckKicker.textContent = deckDict.kicker;

  const deckStatus = document.createElement("span");
  deckStatus.id = "deck-status-text";
  deckStatus.className = "deck-status tabular-nums";
  deckStatus.setAttribute("aria-live", "polite");
  deckStatus.textContent = deckDict[state.deckStatusKey] || deckDict.stateReady;

  deckTop.append(deckKicker, deckStatus);

  const transportRow = document.createElement("div");
  transportRow.className = "deck-transport-row";

  const deckControls = document.createElement("div");
  deckControls.id = "deck-controls";
  deckControls.className = "deck-controls";
  deckControls.setAttribute("role", "group");
  deckControls.setAttribute("aria-label", deckDict.controlsAria);

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.id = "deck-prev-btn";
  prevBtn.className = "cards-button cards-button--sm deck-icon-btn";
  prevBtn.setAttribute("aria-label", deckDict.prevAria);
  prevBtn.appendChild(createSvgIcon("M3.5 3.5v9M12.5 4 6 8l6.5 4V4Z"));
  prevBtn.addEventListener("click", () => stepTrack(-1));

  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.id = "deck-play-btn";
  playBtn.className = "cards-button cards-button--sm deck-icon-btn deck-play-btn";
  playBtn.setAttribute("aria-label", deckDict.playAria);
  playBtn.setAttribute("aria-pressed", String(audioEngine.isPlaying));
  playBtn.appendChild(
    createSvgIcon("M5 3.5 12.5 8 5 12.5v-9Z", "icon-svg", "deck-play-icon")
  );
  playBtn.addEventListener("click", () => toggleDeckPlayback());

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.id = "deck-next-btn";
  nextBtn.className = "cards-button cards-button--sm deck-icon-btn";
  nextBtn.setAttribute("aria-label", deckDict.nextAria);
  nextBtn.appendChild(createSvgIcon("M12.5 3.5v9M3.5 4 10 8l-6.5 4V4Z"));
  nextBtn.addEventListener("click", () => stepTrack(1));

  deckControls.append(prevBtn, playBtn, nextBtn);

  const trackMeta = document.createElement("div");
  trackMeta.className = "deck-track-meta";

  const trackTitle = document.createElement("span");
  trackTitle.id = "deck-track-title";
  trackTitle.className = "deck-track-title";

  const trackTime = document.createElement("span");
  trackTime.id = "deck-time-readout";
  trackTime.className = "deck-time tabular-nums";
  trackTime.textContent = "0:00 / 0:30";

  trackMeta.append(trackTitle, trackTime);
  transportRow.append(deckControls, trackMeta);

  const progressWrap = document.createElement("div");
  progressWrap.className = "deck-progress-wrap";

  const progressBar = document.createElement("div");
  progressBar.id = "deck-progress-bar";
  progressBar.className = "deck-progress-track";
  progressBar.setAttribute("role", "slider");
  progressBar.tabIndex = 0;
  progressBar.setAttribute("aria-label", deckDict.seekAria);
  progressBar.setAttribute("aria-valuemin", "0");
  progressBar.setAttribute("aria-valuemax", "30");
  progressBar.setAttribute("aria-valuenow", "0");
  progressBar.setAttribute("aria-valuetext", "0:00 / 0:30");

  const progressRail = document.createElement("div");
  progressRail.className = "deck-progress-rail";
  const progressFill = document.createElement("div");
  progressFill.id = "deck-progress-fill";
  progressFill.className = "deck-progress-fill";
  progressRail.appendChild(progressFill);
  progressBar.appendChild(progressRail);

  progressBar.addEventListener("click", (event) => {
    const rect = progressBar.getBoundingClientRect();
    if (rect.width <= 0) return;
    seekDeckToRatio((event.clientX - rect.left) / rect.width);
  });

  progressBar.addEventListener("keydown", (event) => {
    const el = audioEngine.el;
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      el.currentTime = Math.min(el.duration, el.currentTime + 2);
      updateDeckProgress();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      el.currentTime = Math.max(0, el.currentTime - 2);
      updateDeckProgress();
    } else if (event.key === "Home") {
      event.preventDefault();
      el.currentTime = 0;
      updateDeckProgress();
    } else if (event.key === "End") {
      event.preventDefault();
      el.currentTime = el.duration;
      updateDeckProgress();
    }
  });

  progressWrap.appendChild(progressBar);

  const trackSelector = document.createElement("div");
  trackSelector.id = "deck-track-selector";
  trackSelector.className = "deck-track-selector";
  trackSelector.setAttribute("role", "group");
  trackSelector.setAttribute("aria-label", deckDict.trackListAria);

  deck.append(deckTop, transportRow, progressWrap, trackSelector);

  // 3. Producer & streaming links block
  const producer = document.createElement("div");
  producer.className = "producer-block";

  const producerHeader = document.createElement("div");
  producerHeader.className = "producer-header";

  const producerTag = document.createElement("span");
  producerTag.className = "producer-tag";
  producerTag.textContent = audioDict.producerTag;

  const artistRow = document.createElement("div");
  artistRow.className = "artist-row";

  const artistLabel = document.createElement("span");
  artistLabel.className = "mono-meta";
  artistLabel.textContent = audioDict.artistLabel;

  const artistName = document.createElement("strong");
  artistName.className = "artist-name";
  artistName.textContent = audioDict.artistName;

  artistRow.append(artistLabel, artistName);
  producerHeader.append(producerTag, artistRow);

  const musicLinksWrap = document.createElement("div");
  musicLinksWrap.className = "music-links-wrap";

  const listenLabel = document.createElement("span");
  listenLabel.className = "mono-meta";
  listenLabel.textContent = audioDict.listenLabel;

  const musicLinksList = document.createElement("ul");
  musicLinksList.id = "music-links-list";
  musicLinksList.className = "music-links-list";

  SITE_CONFIG.musicLinks.forEach((item) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "music-link";
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", `${item.label} -- Ronet`);

    const span = document.createElement("span");
    span.textContent = item.label;

    a.append(span, createArrowSvg());
    li.appendChild(a);
    musicLinksList.appendChild(li);
  });

  musicLinksWrap.append(listenLabel, musicLinksList);
  producer.append(producerHeader, musicLinksWrap);

  root.append(scopeModule, deck, producer);
  container.appendChild(root);

  // Lifecycle listeners cleaned up automatically on slot unmount/update
  resizeSpectrum(spectrum.cols);

  const onReducedMotionChange = () => {
    if (state.vizMode !== "spectrum") return;
    if (staticSpectrum()) stopVisualizer();
    renderAudioFrame();
    if (state.vizRunning) startVisualizer();
  };
  REDUCED_MOTION_QUERY.addEventListener("change", onReducedMotionChange);

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopVisualizer();
    } else if (state.vizRunning) {
      startVisualizer();
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  let resizeFallbackBound = false;
  if (typeof window.ResizeObserver === "function") {
    if (scopeResizeObserver) {
      scopeResizeObserver.disconnect();
    }
    scopeResizeObserver = new window.ResizeObserver(handleScopeResize);
    scopeResizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", handleScopeResize);
    resizeFallbackBound = true;
  }

  let disposed = false;
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!disposed) updateScopeColumns(false);
    });
  }

  const initFrameId = window.requestAnimationFrame(() => {
    if (disposed) return;
    updateAudioControlsUI();
    updateDeckUI();
    updateDeckProgress();
    updateScopeColumns(true);
    if (state.vizRunning) {
      startVisualizer();
    }
  });

  return () => {
    disposed = true;
    window.cancelAnimationFrame(initFrameId);
    stopVisualizer();
    REDUCED_MOTION_QUERY.removeEventListener("change", onReducedMotionChange);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    if (scopeResizeObserver) {
      scopeResizeObserver.disconnect();
      scopeResizeObserver = null;
    }
    if (resizeFallbackBound) {
      window.removeEventListener("resize", handleScopeResize);
    }
  };
}

function renderAudioCard(lang) {
  const host = document.getElementById("slot-card-audio");
  if (!host) return;

  const spec = buildAudioSpec();
  const opts = {
    locale: lang,
    fallbackLocale: "en",
    slots: {
      "signal-audio:audio-status": mountAudioStatusSlot,
      "signal-audio:audio-oscilloscope": mountAudioOscilloscopeSlot,
    },
  };

  if (cardHandles.audio) {
    cardHandles.audio.update(spec, opts);
  } else {
    cardHandles.audio = mountCard(host, spec, opts);
  }
}

/* ============================================================================
   SECTION 03: STUFF I'VE BEEN BUILDING (@cards/vanilla mountCard grid)
   ============================================================================ */

function buildProjectSpec(project) {
  const enProjects = SITE_CONFIG.i18n.en.projects;
  const esProjects = SITE_CONFIG.i18n.es.projects;

  const header = {
    kicker: `[${project.index}]`,
    title: project.name,
    subtitle: project.repoLabel,
  };

  if (project.badge) {
    header.badge = {
      label: project.badge,
      variant: project.featured ? "accent" : "neutral",
    };
  }

  const actions = [];
  if (project.liveUrl) {
    actions.push({
      id: "live",
      label: { en: enProjects.viewLive, es: esProjects.viewLive },
      variant: "primary",
      href: project.liveUrl,
    });
  }
  actions.push({
    id: "source",
    label: { en: enProjects.viewRepo, es: esProjects.viewRepo },
    variant: "default",
    href: project.url,
  });

  const spec = {
    id: `project-${project.id}`,
    type: "telemetry",
    tone: project.featured ? "elevated" : "neutral",
    header,
    slots: {
      "body-inject": `project-body-${project.id}`,
    },
    footer: {
      actions,
    },
  };

  if (project.highlights) {
    spec.metaStrip = project.highlights.en.map((enItem, idx) => ({
      label: "::",
      value: { en: enItem, es: project.highlights.es[idx] || enItem },
      accent: idx === 0,
    }));
  }

  return spec;
}

function renderProjects(lang) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  cardHandles.projects.forEach((handle) => handle.destroy());
  cardHandles.projects = [];
  grid.replaceChildren();

  SITE_CONFIG.projects.forEach((project, idx) => {
    const slotWrap = document.createElement("div");
    let layoutClass = "project-slot--half";
    if (project.featured) {
      layoutClass = "project-slot--featured";
    } else if (idx === 1) {
      layoutClass = "project-slot--sidekick";
    }
    slotWrap.className = `project-slot ${layoutClass}`;
    grid.appendChild(slotWrap);

    const spec = buildProjectSpec(project);
    const bodySlotKey = `${spec.id}:project-body-${project.id}`;

    const handle = mountCard(slotWrap, spec, {
      locale: lang,
      fallbackLocale: "en",
      slots: {
        [bodySlotKey]: (container) => {
          const wrap = document.createElement("div");
          wrap.className = "project-body-slot";

          const summary = document.createElement("p");
          summary.className = "project-summary";
          summary.textContent = project.summary[lang];

          const stackList = document.createElement("ul");
          stackList.className = "cards-chip-list project-stack-list";
          project.stack.forEach((tech) => {
            const li = document.createElement("li");
            li.className = "cards-chip";
            li.textContent = tech;
            stackList.appendChild(li);
          });

          wrap.append(summary, stackList);
          container.appendChild(wrap);
        },
      },
    });

    cardHandles.projects.push(handle);
  });
}

/* ============================================================================
   SECTION 04: SERVICE // LOG (@cards/vanilla mountCard)
   ============================================================================ */

function buildServiceLogSpec() {
  const enLog = SITE_CONFIG.i18n.en.serviceLog;
  const esLog = SITE_CONFIG.i18n.es.serviceLog;

  return {
    id: "service-log",
    type: "telemetry",
    header: {
      kicker: {
        en: `${enLog.index} // ${enLog.kicker}`,
        es: `${esLog.index} // ${esLog.kicker}`,
      },
      title: { en: enLog.title, es: esLog.title },
      subtitle: { en: enLog.subtitle, es: esLog.subtitle },
      badge: {
        label: { en: enLog.rangeBadge, es: esLog.rangeBadge },
        variant: "neutral",
      },
    },
    slots: {
      "body-inject": "service-log-timeline",
    },
  };
}

function mountServiceLogSlot(container) {
  const lang = state.lang;
  const logDict = SITE_CONFIG.i18n[lang].serviceLog;

  const list = document.createElement("ol");
  list.id = "service-log-list";
  list.className = "service-log-list";
  if (logDict?.listAria) {
    list.setAttribute("aria-label", logDict.listAria);
  }

  SITE_CONFIG.serviceLog.forEach((entry) => {
    const row = document.createElement("li");
    row.className = entry.current ? "service-log-row is-current" : "service-log-row";

    const periodCol = document.createElement("div");
    periodCol.className = "service-log-period-col tabular-nums";

    const indicator = document.createElement("span");
    indicator.className = "service-log-indicator";
    indicator.setAttribute("aria-hidden", "true");

    const periodText = document.createElement("span");
    periodText.className = "service-log-period";
    periodText.textContent = entry.period;
    if (entry.current && logDict?.currentAria) {
      periodText.setAttribute("aria-label", `${entry.period} (${logDict.currentAria})`);
    }

    periodCol.append(indicator, periodText);

    const body = document.createElement("div");
    body.className = "service-log-body";

    const meta = document.createElement("div");
    meta.className = "service-log-meta";

    const company = document.createElement("span");
    company.className = "service-log-company";
    company.textContent = entry.company;

    const sep = document.createElement("span");
    sep.className = "service-log-sep";
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "//";

    const role = document.createElement("span");
    role.className = "service-log-role";
    role.textContent = entry.role;

    meta.append(company, sep, role);

    const desc = document.createElement("p");
    desc.className = "service-log-desc";
    desc.textContent = entry.summary[lang];

    body.append(meta, desc);
    row.append(periodCol, body);
    list.appendChild(row);
  });

  container.appendChild(list);
}

function renderServiceLogCard(lang) {
  const host = document.getElementById("slot-card-service-log");
  if (!host) return;

  const spec = buildServiceLogSpec();
  const opts = {
    locale: lang,
    fallbackLocale: "en",
    slots: {
      "service-log:service-log-timeline": mountServiceLogSlot,
    },
  };

  if (cardHandles.serviceLog) {
    cardHandles.serviceLog.update(spec, opts);
  } else {
    cardHandles.serviceLog = mountCard(host, spec, opts);
  }
}

/* ============================================================================
   CARD 05: INTERACTIVE CONSOLE (C.A.R.D.S. named body-inject slot)
   ============================================================================ */

function renderTerminalEntries(outputEl) {
  if (!outputEl) return;
  outputEl.replaceChildren();

  state.consoleEntries.forEach((entry) => {
    if (entry.kind === "cmd") {
      const line = document.createElement("div");
      line.className = "term-line term-line-cmd";

      const promptSpan = document.createElement("span");
      promptSpan.className = "term-prompt-echo";
      promptSpan.textContent = entry.prompt;

      const cmdSpan = document.createElement("span");
      cmdSpan.textContent = entry.text;

      line.append(promptSpan, cmdSpan);
      outputEl.appendChild(line);
      return;
    }

    const line = document.createElement("div");
    line.className = entry.variant ? `term-line term-line-${entry.variant}` : "term-line";
    line.textContent = entry.text;
    outputEl.appendChild(line);
  });

  outputEl.scrollTop = outputEl.scrollHeight;
}

function appendTerminalLine(text, variant = "") {
  state.consoleEntries.push({ kind: "line", text, variant });
  const output = document.getElementById("terminal-output");
  if (!output) return;

  const line = document.createElement("div");
  line.className = variant ? `term-line term-line-${variant}` : "term-line";
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function appendCommandEcho(cmdText) {
  const prompt = SITE_CONFIG.i18n[state.lang].console.prompt;
  state.consoleEntries.push({ kind: "cmd", prompt, text: cmdText });
  const output = document.getElementById("terminal-output");
  if (!output) return;

  const line = document.createElement("div");
  line.className = "term-line term-line-cmd";

  const promptSpan = document.createElement("span");
  promptSpan.className = "term-prompt-echo";
  promptSpan.textContent = prompt;

  const cmdSpan = document.createElement("span");
  cmdSpan.textContent = cmdText;

  line.append(promptSpan, cmdSpan);
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function resetBootBanner(targetOutput = null) {
  state.consoleEntries = [];
  state.consoleDirty = false;
  const bootLines = SITE_CONFIG.i18n[state.lang].console.bootLines;
  bootLines.forEach((line, idx) => {
    state.consoleEntries.push({
      kind: "line",
      text: line,
      variant: idx === 0 ? "accent" : "system",
    });
  });

  const output = targetOutput || document.getElementById("terminal-output");
  if (output) {
    renderTerminalEntries(output);
  }
}

function normalizeCommandInput(rawInput) {
  return String(rawInput || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function executeCommand(rawInput) {
  const trimmed = String(rawInput || "").trim();
  if (!trimmed) return;

  const cmd = normalizeCommandInput(trimmed);
  const consoleDict = SITE_CONFIG.i18n[state.lang].console;

  if (state.cmdHistory[state.cmdHistory.length - 1] !== trimmed) {
    state.cmdHistory.push(trimmed);
  }
  state.cmdHistoryIdx = state.cmdHistory.length;

  if (cmd === "clear") {
    resetBootBanner();
    return;
  }

  state.consoleDirty = true;
  appendCommandEcho(trimmed);

  const resolvedCmd = COMMAND_ALIASES[cmd] || cmd;

  if (resolvedCmd === "reset") {
    const hadEasterTheme = Boolean(state.easterTheme);
    clearEasterTheme();
    const lines = hadEasterTheme
      ? consoleDict.commands.reset
      : consoleDict.commands.resetAlreadyDefault;
    lines.forEach((line) => {
      appendTerminalLine(line, hadEasterTheme ? "accent" : "system");
    });
    return;
  }

  const responseLines = consoleDict.commands[resolvedCmd];
  if (responseLines) {
    const easterTheme = EASTER_THEME_COMMANDS[resolvedCmd];
    if (easterTheme) {
      setEasterTheme(easterTheme);
    }

    responseLines.forEach((line, idx) => {
      if (resolvedCmd === "cat" && idx < responseLines.length - 1) {
        appendTerminalLine(line, "ascii");
        return;
      }
      const isAccentLine =
        line.includes("The Ryzen develops.") ||
        EASTER_ACCENT_PREFIXES.some((prefix) => line.startsWith(prefix));
      appendTerminalLine(line, isAccentLine ? "accent" : "");
    });

    if (
      easterTheme &&
      (resolvedCmd === "blacklist" || resolvedCmd === "motherlode") &&
      consoleDict.themeActivated?.[easterTheme]
    ) {
      appendTerminalLine(consoleDict.themeActivated[easterTheme], "accent");
    }
  } else {
    appendTerminalLine(`${consoleDict.unknownPrefix} ${trimmed}`, "error");
    appendTerminalLine(consoleDict.unknownHint, "system");
  }
}

function buildConsoleSpec() {
  const enConsole = SITE_CONFIG.i18n.en.console;
  const esConsole = SITE_CONFIG.i18n.es.console;

  return {
    id: "interactive-console",
    type: "telemetry",
    tone: "elevated",
    header: {
      kicker: {
        en: `${enConsole.index} // ${enConsole.kicker}`,
        es: `${esConsole.index} // ${esConsole.kicker}`,
      },
      title: { en: enConsole.title, es: esConsole.title },
    },
    slots: {
      "body-inject": "terminal-console",
    },
  };
}

function mountConsoleSlot(container) {
  const consoleDict = SITE_CONFIG.i18n[state.lang].console;

  const root = document.createElement("div");
  root.className = "console-slot-root";

  const frame = document.createElement("div");
  frame.className = "terminal-frame";

  const output = document.createElement("div");
  output.id = "terminal-output";
  output.className = "terminal-output";
  output.setAttribute("role", "log");
  output.setAttribute("aria-live", "polite");
  output.setAttribute("aria-relevant", "additions");
  output.tabIndex = 0;

  const form = document.createElement("form");
  form.id = "terminal-form";
  form.className = "terminal-input-row";
  form.setAttribute("autocomplete", "off");

  const promptLabel = document.createElement("label");
  promptLabel.htmlFor = "terminal-input";
  promptLabel.className = "terminal-prompt";
  promptLabel.textContent = consoleDict.prompt;

  const input = document.createElement("input");
  input.id = "terminal-input";
  input.className = "terminal-input";
  input.type = "text";
  input.name = "command";
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocomplete", "off");
  input.setAttribute("autocorrect", "off");
  input.placeholder = consoleDict.placeholder;
  input.setAttribute("aria-label", consoleDict.inputAria);

  const runBtn = document.createElement("button");
  runBtn.type = "submit";
  runBtn.className = "cards-button cards-button--sm terminal-run-btn";
  runBtn.textContent = consoleDict.runButton;

  form.append(promptLabel, input, runBtn);
  frame.append(output, form);

  const quickWrap = document.createElement("div");
  quickWrap.className = "quick-commands-wrap";

  const quickLabel = document.createElement("span");
  quickLabel.className = "mono-meta";
  quickLabel.textContent = consoleDict.quickLabel;

  const quickGrid = document.createElement("div");
  quickGrid.id = "quick-commands";
  quickGrid.className = "quick-commands";
  quickGrid.setAttribute("role", "group");
  quickGrid.setAttribute("aria-label", "Quick terminal commands");

  QUICK_COMMAND_ORDER.forEach((cmd) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm quick-cmd-btn";
    btn.textContent = cmd;
    btn.addEventListener("click", () => {
      executeCommand(cmd);
    });
    quickGrid.appendChild(btn);
  });

  quickWrap.append(quickLabel, quickGrid);
  root.append(frame, quickWrap);
  container.appendChild(root);

  if (!state.consoleDirty || state.consoleEntries.length === 0) {
    resetBootBanner(output);
  } else {
    renderTerminalEntries(output);
  }

  const onSubmit = (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = "";
    executeCommand(value);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowUp") {
      if (state.cmdHistory.length === 0) return;
      event.preventDefault();
      state.cmdHistoryIdx = Math.max(0, state.cmdHistoryIdx - 1);
      input.value = state.cmdHistory[state.cmdHistoryIdx] || "";
    } else if (event.key === "ArrowDown") {
      if (state.cmdHistory.length === 0) return;
      event.preventDefault();
      state.cmdHistoryIdx = Math.min(
        state.cmdHistory.length,
        state.cmdHistoryIdx + 1
      );
      input.value = state.cmdHistory[state.cmdHistoryIdx] || "";
    } else if (event.key === "Tab") {
      const partial = input.value.trim().toLowerCase();
      if (!partial) return;
      const match = QUICK_COMMAND_ORDER.find((c) => c.startsWith(partial));
      if (match) {
        event.preventDefault();
        input.value = match;
      }
    }
  };

  form.addEventListener("submit", onSubmit);
  input.addEventListener("keydown", onKeyDown);

  return () => {
    form.removeEventListener("submit", onSubmit);
    input.removeEventListener("keydown", onKeyDown);
  };
}

function renderConsoleCard(lang) {
  const host = document.getElementById("slot-card-console");
  if (!host) return;

  const spec = buildConsoleSpec();
  const opts = {
    locale: lang,
    fallbackLocale: "en",
    slots: {
      "interactive-console:terminal-console": mountConsoleSlot,
    },
  };

  if (cardHandles.console) {
    cardHandles.console.update(spec, opts);
  } else {
    cardHandles.console = mountCard(host, spec, opts);
  }
}

/* ============================================================================
   CARD 06: TOOLBOX (@cards/vanilla mountCard)
   ============================================================================ */

function buildToolboxSpec() {
  const enToolbox = SITE_CONFIG.i18n.en.toolbox;
  const esToolbox = SITE_CONFIG.i18n.es.toolbox;

  return {
    id: "toolbox-inventory",
    type: "telemetry",
    header: {
      kicker: {
        en: `${enToolbox.index} // ${enToolbox.kicker}`,
        es: `${esToolbox.index} // ${esToolbox.kicker}`,
      },
      title: { en: enToolbox.title, es: esToolbox.title },
      subtitle: { en: enToolbox.subtitle, es: esToolbox.subtitle },
    },
    slots: {
      "body-inject": "toolbox-groups",
    },
  };
}

function mountToolboxSlot(container) {
  const lang = state.lang;
  const groupsWrap = document.createElement("div");
  groupsWrap.id = "toolbox-groups";
  groupsWrap.className = "toolbox-groups";

  SITE_CONFIG.toolbox.forEach((group) => {
    const section = document.createElement("div");
    section.className = "toolbox-group";

    const heading = document.createElement("h3");
    heading.className = "toolbox-group-title";
    heading.textContent = group.title[lang];

    const list = document.createElement("ul");
    list.className = "cards-chip-list";

    group.items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "cards-chip toolbox-chip";
      li.textContent = item.name;
      list.appendChild(li);
    });

    section.append(heading, list);
    groupsWrap.appendChild(section);
  });

  container.appendChild(groupsWrap);
}

function renderToolboxCard(lang) {
  const host = document.getElementById("slot-card-toolbox");
  if (!host) return;

  const spec = buildToolboxSpec();
  const opts = {
    locale: lang,
    fallbackLocale: "en",
    slots: {
      "toolbox-inventory:toolbox-groups": mountToolboxSlot,
    },
  };

  if (cardHandles.toolbox) {
    cardHandles.toolbox.update(spec, opts);
  } else {
    cardHandles.toolbox = mountCard(host, spec, opts);
  }
}

/* ============================================================================
   CARD 07: SIGNAL // DIRECTORY (@cards/vanilla mountCard)
   ============================================================================ */

function buildDirectorySpec() {
  const enDir = SITE_CONFIG.i18n.en.directory;
  const esDir = SITE_CONFIG.i18n.es.directory;

  return {
    id: "signal-directory",
    type: "telemetry",
    header: {
      kicker: {
        en: `${enDir.index} // ${enDir.kicker}`,
        es: `${esDir.index} // ${esDir.kicker}`,
      },
      title: { en: enDir.title, es: esDir.title },
      subtitle: { en: enDir.subtitle, es: esDir.subtitle },
      badge: {
        label: localizedPair((d) => d.directory.count),
        variant: "neutral",
      },
    },
    slots: {
      "body-inject": "directory-channels",
    },
  };
}

function mountDirectorySlot(container) {
  const lang = state.lang;
  const grid = document.createElement("div");
  grid.id = "directory-grid";
  grid.className = "directory-grid";

  SITE_CONFIG.directoryGroups.forEach((group) => {
    const column = document.createElement("div");
    column.className = "directory-group";

    const header = document.createElement("div");
    header.className = "directory-group-header";

    const title = document.createElement("h3");
    title.className = "directory-group-title";
    title.textContent = group.title[lang];

    const count = document.createElement("span");
    count.className = "directory-group-count";
    count.textContent = `[${String(group.items.length).padStart(2, "0")}]`;

    header.append(title, count);

    const list = document.createElement("ul");
    list.className = "directory-list";

    group.items.forEach((item) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "directory-row";
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", `${item.name} (${item.handle})`);

      const platform = document.createElement("span");
      platform.className = "directory-platform";
      platform.textContent = item.name;

      const right = document.createElement("span");
      right.className = "directory-row-right";

      const handle = document.createElement("span");
      handle.className = "directory-handle";
      handle.textContent = item.handle;

      right.append(handle, createArrowSvg("icon-svg directory-arrow"));
      a.append(platform, right);
      li.appendChild(a);
      list.appendChild(li);
    });

    column.append(header, list);
    grid.appendChild(column);
  });

  container.appendChild(grid);
}

function renderDirectoryCard(lang) {
  const host = document.getElementById("slot-card-directory");
  if (!host) return;

  const spec = buildDirectorySpec();
  const opts = {
    locale: lang,
    fallbackLocale: "en",
    slots: {
      "signal-directory:directory-channels": mountDirectorySlot,
    },
  };

  if (cardHandles.directory) {
    cardHandles.directory.update(spec, opts);
  } else {
    cardHandles.directory = mountCard(host, spec, opts);
  }
}

/* ============================================================================
   LANGUAGE TOGGLE & BOOTSTRAP
   ============================================================================ */

function applyLanguage(lang) {
  state.lang = lang;
  saveLang(lang);
  renderStaticI18n(lang);
  renderHeroMeta(lang);
  renderTicker(lang);
  renderAboutCard(lang);
  renderAudioCard(lang);
  renderProjects(lang);
  renderServiceLogCard(lang);
  renderConsoleCard(lang);
  renderToolboxCard(lang);
  renderDirectoryCard(lang);
  renderNowPlaying();
}

function logDevToolsGreeting() {
  if (typeof console === "undefined" || typeof console.info !== "function") return;
  console.info(
    "%cMYTHIC SIGNAL 02 // im.ronet.site%c\nPowered by C.A.R.D.S. v1.2.2 & native ES modules. Tuned for low latency and clear signal.\nInspecting under the hood? Hidden shell commands await (hint: 'cat', 'blacklist', 'motherlode').",
    "color: #FF5A3A; background: #0D0D0D; border: 1px solid #262626; padding: 3px 8px; font-weight: 600; font-family: monospace;",
    "color: #8E8C84; font-family: monospace;"
  );
}

function initLanguageToggle() {
  const toggleBtn = document.getElementById("lang-toggle");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const nextLang = state.lang === "en" ? "es" : "en";
    applyLanguage(nextLang);
  });
}

function init() {
  logDevToolsGreeting();
  initThemePreferences();
  renderFooterLinks();
  applyLanguage(state.lang);
  initLanguageToggle();
  initBogotaClock();
  initNowPlaying();
  initHeroAscii();
  hydrateTrackMetadata();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
