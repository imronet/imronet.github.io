/**
 * ============================================================================
 * IM.RONET.SITE // INTERACTIVE TELEMETRY & UI ENGINE
 * Pure ES6+ Vanilla JS -- Zero external dependencies
 * ============================================================================
 */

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
  m3gtr: "blacklist",
  bass: "skrillex",
  career: "log",
  "100.9": "radio",
  funa: "wthail",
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
  "> TUNING",
  "> [wtHAIL]",
];

const state = {
  lang: loadSavedLang(),
  vizMode: "spectrum",
  vizRunning: !REDUCED_MOTION_QUERY.matches,
  vizPhase: 0,
  vizFrameId: null,
  vizLastTick: 0,
  cmdHistory: [],
  cmdHistoryIdx: -1,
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

function createArrowSvg(className = "icon-svg") {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.5");
  svg.setAttribute("stroke-linecap", "square");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M5 11 11 5M6 5h5v5");
  svg.appendChild(path);
  return svg;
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

      // Stagger character lock-in smoothly across the block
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
   RENDERERS (Driven by centralized SITE_CONFIG for instant EN/ES toggle)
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

  const terminalInput = document.getElementById("terminal-input");
  if (terminalInput) {
    terminalInput.setAttribute("placeholder", dict.console.placeholder);
    terminalInput.setAttribute("aria-label", dict.console.inputAria);
  }

  const scopeControls = document.querySelector(".scope-controls");
  if (scopeControls) {
    scopeControls.setAttribute("aria-label", dict.audio.controlsAria);
  }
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

  if (section) {
    section.setAttribute("aria-label", tickerDict.ariaLabel);
  }
  if (viewport) {
    viewport.setAttribute("aria-label", tickerDict.ariaLabel);
  }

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

function renderAbout(lang) {
  const aboutDict = SITE_CONFIG.i18n[lang].about;
  const dossierGrid = document.getElementById("subject-dossier-grid");
  const body = document.getElementById("about-body");
  const offscreen = document.getElementById("offscreen-list");

  if (dossierGrid && Array.isArray(aboutDict.dossier)) {
    dossierGrid.replaceChildren();
    aboutDict.dossier.forEach(({ key, value, tooltip }) => {
      const cell = document.createElement("div");
      cell.className = "dossier-cell";

      const dt = document.createElement("dt");
      dt.className = "dossier-key";
      dt.textContent = key;

      const dd = document.createElement("dd");
      dd.className = "dossier-val";

      if (tooltip) {
        const hint = document.createElement("span");
        hint.className = "dossier-val-hint";
        hint.title = tooltip;
        hint.tabIndex = 0;
        hint.setAttribute("aria-label", `${value} (${tooltip})`);
        hint.textContent = value;
        dd.appendChild(hint);
      } else {
        dd.textContent = value;
      }

      cell.append(dt, dd);
      dossierGrid.appendChild(cell);
    });
  }

  if (body) {
    body.replaceChildren();
    aboutDict.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      body.appendChild(p);
    });
  }

  if (offscreen) {
    offscreen.replaceChildren();
    aboutDict.offscreenItems.forEach((label) => {
      const li = document.createElement("li");
      li.className = "offscreen-tag";
      li.textContent = label;
      offscreen.appendChild(li);
    });
  }
}

function renderMusicLinks() {
  const list = document.getElementById("music-links-list");
  if (!list) return;

  list.replaceChildren();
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
    list.appendChild(li);
  });
}

