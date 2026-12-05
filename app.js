/**
 * ============================================================================
 * IM.RONET.SITE // INTERACTIVE TELEMETRY & UI ENGINE
 * Pure ES6+ Vanilla JS -- Zero external dependencies
 * ============================================================================
 */

import { SITE_CONFIG } from "./data.js";

const REDUCED_MOTION_QUERY = window.matchMedia("(prefers-reduced-motion: reduce)");

const QUICK_COMMAND_ORDER = [
  "help",
  "whoami",
  "beast",
  "projects",
  "music",
  "stack",
  "links",
  "clear",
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

function renderAbout(lang) {
  const aboutDict = SITE_CONFIG.i18n[lang].about;
  const body = document.getElementById("about-body");
  const offscreen = document.getElementById("offscreen-list");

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
    const card = document.createElement("a");
    card.href = project.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    let layoutClass = "is-half";
    if (project.featured) {
      layoutClass = "is-featured";
    } else if (idx === 1) {
      layoutClass = "is-sidekick";
    }
    card.className = `project-card ${layoutClass}`;

    // Top row: index + flagship badge + arrow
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
      badge.className = "flagship-badge";
      badge.textContent = project.badge[lang];
      metaLeft.appendChild(badge);
    }

    top.append(metaLeft, createArrowSvg("icon-svg project-arrow"));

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

    const cta = document.createElement("span");
    cta.className = "project-cta";
    cta.textContent = projectsDict.viewRepo;

    footer.append(stackList, cta);
    card.appendChild(footer);

    grid.appendChild(card);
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

function renderFooterLinks() {
  const gh = document.getElementById("footer-github");
  const li = document.getElementById("footer-linkedin");
  const cb = document.getElementById("footer-cerberoni");

  if (gh) gh.href = SITE_CONFIG.links.github;
  if (li) li.href = SITE_CONFIG.links.linkedin;
  if (cb) cb.href = SITE_CONFIG.links.cerberoni;
}

/* ============================================================================
   SIGNAL // AUDIO ASCII OSCILLOSCOPE & SPECTRUM VISUALIZER
   ============================================================================ */

const SCOPE_COLS = 34;
const SCOPE_ROWS = 7;
const BAR_CHARS = [" ", "▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"];
const NOISE_CHARS = [" ", ".", ":", "-", "=", "+", "*", "#", "%"];

function buildSpectrumFrame(t) {
  const bands = new Array(SCOPE_COLS);
  let peak = 0;

  // Gentle 132 BPM UKG/EDM pulse envelope
  const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2), 3);

  for (let x = 0; x < SCOPE_COLS; x += 1) {
    const normX = x / (SCOPE_COLS - 1);
    const subWeight = Math.exp(-Math.pow((normX - 0.14) / 0.18, 2)) * (0.48 + 0.48 * beat);
    const midWeight =
      Math.exp(-Math.pow((normX - 0.5) / 0.26, 2)) *
      (0.32 + 0.36 * Math.sin(t * 1.7 + x * 0.45));
    const highWeight =
      Math.exp(-Math.pow((normX - 0.84) / 0.22, 2)) *
      (0.18 + 0.25 * Math.cos(t * 3.1 - x * 0.7));
    const ripple = 0.08 * Math.sin(t * 4.3 + x * 1.15);

    const level = Math.max(0.05, Math.min(1, subWeight + midWeight + highWeight + ripple));
    bands[x] = level;
    if (level > peak) peak = level;
  }

  const rows = [];
  for (let row = SCOPE_ROWS - 1; row >= 0; row -= 1) {
    let line = "";
    for (let x = 0; x < SCOPE_COLS; x += 1) {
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

function buildWaveFrame(t) {
  const midRow = Math.floor(SCOPE_ROWS / 2);
  const grid = Array.from({ length: SCOPE_ROWS }, (_, r) =>
    Array.from({ length: SCOPE_COLS }, () => (r === midRow ? "·" : " "))
  );
  let peak = 0;

  for (let x = 0; x < SCOPE_COLS; x += 1) {
    const nx = x / SCOPE_COLS;
    const carrier = Math.sin(nx * Math.PI * 4 + t * 2.4);
    const harmonic = 0.42 * Math.sin(nx * Math.PI * 9 - t * 3.7);
    const mod = 0.72 + 0.28 * Math.sin(t * 1.1);
    const val = ((carrier + harmonic) / 1.42) * mod; // -1..1
    peak = Math.max(peak, Math.abs(val));

    const yFloat = (1 - (val * 0.5 + 0.5)) * (SCOPE_ROWS - 1);
    const y = Math.max(0, Math.min(SCOPE_ROWS - 1, Math.round(yFloat)));

    // Differentiate crest, trough, and slope with clean ASCII symbols
    const prevVal =
      (Math.sin(((x - 1) / SCOPE_COLS) * Math.PI * 4 + t * 2.4) +
        0.42 * Math.sin(((x - 1) / SCOPE_COLS) * Math.PI * 9 - t * 3.7)) /
      1.42;
    const slope = val - prevVal;

    let glyph = "═";
    if (slope > 0.16) glyph = "╱";
    else if (slope < -0.16) glyph = "╲";
    else if (Math.abs(val) > 0.72) glyph = "█";

    grid[y][x] = glyph;
  }

  return { text: grid.map((r) => r.join("")).join("\n"), peak };
}

function buildNoiseFrame(t) {
  const rows = [];
  let peak = 0;

  for (let y = 0; y < SCOPE_ROWS; y += 1) {
    let line = "";
    for (let x = 0; x < SCOPE_COLS; x += 1) {
      const wave =
        0.5 +
        0.5 *
          Math.sin(
            x * 0.37 +
              y * 0.91 +
              t * 2.1 +
              Math.cos(x * 0.19 - t * 1.4) * 2.2
          );
      const grain = Math.abs(Math.sin((x * 12.9898 + y * 78.233 + Math.floor(t * 10) * 0.5) * 43758.5453)) % 1;
      const density = wave * 0.65 + grain * 0.35;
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
  const canvas = document.getElementById("audio-visualizer");

  if (statusBadge) {
    statusBadge.textContent = state.vizRunning ? dict.statusLive : dict.statusHold;
    statusBadge.classList.toggle("is-paused", !state.vizRunning);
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

  let result;
  if (state.vizMode === "wave") {
    result = buildWaveFrame(state.vizPhase);
  } else if (state.vizMode === "noise") {
    result = buildNoiseFrame(state.vizPhase);
  } else {
    result = buildSpectrumFrame(state.vizPhase);
  }

  canvas.textContent = result.text;

  if (peakEl) {
    const rawDb = 20 * Math.log10(Math.max(0.08, Math.min(0.988, result.peak)));
    const db = Math.abs(rawDb) < 0.05 ? "0.0" : rawDb.toFixed(1);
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

  updateAudioControlsUI();
  renderAudioFrame();
  if (state.vizRunning) {
    startVisualizer();
  }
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

  const responseLines = consoleDict.commands[cmd];
  if (responseLines) {
    responseLines.forEach((line) => {
      const isLoreLine = line.includes("The Ryzen develops.");
      appendTerminalLine(line, isLoreLine ? "accent" : "");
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
  renderAbout(lang);
  renderProjects(lang);
  renderToolbox(lang);
  updateAudioControlsUI();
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
  renderFooterLinks();
  renderMusicLinks();
  applyLanguage(state.lang);
  initLanguageToggle();
  initBogotaClock();
  initHeroAscii();
  initAudioVisualizer();
  initConsole();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
