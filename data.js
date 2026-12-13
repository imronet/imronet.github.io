/**
 * ============================================================================
 * IM.RONET.SITE // CENTRALIZED CONTENT & CONFIGURATION
 * ============================================================================
 * Edit links, copy (EN / ES), projects, toolbox items, and terminal responses
 * right here. No build step required -- save and reload.
 * ============================================================================
 */

export const SITE_CONFIG = {
  domain: "im.ronet.site",
  defaultLang: "en",
  timezone: "America/Bogota",
  year: "2026",

  // --------------------------------------------------------------------------
  // LIVE TELEMETRY WORKER (Cloudflare Worker base URL, no trailing slash)
  // Leave empty ("") before deployment -- UI degrades cleanly with 0 errors.
  // --------------------------------------------------------------------------
  telemetry: {
    workerBaseUrl: "https://signal.ronet.site", // e.g. "https://im-ronet-telemetry.<subdomain>.workers.dev"
    nowPlayingPollMs: 10000,
  },

  // --------------------------------------------------------------------------
  // EXTERNAL LINKS (Quick-edit your URLs here)
  // --------------------------------------------------------------------------
  links: {
    github: "https://github.com/imronet",
    linkedin: "https://www.linkedin.com/in/ronet/",
    spotify: "https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
    appleMusic: "https://music.apple.com/co/artist/ronet/1081257529",
    soundcloud: "https://soundcloud.com/imronet",
    instagram: "https://www.instagram.com/im.ronet",
    youtube: "https://www.youtube.com/@soyronet",
    twitch: "https://www.twitch.tv/soyronet",
    kick: "https://kick.com/ronet",
    cerberoni: "https://github.com/imronet/cerberoni-oss",
    wthail: "https://github.com/imronet/wtHAIL",
    transmi: "https://github.com/imronet/transmitracker",
    transmiLive: "https://transmi.ronet.site",
    cards: "https://github.com/imronet/cards",
    cardsLive: "https://cards.ronet.site",
    libraryOrganizer: "https://github.com/imronet/library-organizer",
    emergencyHub: "https://github.com/imronet/emergency-hub-vzla",
  },

  // --------------------------------------------------------------------------
  // MUSIC ARTIST LINKS ("Ronet")
  // --------------------------------------------------------------------------
  musicLinks: [
    {
      id: "spotify",
      label: "Spotify",
      code: "SPT",
      url: "https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
    },
    {
      id: "apple-music",
      label: "Apple Music",
      code: "APL",
      url: "https://music.apple.com/co/artist/ronet/1081257529",
    },
    {
      id: "soundcloud",
      label: "SoundCloud",
      code: "SCD",
      url: "https://soundcloud.com/imronet",
    },
    {
      id: "youtube",
      label: "YouTube",
      code: "YTB",
      url: "https://www.youtube.com/@soyronet",
    },
  ],

  // --------------------------------------------------------------------------
  // SIGNAL // DIRECTORY (9 Verified Official Channels)
  // --------------------------------------------------------------------------
  directoryGroups: [
    {
      id: "code-work",
      title: {
        en: "CODE & WORK",
        es: "CODIGO Y TRABAJO",
      },
      items: [
        {
          id: "github",
          name: "GitHub",
          handle: "imronet",
          url: "https://github.com/imronet",
        },
        {
          id: "linkedin",
          name: "LinkedIn",
          handle: "/in/ronet",
          url: "https://www.linkedin.com/in/ronet/",
        },
      ],
    },
    {
      id: "audio",
      title: {
        en: "AUDIO",
        es: "AUDIO",
      },
      items: [
        {
          id: "spotify",
          name: "Spotify",
          handle: "Ronet",
          url: "https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
        },
        {
          id: "apple-music",
          name: "Apple Music",
          handle: "Ronet",
          url: "https://music.apple.com/co/artist/ronet/1081257529",
        },
        {
          id: "soundcloud",
          name: "SoundCloud",
          handle: "imronet",
          url: "https://soundcloud.com/imronet",
        },
      ],
    },
    {
      id: "social-live",
      title: {
        en: "SOCIAL & LIVE",
        es: "SOCIAL Y EN VIVO",
      },
      items: [
        {
          id: "instagram",
          name: "Instagram",
          handle: "@im.ronet",
          url: "https://www.instagram.com/im.ronet",
        },
        {
          id: "youtube",
          name: "YouTube",
          handle: "@soyronet",
          url: "https://www.youtube.com/@soyronet",
        },
        {
          id: "twitch",
          name: "Twitch",
          handle: "soyronet",
          url: "https://www.twitch.tv/soyronet",
        },
        {
          id: "kick",
          name: "Kick",
          handle: "ronet",
          url: "https://kick.com/ronet",
        },
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // SIGNAL // AUDIO PREVIEW DECK (30s previews via Worker /preview/:trackId)
  // Paste real Apple Music / iTunes numeric track IDs into `id` below
  // (e.g. "1742891032"). Fallback titles/artists render immediately at 0ms.
  // --------------------------------------------------------------------------
  audio: {
    tracks: [
      { id: "6767922178", title: "raptor freq.", artist: "Ronet", label: "ORIGINAL" },
      { id: "1891700321", title: "my eyes", artist: "Ronet", label: "ORIGINAL" },
      { id: "1891697805", title: "odyssey", artist: "Ronet", label: "ORIGINAL" },
      { id: "1892314763", title: "POKER", artist: "Ronet & Low Key", label: "ORIGINAL" },
      { id: "6776024777", title: "Soma", artist: "Skrillex & Nitepunk", label: "BLUEPRINT" },
      { id: "1853163224", title: "while you were sleeping", artist: "Skrillex, Virtual Riot & Nakeesha", label: "BLUEPRINT" },
      { id: "1786147459", title: "Chup!", artist: "DJ Babatr", label: "RAPTOR HOUSE" },
      { id: "1170303411", title: "Bunnydance", artist: "Oliver Heldens", label: "CLUB" },
      { id: "1444164083", title: "El Teléfono", artist: "Héctor El Father & Wisin & Yandel", label: "CLASSIC" },
      { id: "1477127775", title: "Al Natural", artist: "Tego Calderón", label: "CLASSIC" },
    ],
  },

  // --------------------------------------------------------------------------
  // ASCII WORDMARKS (Desktop wide + Mobile compact so 360px never overflows)
  // --------------------------------------------------------------------------
  ascii: {
    desktop: [
      "██████╗  ██████╗ ███╗   ██╗███████╗████████╗",
      "██╔══██╗██╔═══██╗████╗  ██║██╔════╝╚══██╔══╝",
      "██████╔╝██║   ██║██╔██╗ ██║█████╗     ██║   ",
      "██╔══██╗██║   ██║██║╚██╗██║██╔══╝     ██║   ",
      "██║  ██║╚██████╔╝██║ ╚████║███████╗   ██║   ",
      "╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚══════╝   ╚═╝   ",
    ].join("\n"),
    mobile: [
      "┌─┐ ┌─┐ ┌┐┌ ┌─┐ ┌┬┐",
      "├┬┘ │ │ │││ ├┤   │ ",
      "┴└─ └─┘ ┘└┘ └─┘  ┴ ",
    ].join("\n"),
  },

  // --------------------------------------------------------------------------
  // TOOLBOX CATEGORIES & ITEMS
  // --------------------------------------------------------------------------
  toolbox: [
    {
      id: "languages",
      title: {
        en: "Languages & Data",
        es: "Lenguajes y Datos",
      },
      items: [
        { name: "TypeScript" },
        { name: "Python" },
        { name: "PostgreSQL 17" },
        { name: "Bash" },
      ],
    },
    {
      id: "web-homelab",
      title: {
        en: "Web, Edge & Homelab",
        es: "Web, Edge y Homelab",
      },
      items: [
        { name: "Next.js 16" },
        { name: "React 19" },
        { name: "Node.js" },
        { name: "Supabase" },
        { name: "Cloudflare Workers" },
        { name: "Docker" },
        { name: "Ubuntu Server" },
        { name: "Tailscale" },
      ],
    },
    {
      id: "qa-audio",
      title: {
        en: "QA, Tools & Audio",
        es: "QA, Herramientas y Audio",
      },
      items: [
        { name: "ISTQB Risk-Based Testing" },
        { name: "PGlite" },
        { name: "Blender Scripting" },
        { name: "Git" },
        { name: "Ableton Live" },
        { name: "Debian WSL" },
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // PROJECTS ("Stuff I've Been Building")
  // --------------------------------------------------------------------------
  projects: [
    {
      id: "cerberoni-oss",
      name: "cerberoni-oss",
      index: "01",
      featured: true,
      badge: { en: "FLAGSHIP", es: "INSIGNIA" },
      url: "https://github.com/imronet/cerberoni-oss",
      repoLabel: "imronet/cerberoni-oss",
      summary: {
        en: "Self-hosted homelab OS and append-only double-entry personal finance engine. Engineered around strict data integrity: Postgres 17 RLS with TOTP AAL2 step-up, 11 client-side bank parsers, Cloudflare Workers edge sync, a bounded AI runtime, and 306 automated tests.",
        es: "Sistema operativo homelab self-hosted y motor de finanzas personales de partida doble solo-escritura (append-only). Construido con foco en integridad: Postgres 17 RLS + TOTP AAL2, 11 parsers bancarios en cliente, Cloudflare Workers, runtime de IA acotado y 306 pruebas automatizadas.",
      },
      highlights: {
        en: [
          "Postgres 17 RLS + TOTP AAL2",
          "11 client-side bank parsers",
          "306 automated tests",
        ],
        es: [
          "Postgres 17 RLS + TOTP AAL2",
          "11 parsers bancarios en cliente",
          "306 pruebas automatizadas",
        ],
      },
      stack: [
        "Next.js 16",
        "Postgres 17",
        "Cloudflare Workers",
        "Bounded AI",
        "RLS + TOTP",
      ],
    },
    {
      id: "transmitracker",
      name: "TransMiTracker",
      index: "02",
      featured: false,
      badge: { en: "LIVE", es: "EN VIVO" },
      liveUrl: "https://transmi.ronet.site",
      url: "https://github.com/imronet/transmitracker",
      repoLabel: "transmi.ronet.site // imronet/transmitracker",
      summary: {
        en: "3-plane Bogota public transit planner & alert engine (TransMilenio + SITP) with backward scheduling, EWMA/MAD travel-time calibration, Law 2578/2026 holidays, GTFS-RT auditing, and a Telegram bot running on a 7.5W Pentium homeserver.",
        es: "Planeador y motor de alertas en 3 planos para el transporte publico de Bogota (TransMilenio + SITP) con calculo regresivo, calibracion EWMA/MAD, festivos Ley 2578/2026, auditor GTFS-RT y bot de Telegram corriendo en un homeserver Pentium de 7.5W.",
      },
      stack: [
        "Next.js",
        "TypeScript",
        "Postgres 17",
        "Docker",
        "GTFS-RT",
        "Telegram",
      ],
    },
    {
      id: "cards",
      name: "C.A.R.D.S.",
      index: "03",
      featured: false,
      badge: { en: "DESIGN SYSTEM", es: "SISTEMA UI" },
      liveUrl: "https://cards.ronet.site",
      url: "https://github.com/imronet/cards",
      repoLabel: "cards.ronet.site // imronet/cards",
      summary: {
        en: "Composable card-based UI design system (Mythic Signal 02 & warm editorial light theme) built with CSS cascade layers, JSON Schema validation, and zero-dependency Vanilla ESM primitives powering this site and my homelab tools.",
        es: "Sistema de diseno UI modular basado en tarjetas (Mythic Signal 02 y tema claro editorial) construido con CSS cascade layers, validacion JSON Schema y primitivas Vanilla ESM sin dependencias que impulsan este sitio y mis herramientas homelab.",
      },
      stack: ["CSS Layers", "TypeScript", "Vanilla ESM", "JSON Schema", "Zero-Deps"],
    },
    {
      id: "wthail",
      name: "wtHAIL",
      index: "04",
      featured: false,
      badge: { en: "BOT", es: "BOT" },
      url: "https://github.com/imronet/wtHAIL",
      repoLabel: "imronet/wtHAIL",
      summary: {
        en: "Multi-user Discord bot (What The Hell Am I Listening To?) that reads Spotify via Discord Presence and drops AI-filtered artist controversies or stance checks in real time.",
        es: "Bot comunitario de Discord (What The Hell Am I Listening To?) que lee Spotify via Discord Presence y publica polemicas o posturas publicas de artistas filtradas con IA en tiempo real.",
      },
      stack: ["TypeScript", "Node.js", "discord.js", "Gemini API", "Docker"],
    },
    {
      id: "library-organizer",
      name: "library-organizer",
      index: "05",
      featured: false,
      url: "https://github.com/imronet/library-organizer",
      repoLabel: "imronet/library-organizer",
      summary: {
        en: "Deterministic CLI utility to keep massive local lossless music libraries cleanly sorted by year, artist, and release type.",
        es: "Utilidad CLI determinista para mantener bibliotecas masivas de musica local ordenadas con precision por ano, artista y tipo de lanzamiento.",
      },
      stack: ["Python", "CLI", "Deterministic"],
    },
    {
      id: "emergency-hub-vzla",
      name: "emergency-hub-vzla",
      index: "06",
      featured: false,
      url: "https://github.com/imronet/emergency-hub-vzla",
      repoLabel: "imronet/emergency-hub-vzla",
      summary: {
        en: "Lightweight, zero-bloat static hub centralizing verified emergency contacts and active aid campaigns for fast access on low-bandwidth connections.",
        es: "Centro estatico ligero y sin peso muerto que centraliza contactos de emergencia verificados y campanas de ayuda para acceso rapido en conexiones lentas.",
      },
      stack: ["HTML", "CSS", "Static"],
    },
  ],

  // --------------------------------------------------------------------------
  // SERVICE // LOG (Curated Operational Timeline, 2017 -- NOW)
  // --------------------------------------------------------------------------
  serviceLog: [
    {
      id: "ea",
      period: "2025 — NOW",
      current: true,
      company: "Electronic Arts (EA)",
      role: "QA Tester II",
      summary: {
        en: "Functional, exploratory, and regression QA pipelines for The Sims 4 across multi-platform environments, paired with Python automation scripts and AI-assisted asset validation.",
        es: "Pipelines de QA funcional, exploratorio y regresión para The Sims 4 en entornos multiplataforma, combinados con scripts de automatización en Python y validación de assets asistida por IA.",
      },
    },
    {
      id: "sutherland",
      period: "2022 — 2025",
      current: false,
      company: "Sutherland",
      role: "Virtual QA & Fraud Ops",
      summary: {
        en: "Financial fraud prevention and identity verification for US-based operations, KPI auditing frameworks, and automated internal escalation workflows.",
        es: "Prevención de fraude financiero y verificación de identidad para operaciones en EE. UU., auditoría de KPIs y automatización de flujos internos de escalamiento.",
      },
    },
    {
      id: "teleperformance",
      period: "2020 — 2022",
      current: false,
      company: "Teleperformance",
      role: "Content Developer & Trainer",
      summary: {
        en: "Instructional design, Trust & Safety compliance frameworks, and operational support for global trainers on a short-form video platform.",
        es: "Diseño instruccional, frameworks de cumplimiento (Trust & Safety) y soporte operativo a trainers globales en una plataforma de video corto.",
      },
    },
    {
      id: "cicomarg",
      period: "2019 — 2020",
      current: false,
      company: "CICOMARG S.A.S.",
      role: "Network Engineer",
      summary: {
        en: "Corporate network administration (Windows Server), VoIP telephony (Elastix), Google Cloud workspace ops, and hardware maintenance.",
        es: "Administración de red corporativa (Windows Server), telefonía VoIP (Elastix), gestión de Google Cloud y mantenimiento de hardware.",
      },
    },
    {
      id: "vit-fm",
      period: "2017 — 2018",
      current: false,
      company: "VIT & FM Broadcast (VE)",
      role: "Web Dev & Radio Producer",
      summary: {
        en: 'Internal web tooling across Windows/Linux networks at VIT, live master console ops (91.7 FM), and production/hosting of the daily radio show "Ro.NET" on 100.9 FM.',
        es: 'Desarrollo web interno en redes Windows/Linux (VIT), operación de consola máster en vivo (91.7 FM) y producción/conducción del programa diario "Ro.NET" en 100.9 FM.',
      },
    },
  ],

  // --------------------------------------------------------------------------
  // TRANSLATED INTERFACE COPY (EN / ES)
  // --------------------------------------------------------------------------
  i18n: {
    en: {
      meta: {
        title: "Ronet // QA, Homelab Systems & Audio",
        description:
          "Personal portfolio of Ronet (im.ronet.site) -- QA Tester II at Electronic Arts, self-hosted homelab builder, and independent electronic music producer.",
      },
      skipLink: "Skip to main content",
      topbar: {
        signal: "SIGNAL // LIVE",
        clockLabel: "Bogota local time",
        langToggleAria: "Switch language to Spanish",
        nowPlayingAria: "Now playing on Spotify:",
        themeDark: "DARK",
        themeLight: "LIGHT",
        themeToLightAria: "Switch to light mode",
        themeToDarkAria: "Switch to dark mode",
        easterThemePrefix: "THEME:",
        easterThemeResetAria: "Reset active theme and restore Mythic Signal 02",
      },
      hero: {
        kicker: "UNIT 02 // PERSONAL TELEMETRY & FIELD NOTES",
        ariaWordmark: "RONET",
        meta: [
          { key: "LOC", value: "VE -> BOG" },
          { key: "ROLE", value: "QA & SYSTEMS" },
          { key: "INFRA", value: "HOMELAB OPS" },
          { key: "SIGNAL", value: "AUDIO // 24B" },
        ],
        philosophyLabel: "PHILOSOPHY ::",
        philosophyText: "Intelligence where needed. Code everywhere else.",
      },
      ticker: {
        badge: "SIGNAL // FEED",
        ariaLabel: "Personal telemetry feed",
        items: [
          "VE ORIGIN // BOGOTA SIGNAL",
          "STILL CHASING RAZOR ON BLACKLIST #1",
          "SAN FRANCISCO TO NEW YORK IN ONE RUN",
          "REZONING INDUSTRIAL TO HIGH-DENSITY",
          "MOTHERLODE NOT FOUND IN PRODUCTION",
          "SKRILLEX IS THE BLUEPRINT",
          'FM 100.9 "Ro.NET" (2017)',
          "CAT-APPROVED WORKSTATION",
          "7.5W PENTIUM RUNNING HALF MY DIGITAL LIFE",
        ],
      },
      about: {
        index: "01",
        kicker: "OPERATOR // PROFILE",
        title: "About",
        statusTag: "QA TESTER II @ ELECTRONIC ARTS",
        dossierLabel: "SUBJECT // FILE",
        dossierCode: "ID: RNT-28",
        dossierLang: "LANG :: ES // EN C1-C2",
        dossier: [
          { key: "AGE", value: "28" },
          { key: "PRON", value: "he/him" },
          {
            key: "ORIGIN",
            value: "VE -> BOG",
            tooltip: "Born in Venezuela, based in Bogota",
          },
          { key: "TYPE", value: "ENTP-T" },
          { key: "FUEL", value: "Skrillex / Lossless" },
          { key: "ALLIANCE", value: "Cat person" },
        ],
        paragraphs: [
          "Hey, I am Ronet. Born in Venezuela and based in Bogota, I work by day as a QA Tester II at Electronic Arts, hunting edge cases and breaking complex systems on purpose before players ever see them. After hours, I run a self-hosted homelab convincing a humble 7.5W Intel Pentium laptop to carry half of my digital life.",
          "I build deterministic software for fun -- sharp, modular tools where predictable code does the heavy lifting and AI only steps in where it earns its keep. Outside the terminal, I produce independent electronic music (UKG, Raptor House, EDM) with Skrillex as the blueprint, hoard lossless audio, side with cats, and still revisit Need for Speed: Most Wanted, The Run, SimCity, and The Sims 3.",
        ],
        offscreenLabel: "OFF-SCREEN SIGNALS",
        offscreenItems: [
          "Lossless Audio",
          "Skrillex Discography",
          "NFS: Most Wanted & The Run",
          "SimCity & The Sims 3",
          "Cat Person",
        ],
      },
      audio: {
        index: "02",
        kicker: "SIGNAL // AUDIO",
        title: "Oscilloscope & Releases",
        producerTag: "PRODUCER // UKG · RAPTOR HOUSE · EDM",
        artistLabel: "RELEASED AS",
        artistName: "Ronet",
        controlsAria: "Audio visualizer controls",
        modes: {
          wave: "WAVE",
          spectrum: "SPECTRUM",
          noise: "NOISE",
        },
        stateRunning: "PAUSE",
        statePaused: "RESUME",
        statusLive: "LIVE // 48kHz",
        statusAudio: "AUDIO // LIVE",
        statusHold: "HOLD // PAUSED",
        sourceSim: "SRC: SIM",
        sourceAudio: "SRC: AUDIO",
        listenLabel: "LISTEN ON",
        visualizerCaption: "Real-time generative ASCII telemetry -- click modes to inspect waveform.",
        deck: {
          kicker: "PREVIEW DECK // 30S",
          regionAria: "Audio preview deck",
          controlsAria: "Playback controls",
          prevAria: "Previous track",
          playAria: "Play track preview",
          pauseAria: "Pause track preview",
          nextAria: "Next track",
          seekAria: "Seek preview position",
          trackListAria: "Select preview track",
          stateReady: "READY",
          stateLoading: "BUFFERING...",
          statePlaying: "PLAYING",
          statePaused: "PAUSED",
          stateUnconfigured: "OFFLINE // SET WORKER URL",
          stateNoTrackId: "NO TRACK ID SET",
          stateError: "PREVIEW UNAVAILABLE",
        },
      },
      projects: {
        index: "03",
        kicker: "BUILDS // REPOSITORIES",
        title: "Stuff I've Been Building",
        subtitle: "Deterministic tools, homelab infrastructure, and civic side-projects.",
        viewRepo: "Inspect source",
        viewLive: "Open live",
      },
      serviceLog: {
        index: "04",
        kicker: "SERVICE // LOG",
        title: "Service Log",
        subtitle: "Curated operational timeline across QA, fraud ops, training, networking, and broadcast.",
        rangeBadge: "2017 — NOW",
        listAria: "Curated career service log",
        currentAria: "Active role",
      },
      console: {
        index: "05",
        kicker: "CONSOLE // INTERACTIVE",
        title: "Interactive Console",
        prompt: "guest@im.ronet.site:~$",
        placeholder: "Type a command (try 'help' or 'beast')...",
        inputAria: "Interactive terminal command input",
        runButton: "RUN",
        quickLabel: "QUICK COMMANDS",
        bootLines: [
          "RONET-OS TELEMETRY SHELL v2.04 -- MYTHIC SIGNAL 02",
          "Type 'help' for available commands, or tap a shortcut below.",
        ],
        unknownPrefix: "Command not found:",
        unknownHint: "Type 'help' to see available commands.",
        commands: {
          help: [
            "AVAILABLE COMMANDS:",
            "  whoami    -- Operator dossier & current coordinates",
            "  beast     -- Inspect the 7.5W homelab server lore",
            "  projects  -- List featured repositories",
            "  log       -- Curated service log (2017 -- NOW)",
            "  music     -- Electronic music project, Skrillex blueprint & streams",
            "  stack     -- Core languages, infra & QA tools",
            "  links     -- Official directory (9 verified URLs)",
            "  clear     -- Reset terminal buffer",
            "  [HINT]    -- Hidden signals exist in this shell. Explore off-script.",
          ],
          whoami: [
            "OPERATOR :: Ronet (28, he/him, ENTP-T)",
            "ROLE     :: QA Tester II @ Electronic Arts",
            "ORIGIN   :: VE -> BOG (Born in Venezuela, based in Bogota // UTC-05)",
            "CRAFT    :: Deterministic software, homelab ops, UKG / Raptor House / EDM",
            "AUDIO    :: Lossless collector & lifelong Skrillex fan",
            "OFF-AIR  :: Cat person // NFS: Most Wanted, The Run, SimCity, The Sims 3",
          ],
          beast: [
            "HOST     :: Pentium-Node-01 [LIVE]",
            "CPU      :: Intel Pentium N3530 @ 2.16GHz (4C/4T, 7.5W TDP)",
            "OS       :: Ubuntu Server + Docker + Tailscale Mesh",
            "WORKLOAD :: cerberoni-oss, TransMiTracker, Postgres 17, reverse proxies, daily automation",
            "------------------------------------------------------------",
            'LORE     :: "The Ryzen develops. The Pentium governs."',
          ],
          projects: [
            "FEATURED BUILDS:",
            "  [FLAGSHIP] cerberoni-oss      -> github.com/imronet/cerberoni-oss",
            "             Homelab OS & double-entry finance engine (306 tests)",
            "  [LIVE]     TransMiTracker     -> transmi.ronet.site | github.com/imronet/transmitracker",
            "             3-plane Bogota transit planner & Telegram alert engine (Next.js/TS/Postgres/Docker)",
            "  [SYSTEM]   C.A.R.D.S.         -> cards.ronet.site | github.com/imronet/cards",
            "             Composable card UI design system (CSS Layers, JSON Schema, Vanilla ESM)",
            "  [BOT]      wtHAIL             -> github.com/imronet/wtHAIL",
            "             Discord bot: Spotify Presence + AI-filtered artist checks",
            "  [CLI]      library-organizer  -> github.com/imronet/library-organizer",
            "             Deterministic music library sorter (Python)",
            "  [STATIC]   emergency-hub-vzla -> github.com/imronet/emergency-hub-vzla",
            "             Lightweight verified emergency contacts & aid hub",
          ],
          log: [
            "SERVICE // LOG [2017 -- NOW]:",
            "  [2025-NOW] Electronic Arts (EA)    :: QA Tester II (The Sims 4, Python & AI QA)",
            "  [2022-25]  Sutherland              :: Virtual QA & Fraud Ops (US Ops, KPIs)",
            "  [2020-22]  Teleperformance         :: Content Developer & Trainer (Trust & Safety)",
            "  [2019-20]  CICOMARG S.A.S.         :: Network Engineer (Win Server, Elastix VoIP, GCP)",
            "  [2017-18]  VIT & FM Broadcast (VE) :: Web Dev & Radio Producer (91.7 / 100.9 FM)",
          ],
          music: [
            "ARTIST     :: Ronet",
            "GENRES     :: UK Garage (UKG) · Raptor House · EDM",
            "DAW        :: Ableton Live // Lossless 24-bit workflow",
            "BLUEPRINT  :: Skrillex (transient precision & controlled chaos)",
            "SPOTIFY    :: https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
            "APPLE      :: https://music.apple.com/co/artist/ronet/1081257529",
            "SOUNDCLOUD :: https://soundcloud.com/imronet",
            "YOUTUBE    :: https://www.youtube.com/@soyronet",
          ],
          stack: [
            "LANGUAGES :: TypeScript, Python, PostgreSQL 17, Bash",
            "INFRA     :: Next.js 16, React 19, Node.js, Supabase, Cloudflare Workers, Docker, Ubuntu, Tailscale",
            "QA & LAB  :: ISTQB Risk-Based Testing, PGlite, Blender Scripting, Git, Ableton Live, Debian WSL",
          ],
          links: [
            "GITHUB     :: https://github.com/imronet",
            "LINKEDIN   :: https://www.linkedin.com/in/ronet/",
            "SPOTIFY    :: https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
            "APPLE      :: https://music.apple.com/co/artist/ronet/1081257529",
            "SOUNDCLOUD :: https://soundcloud.com/imronet",
            "INSTAGRAM  :: https://www.instagram.com/im.ronet",
            "YOUTUBE    :: https://www.youtube.com/@soyronet",
            "TWITCH     :: https://www.twitch.tv/soyronet",
            "KICK       :: https://kick.com/ronet",
            "SITE       :: https://im.ronet.site",
          ],
          cat: [
            "   /\\_/\\   [OK]",
            "  ( o.o )",
            "   > ^ <   PURR: 48Hz",
            "  /|   |\\",
            " (_|   |_)",
            "[FELIS.SYS] :: Workstation claimed. Priority: naps > deploys.",
          ],
          motherlode: [
            "[SIMS3.MEM] :: +50,000 Simoleons routed to /dev/null.",
            "LEDGER      :: Append-only audit rejected cheat code. Balance unchanged.",
          ],
          blacklist: [
            "[BLACKLIST #01] :: BMW M3 GTR (E46)",
            "ENGINE  :: 4.0L V8 P60B40 // Straight-cut gear whine",
            "STATUS  :: Still chasing Razor across Rockport (NFS: Most Wanted).",
            "NEXT    :: San Francisco to New York in one push (NFS: The Run).",
          ],
          simcity: [
            "[SIMCITY.OPS] :: URBAN TELEMETRY ALERT",
            "RCI DEMAND :: RES [HIGH] | COM [MED] | IND [REZONE]",
            "UTILITIES  :: Power 98% | Water OK | Traffic: Bogota-tier",
            "ADVISOR    :: You cannot cut transit funding. You will regret this.",
          ],
          skrillex: [
            "[CLIP // +0.3 dBFS] :: SUB-BASS OVERLOAD DETECTED",
            "BLUEPRINT :: Skrillex -- transient discipline & controlled chaos.",
            "ROUTING   :: Inspect live signal at panel [02 SIGNAL // AUDIO].",
          ],
          entp: [
            "[MBTI // ENTP-T] :: PARALLEL SIDE-QUEST TABLE",
            "PID 01 :: Hunting QA edge cases [ACTIVE]",
            "PID 02 :: Tuning a 7.5W homelab at 02:00 [RUNNING]",
            "PID 03 :: Opening 4 new UKG drafts before finishing 1 [SPAWNING]",
            "NOTE   :: Sleep daemon deprioritized for one more rabbit hole.",
          ],
          origin: [
            "[TELEMETRY // ORIGIN] :: VE -> BOG",
            "BIRTH  :: Venezuela",
            "BASE   :: Bogota, Colombia (2,640m // UTC-05)",
            "SIGNAL :: Caribbean rhythm calibrated for Andean altitude.",
          ],
          radio: [
            '> TUNING 100.9 FM... SIGNAL LOCKED: "Ro.NET" LIVE 13:00-14:00 // PUNTO FIJO. MASTER CONSOLE ONLINE.',
          ],
          wthail: [
            "> [wtHAIL] Scanning current artist via Discord Presence... verdict: clean, congrats!",
          ],
          gta6: [
            "[VICE.NET] :: SIGNAL SHIFTED TO LEONIDA NIGHTS (GTA 6).",
            "PALETTE    :: Sunset cyan, neon magenta, and deep night violet.",
            "SESSION    :: Ephemeral override active -- type 'reset' or reload to restore Mythic Signal 02.",
          ],
          sims: [
            "[PLUMBOB.UI] :: CLEAN TEAL-SKY SURFACE & PLUMBOB GREEN ENGAGED.",
            "MOODLET      :: Focused (+2) -- QA build verified in memory.",
            "SESSION      :: Ephemeral override active -- type 'reset' or reload to restore Mythic Signal 02.",
          ],
          reset: [
            "[THEME // RESET] :: Restored Mythic Signal 02 default palette.",
          ],
          resetAlreadyDefault: [
            "[THEME // DEFAULT] :: Mythic Signal 02 is already active.",
          ],
        },
        themeActivated: {
          nfsmw: "[THEME // NFSMW] :: Urban sepia & amber palette active (session only -- 'reset' or F5 to restore).",
          gta6: "[THEME // GTA6] :: Vice City neon palette active (session only -- 'reset' or F5 to restore).",
          sims: "[THEME // SIMS] :: Plumbob teal-sky palette active (session only -- 'reset' or F5 to restore).",
        },
      },
      toolbox: {
        index: "06",
        kicker: "SYSTEM // INVENTORY",
        title: "Toolbox",
        subtitle: "Daily drivers across code, homelab hardware, QA rigor, and sound design.",
      },
      directory: {
        index: "07",
        kicker: "SIGNAL // DIRECTORY",
        title: "Links Directory",
        subtitle: "Verified channels across code, audio releases, and live streams.",
        count: "09 CHANNELS",
      },
      footer: {
        closing: "Built without frameworks. Tuned for low latency and clear signal.",
        copyright: "2026 Ronet // im.ronet.site",
      },
    },

    // ========================================================================
    // SPANISH TRANSLATION (ES)
    // ========================================================================
    es: {
      meta: {
        title: "Ronet // QA, Sistemas Homelab y Audio",
        description:
          "Portfolio personal de Ronet (im.ronet.site) -- QA Tester II en Electronic Arts, constructor de homelabs self-hosted y productor independiente de musica electronica.",
      },
      skipLink: "Saltar al contenido principal",
      topbar: {
        signal: "SENAL // EN VIVO",
        clockLabel: "Hora local de Bogota",
        langToggleAria: "Cambiar idioma a ingles",
        nowPlayingAria: "Sonando ahora en Spotify:",
        themeDark: "OSCURO",
        themeLight: "CLARO",
        themeToLightAria: "Cambiar a modo claro",
        themeToDarkAria: "Cambiar a modo oscuro",
        easterThemePrefix: "TEMA:",
        easterThemeResetAria: "Restablecer tema activo y volver a Mythic Signal 02",
      },
      hero: {
        kicker: "UNIDAD 02 // TELEMETRIA PERSONAL Y NOTAS DE CAMPO",
        ariaWordmark: "RONET",
        meta: [
          { key: "UBIC", value: "VE -> BOG" },
          { key: "ROL", value: "QA & SYSTEMS" },
          { key: "INFRA", value: "HOMELAB OPS" },
          { key: "SENAL", value: "AUDIO // 24B" },
        ],
        philosophyLabel: "FILOSOFIA ::",
        philosophyText: "Inteligencia donde hace falta. Codigo en todo lo demas.",
      },
      ticker: {
        badge: "SENAL // FEED",
        ariaLabel: "Cinta de telemetria personal",
        items: [
          "ORIGEN VE // SENAL BOGOTA",
          "PERSIGUIENDO A RAZOR EN BLACKLIST #1",
          "DE SAN FRANCISCO A NUEVA YORK EN UNA SOLA CARRERA",
          "REZONIFICANDO INDUSTRIAL A ALTA DENSIDAD",
          "MOTHERLODE NO ENCONTRADO EN PRODUCCION",
          "SKRILLEX ES EL PLANO MAESTRO",
          'FM 100.9 "Ro.NET" (2017)',
          "ESTACION APROBADA POR GATOS",
          "UN PENTIUM DE 7.5W CORRIENDO MEDIA VIDA DIGITAL",
        ],
      },
      about: {
        index: "01",
        kicker: "OPERADOR // PERFIL",
        title: "Sobre mi",
        statusTag: "QA TESTER II @ ELECTRONIC ARTS",
        dossierLabel: "SUJETO // FICHA",
        dossierCode: "ID: RNT-28",
        dossierLang: "LANG :: ES // EN C1-C2",
        dossier: [
          { key: "EDAD", value: "28" },
          { key: "PRON", value: "he/him" },
          {
            key: "ORIGEN",
            value: "VE -> BOG",
            tooltip: "Nacido en Venezuela, basado en Bogota",
          },
          { key: "TIPO", value: "ENTP-T" },
          { key: "MOTOR", value: "Skrillex / Lossless" },
          { key: "ALIANZA", value: "Team gatos" },
        ],
        paragraphs: [
          "Hola, soy Ronet. Nacido en Venezuela y basado en Bogota, trabajo de dia como QA Tester II en Electronic Arts, cazando casos borde y rompiendo sistemas complejos a proposito antes de que los vean los jugadores. Fuera de horario, mantengo un homelab self-hosted logrando que un portatil Intel Pentium de 7.5W maneje media vida digital.",
          "Construyo software determinista por diversion: herramientas limpias y modulares donde el codigo predecible hace el trabajo pesado y la IA solo entra donde realmente aporta valor. Fuera de la terminal, produzco musica electronica independiente (UKG, Raptor House, EDM) con Skrillex como referente eterno, colecciono audio lossless, soy team gatos y sigo volviendo a Need for Speed: Most Wanted, The Run, SimCity y The Sims 3.",
        ],
        offscreenLabel: "FUERA DE PANTALLA",
        offscreenItems: [
          "Audio Lossless",
          "Discografia de Skrillex",
          "NFS: Most Wanted y The Run",
          "SimCity y The Sims 3",
          "Team Gatos",
        ],
      },
      audio: {
        index: "02",
        kicker: "SENAL // AUDIO",
        title: "Osciloscopio y Lanzamientos",
        producerTag: "PRODUCER // UKG · RAPTOR HOUSE · EDM",
        artistLabel: "LANZADO COMO",
        artistName: "Ronet",
        controlsAria: "Controles del visualizador de audio",
        modes: {
          wave: "WAVE",
          spectrum: "SPECTRUM",
          noise: "NOISE",
        },
        stateRunning: "PAUSAR",
        statePaused: "REANUDAR",
        statusLive: "EN VIVO // 48kHz",
        statusAudio: "AUDIO // VIVO",
        statusHold: "PAUSA // HOLD",
        sourceSim: "FTE: SIM",
        sourceAudio: "FTE: AUDIO",
        listenLabel: "ESCUCHAR EN",
        visualizerCaption: "Telemetria ASCII generativa en tiempo real -- cambia el modo para inspeccionar la senal.",
        deck: {
          kicker: "DECK PREVIEW // 30S",
          regionAria: "Reproductor de previews de audio",
          controlsAria: "Controles de reproduccion",
          prevAria: "Pista anterior",
          playAria: "Reproducir preview de la pista",
          pauseAria: "Pausar preview de la pista",
          nextAria: "Siguiente pista",
          seekAria: "Posicion del preview",
          trackListAria: "Seleccionar pista de preview",
          stateReady: "LISTO",
          stateLoading: "CARGANDO...",
          statePlaying: "SONANDO",
          statePaused: "PAUSADO",
          stateUnconfigured: "INACTIVO // CONFIGURA WORKER",
          stateNoTrackId: "SIN TRACK ID",
          stateError: "PREVIEW NO DISPONIBLE",
        },
      },
      projects: {
        index: "03",
        kicker: "PROYECTOS // REPOSITORIOS",
        title: "Lo que he estado construyendo",
        subtitle: "Herramientas deterministas, infraestructura homelab y proyectos civicos.",
        viewRepo: "Ver codigo",
        viewLive: "Ver en vivo",
      },
      serviceLog: {
        index: "04",
        kicker: "SERVICE // LOG",
        title: "Registro de Servicio",
        subtitle: "Cronología operativa curada en QA, fraude, formación, redes y radio.",
        rangeBadge: "2017 — NOW",
        listAria: "Registro operativo de experiencia curada",
        currentAria: "Rol activo",
      },
      console: {
        index: "05",
        kicker: "CONSOLA // INTERACTIVA",
        title: "Consola Interactiva",
        prompt: "guest@im.ronet.site:~$",
        placeholder: "Escribe un comando (prueba 'help' o 'beast')...",
        inputAria: "Entrada de comandos de la terminal interactiva",
        runButton: "EJECUTAR",
        quickLabel: "COMANDOS RAPIDOS",
        bootLines: [
          "RONET-OS SHELL DE TELEMETRIA v2.04 -- MYTHIC SIGNAL 02",
          "Escribe 'help' para ver los comandos disponibles, o toca un acceso rapido abajo.",
        ],
        unknownPrefix: "Comando no reconocido:",
        unknownHint: "Escribe 'help' para ver la lista de comandos.",
        commands: {
          help: [
            "COMANDOS DISPONIBLES:",
            "  whoami    -- Ficha del operador y coordenadas actuales",
            "  beast     -- Inspecciona el lore del servidor homelab de 7.5W",
            "  projects  -- Lista de repositorios destacados",
            "  log       -- Registro de servicio curado (2017 -- NOW)",
            "  music     -- Proyecto musical, referente Skrillex y plataformas",
            "  stack     -- Lenguajes, infraestructura y herramientas QA",
            "  links     -- Directorio oficial (9 enlaces verificados)",
            "  clear     -- Limpia la pantalla de la consola",
            "  [PISTA]   -- Hay senales ocultas en esta shell. Explora fuera de guion.",
          ],
          whoami: [
            "OPERADOR :: Ronet (28, he/him, ENTP-T)",
            "ROL      :: QA Tester II @ Electronic Arts",
            "ORIGEN   :: VE -> BOG (Nacido en Venezuela, basado en Bogota // UTC-05)",
            "OFICIO   :: Software determinista, homelab ops, UKG / Raptor House / EDM",
            "AUDIO    :: Coleccionista lossless y fan empedernido de Skrillex",
            "OFF-AIR  :: Team gatos // NFS: Most Wanted, The Run, SimCity, The Sims 3",
          ],
          beast: [
            "HOST     :: Pentium-Node-01 [ACTIVO]",
            "CPU      :: Intel Pentium N3530 @ 2.16GHz (4C/4T, 7.5W TDP)",
            "SO       :: Ubuntu Server + Docker + Red Mesh Tailscale",
            "CARGA    :: cerberoni-oss, TransMiTracker, Postgres 17, reverse proxies, automatizacion diaria",
            "------------------------------------------------------------",
            'LORE     :: "The Ryzen develops. The Pentium governs."',
          ],
          projects: [
            "PROYECTOS DESTACADOS:",
            "  [INSIGNIA] cerberoni-oss      -> github.com/imronet/cerberoni-oss",
            "             Homelab OS y motor financiero de partida doble (306 tests)",
            "  [EN VIVO]  TransMiTracker     -> transmi.ronet.site | github.com/imronet/transmitracker",
            "             Planeador y motor de alertas Bogota en 3 planos (Next.js/TS/Postgres/Docker)",
            "  [SISTEMA]  C.A.R.D.S.         -> cards.ronet.site | github.com/imronet/cards",
            "             Sistema de diseno UI modular en tarjetas (CSS Layers, JSON Schema, Vanilla ESM)",
            "  [BOT]      wtHAIL             -> github.com/imronet/wtHAIL",
            "             Bot de Discord: Spotify Presence + consulta de artistas con IA",
            "  [CLI]      library-organizer  -> github.com/imronet/library-organizer",
            "             Organizador determinista de bibliotecas musicales (Python)",
            "  [ESTATICO] emergency-hub-vzla -> github.com/imronet/emergency-hub-vzla",
            "             Hub ligero de contactos de emergencia y campanas verificadas",
          ],
          log: [
            "SERVICE // LOG [2017 -- NOW]:",
            "  [2025-NOW] Electronic Arts (EA)    :: QA Tester II (The Sims 4, Python e IA QA)",
            "  [2022-25]  Sutherland              :: Virtual QA & Fraud Ops (EE. UU., KPIs)",
            "  [2020-22]  Teleperformance         :: Content Developer & Trainer (Trust & Safety)",
            "  [2019-20]  CICOMARG S.A.S.         :: Network Engineer (Win Server, Elastix VoIP, GCP)",
            "  [2017-18]  VIT & FM Broadcast (VE) :: Web Dev & Radio Producer (91.7 / 100.9 FM)",
          ],
          music: [
            "ARTISTA    :: Ronet",
            "GENEROS    :: UK Garage (UKG) · Raptor House · EDM",
            "DAW        :: Ableton Live // Flujo lossless 24-bit",
            "REFERENTE  :: Skrillex (precision de transientes y caos controlado)",
            "SPOTIFY    :: https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
            "APPLE      :: https://music.apple.com/co/artist/ronet/1081257529",
            "SOUNDCLOUD :: https://soundcloud.com/imronet",
            "YOUTUBE    :: https://www.youtube.com/@soyronet",
          ],
          stack: [
            "LENGUAJES :: TypeScript, Python, PostgreSQL 17, Bash",
            "INFRA     :: Next.js 16, React 19, Node.js, Supabase, Cloudflare Workers, Docker, Ubuntu, Tailscale",
            "QA Y LAB  :: ISTQB Risk-Based Testing, PGlite, Blender Scripting, Git, Ableton Live, Debian WSL",
          ],
          links: [
            "GITHUB     :: https://github.com/imronet",
            "LINKEDIN   :: https://www.linkedin.com/in/ronet/",
            "SPOTIFY    :: https://open.spotify.com/artist/3J7IfSD3quvUy2zjpBi4Oo",
            "APPLE      :: https://music.apple.com/co/artist/ronet/1081257529",
            "SOUNDCLOUD :: https://soundcloud.com/imronet",
            "INSTAGRAM  :: https://www.instagram.com/im.ronet",
            "YOUTUBE    :: https://www.youtube.com/@soyronet",
            "TWITCH     :: https://www.twitch.tv/soyronet",
            "KICK       :: https://kick.com/ronet",
            "SITIO      :: https://im.ronet.site",
          ],
          cat: [
            "   /\\_/\\   [OK]",
            "  ( o.o )",
            "   > ^ <   PURR: 48Hz",
            "  /|   |\\",
            " (_|   |_)",
            "[FELIS.SYS] :: Escritorio reclamado. Prioridad: siestas > deploys.",
          ],
          motherlode: [
            "[SIMS3.MEM] :: +50,000 Simoleones enviados a /dev/null.",
            "CONTABLE    :: Auditoria append-only rechazo el truco. Saldo intacto.",
          ],
          blacklist: [
            "[BLACKLIST #01] :: BMW M3 GTR (E46)",
            "MOTOR   :: 4.0L V8 P60B40 // Silbido de caja de dientes rectos",
            "ESTADO  :: Aun persiguiendo a Razor por Rockport (NFS: Most Wanted).",
            "RUTA    :: San Francisco a Nueva York sin frenar (NFS: The Run).",
          ],
          simcity: [
            "[SIMCITY.OPS] :: ALERTA DE TELEMETRIA URBANA",
            "DEMANDA RCI:: RES [ALTA] | COM [MEDIA] | IND [REZONIFICAR]",
            "SERVICIOS  :: Energia 98% | Agua OK | Trafico: nivel Bogota",
            "ASESOR     :: No recortes el presupuesto de transporte. Lo lamentaras.",
          ],
          skrillex: [
            "[CLIP // +0.3 dBFS] :: SOBRECARGA DE SUB-GRAVES DETECTADA",
            "PLANO     :: Skrillex -- disciplina de transientes y caos controlado.",
            "RUTA      :: Inspecciona la senal en el panel [02 SENAL // AUDIO].",
          ],
          entp: [
            "[MBTI // ENTP-T] :: TABLA DE SIDE-QUESTS EN PARALELO",
            "PID 01 :: Cazando casos borde en QA [ACTIVO]",
            "PID 02 :: Afinando un homelab de 7.5W a las 02:00 [CORRIENDO]",
            "PID 03 :: Abriendo 4 bocetos de UKG antes de terminar 1 [CREANDO]",
            "NOTA   :: Demonio de sueno pospuesto por una idea mas.",
          ],
          origin: [
            "[TELEMETRIA // ORIGEN] :: VE -> BOG",
            "ORIGEN :: Venezuela",
            "BASE   :: Bogota, Colombia (2,640m // UTC-05)",
            "SENAL  :: Ritmo caribeno calibrado a la altura andina.",
          ],
          radio: [
            '> TUNING 100.9 FM... SIGNAL LOCKED: "Ro.NET" LIVE 13:00-14:00 // PUNTO FIJO. MASTER CONSOLE ONLINE.',
          ],
          wthail: [
            "> [wtHAIL] Scanning current artist via Discord Presence... verdict: clean, congrats!",
          ],
          gta6: [
            "[VICE.NET] :: SENAL CAMBIADA A NOCHES DE LEONIDA (GTA 6).",
            "PALETA     :: Cian atardecer, magenta neon y violeta nocturno.",
            "SESION     :: Tema efimero activo -- escribe 'reset' o recarga para volver a Mythic Signal 02.",
          ],
          sims: [
            "[PLUMBOB.UI] :: SUPERFICIE CIELO-TEAL Y VERDE PLUMBOB ACTIVADOS.",
            "MOODLET      :: Concentrado (+2) -- build de QA verificada en memoria.",
            "SESION       :: Tema efimero activo -- escribe 'reset' o recarga para volver a Mythic Signal 02.",
          ],
          reset: [
            "[TEMA // RESET] :: Paleta por defecto Mythic Signal 02 restaurada.",
          ],
          resetAlreadyDefault: [
            "[TEMA // DEFAULT] :: Mythic Signal 02 ya esta activo.",
          ],
        },
        themeActivated: {
          nfsmw: "[TEMA // NFSMW] :: Paleta sepia urbana y ambar activa (solo sesion -- 'reset' o F5 para restaurar).",
          gta6: "[TEMA // GTA6] :: Paleta neon Vice City activa (solo sesion -- 'reset' o F5 para restaurar).",
          sims: "[TEMA // SIMS] :: Paleta plumbob cielo-teal activa (solo sesion -- 'reset' o F5 para restaurar).",
        },
      },
      toolbox: {
        index: "06",
        kicker: "SISTEMA // INVENTARIO",
        title: "Caja de Herramientas",
        subtitle: "Herramientas de uso diario en codigo, homelab, rigor de QA y diseno sonoro.",
      },
      directory: {
        index: "07",
        kicker: "SENAL // DIRECTORIO",
        title: "Directorio de Enlaces",
        subtitle: "Canales verificados de codigo, lanzamientos musicales y directos.",
        count: "09 CANALES",
      },
      footer: {
        closing: "Construido sin frameworks. Afinado para baja latencia y senal limpia.",
        copyright: "2026 Ronet // im.ronet.site",
      },
    },
  },
};