function renderProjects(lang) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  const projectsDict = SITE_CONFIG.i18n[lang].projects;
  grid.replaceChildren();

  SITE_CONFIG.projects.forEach((project, idx) => {
    const hasLive = Boolean(project.liveUrl);
    const card = document.createElement(hasLive ? "article" : "a");
    if (!hasLive) {
      card.href = project.url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
    }

    let layoutClass = "is-third";
    if (project.featured) {
      layoutClass = "is-featured";
    } else if (idx === 1) {
      layoutClass = "is-sidekick";
    }
    card.className = `project-card ${layoutClass}`;

    // Top row: index + flagship/secondary badge + arrow
    const top = document.createElement("div");
    top.className = "project-top";

    const metaLeft = document.createElement("div");
    metaLeft.className = "project-meta-left";

    const indexEl = document.createElement("span");
    indexEl.className = "project-idx";
    indexEl.textContent = `[${project.index}]`;
    metaLeft.appendChild(indexEl);

    if (project.badge && project.badge[lang]) {
      const badge = document.createElement("span");
      badge.className = project.featured ? "flagship-badge" : "project-badge";
      badge.textContent = project.badge[lang];
      metaLeft.appendChild(badge);
    }

    if (hasLive) {
      const topLink = document.createElement("a");
      topLink.href = project.liveUrl;
      topLink.target = "_blank";
      topLink.rel = "noopener noreferrer";
      topLink.className = "project-top-link";
      topLink.setAttribute("aria-label", `${project.name} (${projectsDict.viewLive})`);
      topLink.appendChild(createArrowSvg("icon-svg project-arrow"));
      top.append(metaLeft, topLink);
    } else {
      top.append(metaLeft, createArrowSvg("icon-svg project-arrow"));
    }

    // Title + repo path
    const headingGroup = document.createElement("div");
    const nameEl = document.createElement("h3");
    nameEl.className = "project-name";
    nameEl.textContent = project.name;

    const repoEl = document.createElement("p");
    repoEl.className = "project-repo";
    repoEl.textContent = project.repoLabel;

    headingGroup.append(nameEl, repoEl);

    // Description
    const summaryEl = document.createElement("p");
    summaryEl.className = "project-summary";
    summaryEl.textContent = project.summary[lang];

    card.append(top, headingGroup, summaryEl);

    // Optional highlights strip for flagship
    if (project.highlights && project.highlights[lang]) {
      const hlList = document.createElement("ul");
      hlList.className = "project-highlights";
      project.highlights[lang].forEach((entry) => {
        const li = document.createElement("li");
        li.className = "project-highlight-item";
        li.textContent = entry;
        hlList.appendChild(li);
      });
      card.appendChild(hlList);
    }

    // Footer: stack pills + inspect CTA
    const footer = document.createElement("div");
    footer.className = "project-footer";

    const stackList = document.createElement("ul");
    stackList.className = "project-stack";
    project.stack.forEach((tech) => {
      const li = document.createElement("li");
      li.className = "stack-pill";
      li.textContent = tech;
      stackList.appendChild(li);
    });

    if (hasLive) {
      const actions = document.createElement("div");
      actions.className = "project-actions";

      const liveLink = document.createElement("a");
      liveLink.className = "project-cta project-cta-live";
      liveLink.href = project.liveUrl;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      liveLink.textContent = projectsDict.viewLive;

      const repoLink = document.createElement("a");
      repoLink.className = "project-cta";
      repoLink.href = project.url;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      repoLink.textContent = projectsDict.viewRepo;

      actions.append(liveLink, repoLink);
      footer.append(stackList, actions);
    } else {
      const cta = document.createElement("span");
      cta.className = "project-cta";
      cta.textContent = projectsDict.viewRepo;

      footer.append(stackList, cta);
    }
    card.appendChild(footer);

    grid.appendChild(card);
  });
}

function renderServiceLog(lang) {
  const list = document.getElementById("service-log-list");
  if (!list || !Array.isArray(SITE_CONFIG.serviceLog)) return;

  const logDict = SITE_CONFIG.i18n[lang].serviceLog;
  if (logDict?.listAria) {
    list.setAttribute("aria-label", logDict.listAria);
  }

  list.replaceChildren();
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
}

