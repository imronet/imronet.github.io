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
    workerBaseUrl: "", // e.g. "https://im-ronet-telemetry.<subdomain>.workers.dev"
    nowPlayingPollMs: 30000,
  },

  // --------------------------------------------------------------------------
  // EXTERNAL LINKS (Quick-edit your URLs here)
  // --------------------------------------------------------------------------
  links: {
    github: "https://github.com/imronet",
    linkedin: "https://linkedin.com/in/ronet",
    cerberoni: "https://github.com/imronet/cerberoni-oss",
    transmi: "https://github.com/imronet/TransMiTracker",
    libraryOrganizer: "https://github.com/imronet/library-organizer",
    emergencyHub: "https://github.com/imronet/emergency-hub-vzla",
  },

  // --------------------------------------------------------------------------
  // MUSIC ARTIST LINKS ("Ronet") -- Replace placeholders with your artist URLs
  // --------------------------------------------------------------------------
  musicLinks: [
    {
      id: "spotify",
      label: "Spotify",
      code: "SPT",
      url: "https://open.spotify.com/artist/YOUR_SPOTIFY_ID", // <-- EDIT ME
    },
    {
      id: "apple-music",
      label: "Apple Music",
      code: "APL",
      url: "https://music.apple.com/artist/YOUR_APPLE_MUSIC_ID", // <-- EDIT ME
    },
    {
      id: "youtube-music",
      label: "YouTube Music",
      code: "YTM",
      url: "https://music.youtube.com/channel/YOUR_YOUTUBE_MUSIC_ID", // <-- EDIT ME
    },
  ],

  // --------------------------------------------------------------------------
  // SIGNAL // AUDIO PREVIEW DECK (30s previews via Worker /preview/:trackId)
  // Paste real Apple Music / iTunes numeric track IDs into `id` below
  // (e.g. "1742891032"). Fallback titles/artists render immediately at 0ms.
  // --------------------------------------------------------------------------
  audio: {
    tracks: [
      {
        id: "", // <-- PASTE APPLE MUSIC / ITUNES TRACK ID HERE
        title: "Night Bus Telemetry",
        artist: "Ronet",
        label: "UKG // 132 BPM",
      },
      {
        id: "", // <-- PASTE APPLE MUSIC / ITUNES TRACK ID HERE
        title: "Raptor Pulse 02",
        artist: "Ronet",
        label: "RAPTOR HOUSE // 128 BPM",
      },
      {
        id: "", // <-- PASTE APPLE MUSIC / ITUNES TRACK ID HERE
        title: "Subwoofer Fog",
        artist: "Ronet",
        label: "UKG // 134 BPM",
      },
      {
        id: "", // <-- PASTE APPLE MUSIC / ITUNES TRACK ID HERE
        title: "Bogota 04:00 AM",
        artist: "Ronet",
        label: "EDM // 130 BPM",
      },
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
        {
          name: "Rust",
          note: { en: "learning", es: "aprendiendo" },
        },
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
      url: "https://github.com/imronet/TransMiTracker",
      repoLabel: "imronet/TransMiTracker",
      summary: {
        en: "Civic side-project built to track, parse, and inspect Bogota public transit telemetry and route behavior without the usual noise.",
        es: "Proyecto civico lateral para rastrear, analizar e inspeccionar datos y comportamiento del transporte publico de Bogota sin ruido innecesario.",
      },
      stack: ["Python", "Civic Data", "Telemetry"],
    },
    {
      id: "library-organizer",
      name: "library-organizer",
      index: "03",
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
      index: "04",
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
      },
      hero: {
        kicker: "UNIT 02 // PERSONAL TELEMETRY & FIELD NOTES",
        ariaWordmark: "RONET",
        meta: [
          { key: "LOC", value: "BOGOTA // CO" },
          { key: "ROLE", value: "QA & SYSTEMS" },
          { key: "INFRA", value: "HOMELAB OPS" },
          { key: "SIGNAL", value: "AUDIO // 24B" },
        ],
        philosophyLabel: "PHILOSOPHY ::",
        philosophyText: "Intelligence where needed. Code everywhere else.",
      },
      about: {
        index: "01",
        kicker: "OPERATOR // PROFILE",
        title: "About",
        statusTag: "QA TESTER II @ ELECTRONIC ARTS",
        paragraphs: [
          "Hey, I am Ronet. By day I work as a QA Tester II at Electronic Arts, hunting edge cases and breaking complex systems on purpose before players ever see them. After hours, I am a self-hosted homelab tinkerer somehow convincing a humble 7.5W Intel Pentium laptop to run half of my digital life.",
          "I build deterministic software for fun -- small, sharp tools and modular systems where predictable code handles the heavy lifting and AI only steps in where it actually earns its keep. Outside the terminal, I produce independent electronic music (UKG, Raptor House, EDM) and obsess over clean transients.",
        ],
        offscreenLabel: "OFF-SCREEN SIGNALS",
        offscreenItems: [
          "Lossless Audio",
          "Formula 1",
          "YouTube Rabbit Holes",
          "35mm Photography",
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
      },
      console: {
        index: "04",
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
            "  whoami    -- Operator bio & current coordinates",
            "  beast     -- Inspect the 7.5W homelab server lore",
            "  projects  -- List featured repositories",
            "  music     -- Electronic music project & genres",
            "  stack     -- Core languages, infra & QA tools",
            "  links     -- Direct URLs (GitHub, LinkedIn, Audio)",
            "  clear     -- Reset terminal buffer",
          ],
          whoami: [
            "OPERATOR :: Ronet",
            "ROLE     :: QA Tester II @ Electronic Arts",
            "BASE     :: Bogota, Colombia (UTC-05)",
            "CRAFT    :: Deterministic software, homelab ops, UKG / Raptor House / EDM",
            "OFF-AIR  :: Lossless audio, F1, YouTube, 35mm film photography",
          ],
          beast: [
            "HOST     :: Pentium-Node-01 [LIVE]",
            "CPU      :: Intel Pentium N3530 @ 2.16GHz (4C/4T, 7.5W TDP)",
            "OS       :: Ubuntu Server + Docker + Tailscale Mesh",
            "WORKLOAD :: cerberoni-oss, Postgres 17, reverse proxies, daily automation",
            "------------------------------------------------------------",
            'LORE     :: "The Ryzen develops. The Pentium governs."',
          ],
          projects: [
            "FEATURED BUILDS:",
            "  [FLAGSHIP] cerberoni-oss      -> github.com/imronet/cerberoni-oss",
            "             Homelab OS & double-entry finance engine (306 tests)",
            "  [CIVIC]    TransMiTracker     -> github.com/imronet/TransMiTracker",
            "             Bogota public transit telemetry & inspection (Python)",
            "  [CLI]      library-organizer  -> github.com/imronet/library-organizer",
            "             Deterministic music library sorter (Python)",
            "  [STATIC]   emergency-hub-vzla -> github.com/imronet/emergency-hub-vzla",
            "             Lightweight verified emergency contacts & aid hub",
          ],
          music: [
            "ARTIST   :: Ronet",
            "GENRES   :: UK Garage (UKG) · Raptor House · EDM",
            "DAW      :: Ableton Live // Lossless 24-bit workflow",
            "STREAMS  :: Spotify / Apple Music / YouTube Music (see Signal // Audio panel)",
          ],
          stack: [
            "LANGUAGES :: TypeScript, Python, PostgreSQL 17, Bash, Rust [learning]",
            "INFRA     :: Next.js 16, React 19, Supabase, Cloudflare Workers, Docker, Ubuntu, Tailscale",
            "QA & LAB  :: ISTQB Risk-Based Testing, PGlite, Blender Scripting, Git, Ableton Live, Debian WSL",
          ],
          links: [
            "GITHUB    :: https://github.com/imronet",
            "LINKEDIN  :: https://linkedin.com/in/ronet",
            "FLAGSHIP  :: https://github.com/imronet/cerberoni-oss",
            "SITE      :: https://im.ronet.site",
          ],
        },
      },
      toolbox: {
        index: "05",
        kicker: "SYSTEM // INVENTORY",
        title: "Toolbox",
        subtitle: "Daily drivers across code, homelab hardware, QA rigor, and sound design.",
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
      },
      hero: {
        kicker: "UNIDAD 02 // TELEMETRIA PERSONAL Y NOTAS DE CAMPO",
        ariaWordmark: "RONET",
        meta: [
          { key: "UBIC", value: "BOGOTA // CO" },
          { key: "ROL", value: "QA & SYSTEMS" },
          { key: "INFRA", value: "HOMELAB OPS" },
          { key: "SENAL", value: "AUDIO // 24B" },
        ],
        philosophyLabel: "FILOSOFIA ::",
        philosophyText: "Inteligencia donde hace falta. Codigo en todo lo demas.",
      },
      about: {
        index: "01",
        kicker: "OPERADOR // PERFIL",
        title: "Sobre mi",
        statusTag: "QA TESTER II @ ELECTRONIC ARTS",
        paragraphs: [
          "Hola, soy Ronet. De dia trabajo como QA Tester II en Electronic Arts, cazando casos borde y rompiendo sistemas complejos a proposito antes de que lleguen a los jugadores. Fuera de horario, disfruto mantener mi homelab self-hosted logrando que un portatil Intel Pentium de 7.5W maneje media vida digital.",
          "Construyo software determinista por diversion: herramientas limpias y sistemas modulares donde el codigo predecible hace el trabajo pesado y la IA solo entra donde realmente aporta valor. Fuera de la terminal, produzco musica electronica independiente (UKG, Raptor House, EDM) cuidando cada transiente.",
        ],
        offscreenLabel: "FUERA DE PANTALLA",
        offscreenItems: [
          "Audio Lossless",
          "Formula 1",
          "Madrigueras de YouTube",
          "Fotografia 35mm",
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
      },
      console: {
        index: "04",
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
            "  whoami    -- Perfil del operador y coordenadas actuales",
            "  beast     -- Inspecciona el lore del servidor homelab de 7.5W",
            "  projects  -- Lista de repositorios destacados",
            "  music     -- Proyecto de musica electronica y generos",
            "  stack     -- Lenguajes, infraestructura y herramientas QA",
            "  links     -- Enlaces directos (GitHub, LinkedIn, Audio)",
            "  clear     -- Limpia la pantalla de la consola",
          ],
          whoami: [
            "OPERADOR :: Ronet",
            "ROL      :: QA Tester II @ Electronic Arts",
            "BASE     :: Bogota, Colombia (UTC-05)",
            "OFICIO   :: Software determinista, homelab ops, UKG / Raptor House / EDM",
            "OFF-AIR  :: Audio lossless, F1, YouTube, fotografia en rollo 35mm",
          ],
          beast: [
            "HOST     :: Pentium-Node-01 [ACTIVO]",
            "CPU      :: Intel Pentium N3530 @ 2.16GHz (4C/4T, 7.5W TDP)",
            "SO       :: Ubuntu Server + Docker + Red Mesh Tailscale",
            "CARGA    :: cerberoni-oss, Postgres 17, reverse proxies, automatizacion diaria",
            "------------------------------------------------------------",
            'LORE     :: "The Ryzen develops. The Pentium governs."',
          ],
          projects: [
            "PROYECTOS DESTACADOS:",
            "  [INSIGNIA] cerberoni-oss      -> github.com/imronet/cerberoni-oss",
            "             Homelab OS y motor financiero de partida doble (306 tests)",
            "  [CIVICO]   TransMiTracker     -> github.com/imronet/TransMiTracker",
            "             Telemetria e inspeccion de transporte publico en Bogota (Python)",
            "  [CLI]      library-organizer  -> github.com/imronet/library-organizer",
            "             Organizador determinista de bibliotecas musicales (Python)",
            "  [ESTATICO] emergency-hub-vzla -> github.com/imronet/emergency-hub-vzla",
            "             Hub ligero de contactos de emergencia y campanas verificadas",
          ],
          music: [
            "ARTISTA  :: Ronet",
            "GENEROS  :: UK Garage (UKG) · Raptor House · EDM",
            "DAW      :: Ableton Live // Flujo lossless 24-bit",
            "ENLACES  :: Spotify / Apple Music / YouTube Music (ver panel Senal // Audio)",
          ],
          stack: [
            "LENGUAJES :: TypeScript, Python, PostgreSQL 17, Bash, Rust [aprendiendo]",
            "INFRA     :: Next.js 16, React 19, Supabase, Cloudflare Workers, Docker, Ubuntu, Tailscale",
            "QA Y LAB  :: ISTQB Risk-Based Testing, PGlite, Blender Scripting, Git, Ableton Live, Debian WSL",
          ],
          links: [
            "GITHUB    :: https://github.com/imronet",
            "LINKEDIN  :: https://linkedin.com/in/ronet",
            "INSIGNIA  :: https://github.com/imronet/cerberoni-oss",
            "SITIO     :: https://im.ronet.site",
          ],
        },
      },
      toolbox: {
        index: "05",
        kicker: "SISTEMA // INVENTARIO",
        title: "Caja de Herramientas",
        subtitle: "Herramientas de uso diario en codigo, homelab, rigor de QA y diseno sonoro.",
      },
      footer: {
        closing: "Construido sin frameworks. Afinado para baja latencia y senal limpia.",
        copyright: "2026 Ronet // im.ronet.site",
      },
    },
  },
};