function renderToolbox(lang) {
  const container = document.getElementById("toolbox-groups");
  if (!container) return;

  container.replaceChildren();
  SITE_CONFIG.toolbox.forEach((group) => {
    const section = document.createElement("div");
    section.className = "toolbox-group";

    const heading = document.createElement("h3");
    heading.className = "toolbox-group-title";
    heading.textContent = group.title[lang];

    const list = document.createElement("ul");
    list.className = "toolbox-tag-list";

    group.items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "toolbox-tag";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = item.name;
      li.appendChild(nameSpan);

      if (item.note && item.note[lang]) {
        const noteSpan = document.createElement("span");
        noteSpan.className = "toolbox-note";
        noteSpan.textContent = `[${item.note[lang]}]`;
        li.appendChild(noteSpan);
      }

      list.appendChild(li);
    });

    section.append(heading, list);
    container.appendChild(section);
  });
}

function renderDirectory(lang) {
  const grid = document.getElementById("directory-grid");
  if (!grid || !Array.isArray(SITE_CONFIG.directoryGroups)) return;

  grid.replaceChildren();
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
   SIGNAL // AUDIO ASCII OSCILLOSCOPE, WEB AUDIO ANALYSER & PREVIEW DECK
   ============================================================================ */

const SCOPE_DEFAULT_COLS = 34;
const SCOPE_MIN_COLS = 16;
const SCOPE_MAX_COLS = 240;
const SCOPE_ROWS = 7;
const BAR_CHARS = [" ", "▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"];
const NOISE_CHARS = [" ", ".", ":", "-", "=", "+", "*", "#", "%"];
const PREVIEW_DEFAULT_DURATION = 30;

let scopeCols = SCOPE_DEFAULT_COLS;
let scopeResizeObserver = null;

const audioEngine = {
  el: null,
  ctx: null,
  analyser: null,
  source: null,
  freqData: null,
  timeData: null,
  loadedTrackId: null,
  fallbackTriedTrackId: null,
  previewUrls: new Map(),
  isPlaying: false,
  lastBands: new Float32Array(SCOPE_DEFAULT_COLS),
  lastWave: new Float32Array(SCOPE_DEFAULT_COLS),
  simBands: new Float32Array(SCOPE_DEFAULT_COLS),
  simPeaks: new Float32Array(SCOPE_DEFAULT_COLS),
  simInitialized: false,
  lastSimPhase: -1,
  lastRms: 0,
  lastDb: -32,
};

function resizeScopeBuffers(nextCols) {
  const prevBands = audioEngine.lastBands;
  const prevWave = audioEngine.lastWave;
  const prevSimBands = audioEngine.simBands;
  const prevSimPeaks = audioEngine.simPeaks;
  const nextBands = new Float32Array(nextCols);
  const nextWave = new Float32Array(nextCols);
  const nextSimBands = new Float32Array(nextCols);
  const nextSimPeaks = new Float32Array(nextCols);

  if (prevBands.length > 0 && nextCols > 0) {
    const scale = prevBands.length / nextCols;
    for (let x = 0; x < nextCols; x += 1) {
      const srcIdx = Math.min(prevBands.length - 1, Math.floor(x * scale));
      nextBands[x] = prevBands[srcIdx];
      nextWave[x] = prevWave[srcIdx];
      nextSimBands[x] = prevSimBands[srcIdx];
      nextSimPeaks[x] = prevSimPeaks[srcIdx];
    }
  }

  audioEngine.lastBands = nextBands;
  audioEngine.lastWave = nextWave;
  audioEngine.simBands = nextSimBands;
  audioEngine.simPeaks = nextSimPeaks;
}

function measureScopeCharWidth(canvas) {
  const parent = canvas.parentElement || document.body;
  if (!parent) return 0;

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

  probe.textContent = "█".repeat(sampleLen);
  const widthBlock = probe.getBoundingClientRect().width / sampleLen;

  parent.removeChild(probe);
  return Math.max(widthAscii, widthBlock);
}

function updateScopeColumns(forceRender = false) {
  const canvas = document.getElementById("audio-visualizer");
  if (!canvas) return;

  const cs = window.getComputedStyle(canvas);
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padRight = parseFloat(cs.paddingRight) || 0;
  const innerWidth = canvas.clientWidth - padLeft - padRight;
  if (innerWidth <= 0) return;

  const charWidth = measureScopeCharWidth(canvas);
  if (!Number.isFinite(charWidth) || charWidth <= 0) return;

  const rawCols = Math.floor((innerWidth - 1) / charWidth);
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

  // Ensure user hasn't switched tracks while lookup was in flight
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
    audioEngine.freqData = new Uint8Array(analyser.frequencyBinCount);
    audioEngine.timeData = new Uint8Array(analyser.fftSize);
  }

  if (audioEngine.ctx.state === "suspended") {
    audioEngine.ctx.resume().catch(() => {});
  }

  return true;
}

function extractAudioBands(freqData, sampleRate, fftSize, outBands) {
  const cols = outBands.length;
  const denom = Math.max(1, cols - 1);
  const binCount = freqData.length;
  const binHz = sampleRate / fftSize;
  const minHz = 42;
  const maxHz = Math.min(15000, sampleRate * 0.45);
  const ratio = maxHz / minHz;

  for (let x = 0; x < cols; x += 1) {
    const fStart = minHz * Math.pow(ratio, x / cols);
    const fEnd = minHz * Math.pow(ratio, (x + 1) / cols);

    const binStart = Math.max(1, Math.min(binCount - 1, Math.floor(fStart / binHz)));
    const binEnd = Math.max(binStart, Math.min(binCount - 1, Math.ceil(fEnd / binHz)));

    let sum = 0;
    let maxVal = 0;
    let count = 0;
    for (let b = binStart; b <= binEnd; b += 1) {
      const v = freqData[b] / 255;
      sum += v;
      if (v > maxVal) maxVal = v;
      count += 1;
    }

    const avg = count > 0 ? sum / count : 0;
    const normX = x / denom;
    // Slight high-shelf tilt so upper harmonics stay articulate across the width
    const tilt = 0.88 + 0.36 * normX;
    const combined = (avg * 0.65 + maxVal * 0.35) * tilt;
    outBands[x] = Math.max(0.03, Math.min(1, combined));
  }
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

  // Locate a rising zero-crossing trigger in the first half for a steady trace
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
  if (audioEngine.lastBands.length !== scopeCols) {
    resizeScopeBuffers(scopeCols);
  }

  const isLive = Boolean(
    audioEngine.isPlaying &&
      audioEngine.analyser &&
      audioEngine.freqData &&
      audioEngine.timeData &&
      audioEngine.ctx
  );

  if (isLive) {
    audioEngine.analyser.getByteFrequencyData(audioEngine.freqData);
    audioEngine.analyser.getByteTimeDomainData(audioEngine.timeData);

    extractAudioBands(
      audioEngine.freqData,
      audioEngine.ctx.sampleRate || 48000,
      audioEngine.analyser.fftSize,
      audioEngine.lastBands
    );

    const rms = extractAudioWaveAndRms(audioEngine.timeData, audioEngine.lastWave);
    audioEngine.lastRms = rms;
    const rawDb = 20 * Math.log10(Math.max(0.001, rms));
    audioEngine.lastDb = Math.max(-60, Math.min(0, rawDb));

    state.audioBlend = Math.min(1, state.audioBlend + 0.18);
  } else if (state.audioBlend > 0) {
    state.audioBlend = Math.max(0, state.audioBlend - 0.08);
    for (let x = 0; x < scopeCols; x += 1) {
      audioEngine.lastBands[x] *= 0.86;
      audioEngine.lastWave[x] *= 0.86;
    }
    audioEngine.lastRms *= 0.86;
  }
}

function computeSpectrumTarget(x, denom, t, isInitialSeed) {
  const normX = x / denom;

  // Independent per-band hash seeds so adjacent bars never phase-couple into horizontal waves
  const hashA = Math.abs(Math.sin(x * 127.1 + 311.7) * 43758.5453) % 1;
  const hashB = Math.abs(Math.sin(x * 269.5 + 183.3) * 43758.5453) % 1;

  // Spectral region envelopes (sub/kick, mid/body, high/air)
  const subRegion = Math.exp(-Math.pow((normX - 0.12) / 0.16, 2));
  const midRegion = Math.exp(-Math.pow((normX - 0.44) / 0.25, 2));
  const highRegion = Math.exp(-Math.pow((normX - 0.80) / 0.22, 2));

  // Kick pulse & snare/hi-hat rhythmic gates (strictly time-domain, no phaseX)
  const kickPulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2), 3);
  const snarePulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 - Math.PI), 4);

  // Per-band independent modulation with uncorrelated frequencies and phases
  const osc1 = 0.5 + 0.5 * Math.sin(t * (1.4 + hashA * 3.1) + hashB * Math.PI * 2);
  const osc2 = 0.5 + 0.5 * Math.cos(t * (2.7 + hashB * 4.2) + hashA * Math.PI * 2);
  const jitter = isInitialSeed
    ? 0.35 + 0.5 * hashA
    : Math.random() < 0.22
      ? 0.55 + 0.45 * Math.random()
      : 0.18 + 0.42 * Math.random();

  const subEnergy = subRegion * (0.34 + 0.58 * kickPulse) * (0.72 + 0.28 * osc1);
  const midEnergy = midRegion * (0.20 + 0.42 * snarePulse + 0.26 * osc1) * (0.55 + 0.45 * jitter);
  const highEnergy = highRegion * (0.12 + 0.46 * osc2) * (0.45 + 0.55 * jitter);
  const floorNoise = 0.04 + 0.09 * osc1 * jitter;

  return Math.max(0.04, Math.min(0.98, subEnergy + midEnergy + highEnergy + floorNoise));
}

function buildSpectrumFrame(t, blend) {
  const cols = scopeCols;
  const denom = Math.max(1, cols - 1);
  if (audioEngine.simBands.length !== cols) {
    resizeScopeBuffers(cols);
  }

  const bands = new Array(cols);
  let peak = 0;

  const isFirstSeed = !audioEngine.simInitialized;
  const shouldStep = isFirstSeed || t !== audioEngine.lastSimPhase;

  if (shouldStep) {
    audioEngine.lastSimPhase = t;
    audioEngine.simInitialized = true;
  }

  for (let x = 0; x < cols; x += 1) {
    if (shouldStep) {
      const target = computeSpectrumTarget(x, denom, t, isFirstSeed);
      if (isFirstSeed) {
        audioEngine.simBands[x] = target;
        audioEngine.simPeaks[x] = target;
      } else {
        const current = audioEngine.simBands[x];
        // Fast attack on rising transients, smooth exponential peak decay on fall
        const nextLevel =
          target > current
            ? current + (target - current) * 0.62
            : Math.max(target, current * 0.85);
        audioEngine.simBands[x] = Math.max(0.04, Math.min(0.98, nextLevel));
        audioEngine.simPeaks[x] = Math.max(
          audioEngine.simBands[x],
          audioEngine.simPeaks[x] * 0.92
        );
      }
    }

    const simLevel = audioEngine.simBands[x];
    const liveLevel = x < audioEngine.lastBands.length ? audioEngine.lastBands[x] : 0;
    const level =
      blend > 0 ? simLevel * (1 - blend) + liveLevel * blend : simLevel;

    bands[x] = level;
    if (level > peak) peak = level;
  }

  const rows = [];
  for (let row = SCOPE_ROWS - 1; row >= 0; row -= 1) {
    let line = "";
    for (let x = 0; x < cols; x += 1) {
      const scaled = bands[x] * SCOPE_ROWS - row;
      if (scaled >= 1) {
        line += "█";
      } else if (scaled <= 0) {
        line += row === 0 ? "▁" : " ";
      } else {
        const idx = Math.max(1, Math.min(8, Math.round(scaled * 8)));
        line += BAR_CHARS[idx];
      }
    }
    rows.push(line);
  }

  return { text: rows.join("\n"), peak };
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
    const simVal = ((carrier + harmonic) / 1.42) * mod; // -1..1
    const liveSample = x < audioEngine.lastWave.length ? audioEngine.lastWave[x] : 0;
    const val =
      blend > 0 ? simVal * (1 - blend) + liveSample * blend : simVal;

    peak = Math.max(peak, Math.abs(val));

    const yFloat = (1 - (val * 0.5 + 0.5)) * (SCOPE_ROWS - 1);
    const y = Math.max(0, Math.min(SCOPE_ROWS - 1, Math.round(yFloat)));

    // Differentiate crest, trough, and slope with clean ASCII symbols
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

  // Modulate noise texture energy by live RMS level when audio is active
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
    const isActive = btn.getAttribute("data-viz-mode") === state.vizMode;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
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

  canvas.textContent = result.text;

  if (peakEl) {
    const simDb = 20 * Math.log10(Math.max(0.08, Math.min(0.988, result.peak)));
    const blendedDb =
      blend > 0 ? simDb * (1 - blend) + audioEngine.lastDb * blend : simDb;
    const clampedDb = Math.max(-60, Math.min(0, blendedDb));
    const db = Math.abs(clampedDb) < 0.05 ? "0.0" : clampedDb.toFixed(1);
    peakEl.textContent = `PEAK: ${db} dBFS`;
  }
}

function tickVisualizer(timestamp) {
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

function initAudioVisualizer() {
  document.querySelectorAll("[data-viz-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextMode = btn.getAttribute("data-viz-mode");
      if (!nextMode) return;
      state.vizMode = nextMode;
      updateAudioControlsUI();
      renderAudioFrame();
    });
  });

  const toggleBtn = document.getElementById("viz-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      state.vizRunning = !state.vizRunning;
      updateAudioControlsUI();
      if (state.vizRunning) {
        startVisualizer();
      } else {
        stopVisualizer();
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopVisualizer();
    } else if (state.vizRunning) {
      startVisualizer();
    }
  });

  const canvas = document.getElementById("audio-visualizer");
  if (canvas) {
    if (typeof window.ResizeObserver === "function") {
      if (scopeResizeObserver) {
        scopeResizeObserver.disconnect();
      }
      scopeResizeObserver = new window.ResizeObserver(() => {
        updateScopeColumns(false);
      });
      scopeResizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", () => updateScopeColumns(false));
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateScopeColumns(false));
  }

  updateAudioControlsUI();
  updateScopeColumns(true);
  if (state.vizRunning) {
    startVisualizer();
  }
}

/* ============================================================================
   AUDIO PREVIEW MINI-DECK (30s Previews via Worker + Web Audio AnalyserNode)
   ============================================================================ */

function getActiveTrack() {
  if (!state.tracks.length) return null;
  const idx = ((state.activeTrackIdx % state.tracks.length) + state.tracks.length) % state.tracks.length;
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

  if (timeEl) {
    timeEl.textContent = formatted;
  }
  if (fillEl) {
    fillEl.style.width = `${pct.toFixed(2)}%`;
  }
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

function initAudioDeck() {
  const prevBtn = document.getElementById("deck-prev-btn");
  const playBtn = document.getElementById("deck-play-btn");
  const nextBtn = document.getElementById("deck-next-btn");
  const progressBar = document.getElementById("deck-progress-bar");

  if (prevBtn) {
    prevBtn.addEventListener("click", () => stepTrack(-1));
  }
  if (playBtn) {
    playBtn.addEventListener("click", () => toggleDeckPlayback());
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => stepTrack(1));
  }

  if (progressBar) {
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
  }

  updateDeckUI();
  updateDeckProgress();
  hydrateTrackMetadata();
}

/* ============================================================================
   INTERACTIVE CONSOLE
   ============================================================================ */

function appendTerminalLine(text, variant = "") {
  const output = document.getElementById("terminal-output");
  if (!output) return;

  const line = document.createElement("div");
  line.className = variant ? `term-line term-line-${variant}` : "term-line";
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function appendCommandEcho(cmdText) {
  const output = document.getElementById("terminal-output");
  if (!output) return;

  const line = document.createElement("div");
  line.className = "term-line term-line-cmd";

  const promptSpan = document.createElement("span");
  promptSpan.className = "term-prompt-echo";
  promptSpan.textContent = SITE_CONFIG.i18n[state.lang].console.prompt;

  const cmdSpan = document.createElement("span");
  cmdSpan.textContent = cmdText;

  line.append(promptSpan, cmdSpan);
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function printBootBanner() {
  const output = document.getElementById("terminal-output");
  if (!output) return;

  output.replaceChildren();
  const bootLines = SITE_CONFIG.i18n[state.lang].console.bootLines;
  bootLines.forEach((line, idx) => {
    appendTerminalLine(line, idx === 0 ? "accent" : "system");
  });
}

function executeCommand(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return;

  const cmd = trimmed.toLowerCase();
  const consoleDict = SITE_CONFIG.i18n[state.lang].console;

  if (state.cmdHistory[state.cmdHistory.length - 1] !== trimmed) {
    state.cmdHistory.push(trimmed);
  }
  state.cmdHistoryIdx = state.cmdHistory.length;

  if (cmd === "clear") {
    printBootBanner();
    return;
  }

  appendCommandEcho(trimmed);

  const resolvedCmd = COMMAND_ALIASES[cmd] || cmd;
  const responseLines = consoleDict.commands[resolvedCmd];
  if (responseLines) {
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
  } else {
    appendTerminalLine(`${consoleDict.unknownPrefix} ${trimmed}`, "error");
    appendTerminalLine(consoleDict.unknownHint, "system");
  }
}

function renderQuickCommands() {
  const container = document.getElementById("quick-commands");
  if (!container) return;

  container.replaceChildren();
  QUICK_COMMAND_ORDER.forEach((cmd) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quick-cmd-btn";
    btn.textContent = cmd;
    btn.addEventListener("click", () => {
      executeCommand(cmd);
    });
    container.appendChild(btn);
  });
}

function initConsole() {
  const form = document.getElementById("terminal-form");
  const input = document.getElementById("terminal-input");

  printBootBanner();
  renderQuickCommands();

  if (form && input) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = input.value;
      input.value = "";
      executeCommand(value);
    });

    input.addEventListener("keydown", (event) => {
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
    });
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
  renderAbout(lang);
  renderProjects(lang);
  renderServiceLog(lang);
  renderToolbox(lang);
  renderDirectory(lang);
  renderNowPlaying();
  updateAudioControlsUI();
  updateDeckUI();
}

function logDevToolsGreeting() {
  if (typeof console === "undefined" || typeof console.info !== "function") return;
  console.info(
    "%cMYTHIC SIGNAL 02 // im.ronet.site%c\nZero frameworks. Tuned for low latency and clear signal.\nInspecting under the hood? Hidden shell commands await (hint: 'cat', 'blacklist', 'motherlode').",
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
    // Keep terminal tidy and localized on language switch if only boot lines exist
    const output = document.getElementById("terminal-output");
    if (output && output.children.length <= 2) {
      printBootBanner();
    }
  });
}

function init() {
  logDevToolsGreeting();
  renderFooterLinks();
  renderMusicLinks();
  applyLanguage(state.lang);
  initLanguageToggle();
  initBogotaClock();
  initNowPlaying();
  initHeroAscii();
  initAudioVisualizer();
  initAudioDeck();
  initConsole();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
