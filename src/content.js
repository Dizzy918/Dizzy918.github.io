// ============================================================
// All site text lives here, except the hero name/tagline (in
// index.html, so it renders without JS) — you never need to
// touch the 3D code.
// Each project with a `slug` gets a standalone page at /projects/<slug>.html
//
// To show screenshots on a project page, drop images in public/media/
// and add to the project:
//   media: [{ src: '/media/pulsa-watch.png', alt: 'Pulsa on Apple Watch', caption: 'optional' }],
// ============================================================

export const content = {
  name: 'Radoslav Slavov',

  about: [
    "I'm Radoslav — a software developer with a soft spot for projects where code meets the physical world: sound, sensors, lasers, and the screens people carry with them. Right now I'm building Pulsa, an app that turns the sounds around you into vibration on the wrist for deaf and hard-of-hearing users.",
    "I study at TUES — the Technological School of Electronic Systems in Sofia (class of 2027). This summer I interned at Engineer Access, building Python pipelines that ingest job postings straight from ATS providers, and spent a week in Stockholm on an Erasmus+ exchange — collecting stamps in my passport and bugs in my backlog.",
  ],

  projects: [
    {
      slug: 'localmind',
      title: 'LocalMind',
      year: '2026',
      status: 'In development',
      desc: 'A private, local-first AI assistant for macOS — chat, documents, vision and voice, with no cloud and no telemetry.',
      tags: ['Swift 6', 'macOS', 'Local LLMs', 'RAG'],
      repo: { url: 'https://github.com/Dizzy918/LocalMind', private: true },
      hero: 'All the comfort of a modern AI chat app — running entirely on your own Mac.',
      overview: [
        'LocalMind is a native macOS app (Swift 6, macOS 15+) that connects to AI backends running on your machine — Apple Intelligence, Ollama, LM Studio, or any OpenAI-compatible server — and auto-detects whichever is running. Every conversation stays on disk, on your device.',
        'It goes well beyond a chat window: drop PDFs or whole folders into a local knowledge base and get retrieved, cited answers grounded in your documents, with embeddings computed on-device. Paste images for vision models, dictate with live waveform speech-to-text, and have responses read back aloud.',
        'Power features include per-conversation model and temperature pinning, side-by-side model comparison, conversation branching with restore, MCP tool-call approval with an audit log, a menu-bar mode, and a global hotkey that summons a floating chat bubble anywhere.',
      ],
      highlights: [
        'Chat with your documents: local RAG with citations, on-device embeddings',
        'Multiple backends with auto-detection — Ollama, LM Studio, Apple Intelligence',
        'Vision, voice input with live waveform, and text-to-speech',
        'Compare answers from two models side-by-side and keep the better one',
        'MCP tool-call approval and audit trail — the AI never acts silently',
        'Menu-bar app, global hotkey bubble, full-text search, 4 export formats',
      ],
      stack: ['Swift 6', 'SwiftUI', 'macOS 15+', 'Ollama / LM Studio APIs', 'Apple NaturalLanguage', 'MCP'],
    },
    {
      slug: 'pulsa',
      title: 'Pulsa',
      featured: true,
      year: '2026',
      status: 'In development',
      desc: 'Sound-to-vibration accessibility app for deaf and hard-of-hearing users — on-device ML classifies ambient sound and alerts you through your watch.',
      tags: ['React Native', 'TensorFlow Lite', 'SwiftUI', 'Kotlin'],
      repo: { url: 'https://github.com/Dizzy918/Pulsa', private: true },
      hero: 'Alarms, doorbells, a crying baby, someone calling your name — Pulsa makes sure none of it goes unnoticed.',
      overview: [
        'Pulsa is a standalone Android + iOS app for deaf and hard-of-hearing users. It listens to ambient sound through the phone microphone, classifies it entirely on-device with YAMNet (a 521-class TensorFlow Lite model, with a rules-based DSP fallback), and translates what it hears into distinct vibration patterns on the wrist.',
        'Delivery to the wrist works in three tiers: a native Wear OS app (Kotlin) over the Data Layer, a native Apple Watch app (SwiftUI) over WatchConnectivity, and high-priority notification mirroring as a universal fallback for Huawei, Xiaomi, Zepp, Garmin and other bands.',
        "Both watch apps also run standalone: the watch's own microphone feeds an on-watch classifier (YAMNet on Wear OS, Apple SoundAnalysis on watchOS), so the phone can stay at home.",
      ],
      highlights: [
        'Eight alert categories, each with its own wrist pattern — an alarm feels different from a doorbell, a baby cry arrives as a heartbeat',
        'Fully on-device ML — no cloud, no audio ever leaves the phone',
        'Native watch apps for both Apple Watch (SwiftUI) and Wear OS (Kotlin)',
        'Universal fallback covers virtually any smart band via notification mirroring',
        'Background listening service that survives the app being closed',
      ],
      stack: ['TypeScript', 'React Native / Expo', 'TensorFlow Lite (YAMNet)', 'SwiftUI', 'Kotlin', 'Wear OS Data Layer', 'WatchConnectivity'],
    },
    {
      slug: 'lyme',
      title: 'LYME',
      year: '2026',
      status: 'Completed · team project',
      desc: 'Live video transmitted over a laser beam — custom analog electronics end to end, capped with an AI security camera watching the feed.',
      tags: ['Electronics', 'Python', 'Computer Vision', 'Raspberry Pi'],
      repo: { url: 'https://github.com/Dizzy918/LYME', private: true },
      hero: 'Composite video, flying through the air on a beam of light — then analyzed in real time by AI.',
      overview: [
        'LYME (built with Daniel Yordanov and Viktor Hristov as Team EPSON) transmits live analog composite video (CVBS) through free air on a laser. A Raspberry Pi acts as the hardware DAC video source; a custom transmitter circuit — DC biasing, AC coupling, and an emitter-follower driver — modulates the laser with the video signal.',
        'On the receiving end, a reverse-biased photodiode feeds a transimpedance amplifier that reconstructs the signal, stabilized by a feedback loop. Getting the recovered video into a computer required winning "the war with impedance": a 75-ohm series terminator hack and careful sync-slicing calibration to make a cheap EasyCap USB capture card cooperate.',
        'On top of the optical link sits an AI security camera: MediaPipe detects people in the live feed in real time, Qwen2.5-VL adds contextual object recognition, and a configurable forbidden-zone intrusion guard raises alerts — all packaged with Docker.',
      ],
      highlights: [
        'Analog TX/RX electronics designed from first principles — bias, coupling, driver, TIA',
        'Raspberry Pi repurposed as a hardware composite-video DAC',
        '75Ω series-terminator hack to tame a stubborn USB capture card',
        'Real-time person detection with MediaPipe on the laser-delivered feed',
        'Qwen2.5-VL vision-language model for contextual object recognition',
        'Forbidden-zone intrusion guard with alerting, packaged in Docker',
      ],
      stack: ['Analog electronics', 'Raspberry Pi', 'Python', 'MediaPipe', 'Qwen2.5-VL', 'Docker'],
    },
    {
      slug: 'clearwake-routing',
      title: 'ClearWake Routing',
      year: '2026',
      status: 'Completed · team project',
      desc: 'B2B maritime routing API — A* pathfinding over ocean graphs with dynamic no-go zones, ocean currents, and emission-aware strategies.',
      tags: ['Python', 'FastAPI', 'MongoDB', 'Docker'],
      repo: { url: 'https://github.com/TUES-2026-PBL-11-klas/Bees_Project_2', private: false },
      hero: 'Optimal sea routes, computed in parallel — around closed zones, with the current, and with fewer emissions.',
      overview: [
        'ClearWake Routing is an API-first platform for logistics companies and cargo fleet operators: an engine that computes optimal maritime routes, riding favorable ocean currents and dynamically avoiding protected ecological zones and other restricted areas.',
        'Routes are found with A* over an ocean waypoint graph. Restricted zones live in MongoDB as GeoJSON polygons, enforced with 2dsphere spatial indexes and $geoIntersects queries — so a zone can be closed at runtime and every affected route re-planned on the spot. Pluggable optimization strategies trade time against fuel: a fastest-route strategy for time-critical cargo, an eco strategy for emissions.',
        'The codebase follows Clean Architecture end to end — domain entities that know nothing about the database, use cases, and thin adapters — with thread-safe parallel route computation, an event system that notifies affected parties when a zone changes status, an audit log, and a Docker + CI/CD pipeline. Built as a team project at TUES.',
      ],
      highlights: [
        'A* pathfinding over ocean waypoint graphs — faster than Dijkstra at sea scale',
        'Dynamic GeoJSON no-go zones with MongoDB 2dsphere spatial queries',
        'Pluggable routing strategies: fastest vs. eco (fuel & emissions)',
        'Clean Architecture + SOLID, with a tested, thread-safe core',
        'Event system + audit log — zone changes notify every affected route',
        'Dockerized, CI/CD pipeline, auto-generated OpenAPI docs',
      ],
      stack: ['Python', 'FastAPI', 'MongoDB', 'GeoJSON', 'A*', 'Docker', 'pytest', 'CI/CD'],
    },
    {
      slug: 'bean-flames',
      title: 'Bean Flames website',
      year: '2026',
      status: 'Shipped',
      desc: 'Production marketing website for a pellet-fireplace business — fast, polished, and deployed on the edge.',
      tags: ['React', 'TanStack Start', 'Tailwind', 'Cloudflare'],
      repo: { url: 'https://github.com/Dizzy918/bean-flames-bg', private: false },
      hero: 'A real client, a real deadline, a real website — built with a modern React stack.',
      overview: [
        'A production marketing website for Bean Flames, a pellet-fireplace business. Built with React and TanStack Start, styled with Tailwind CSS on a shadcn/ui + Radix component system, and deployed to the edge with the Cloudflare Vite plugin.',
        'The focus was on polish and speed: a reusable page-hero and site-chrome component architecture, accessible interactive components out of the Radix toolbox, and a build pipeline (Bun, ESLint, Prettier) that keeps the codebase tidy.',
      ],
      highlights: [
        'Full-stack React with TanStack Start',
        'shadcn/ui + Radix component system — accessible by default',
        'Edge deployment via Cloudflare',
        'Tailwind CSS with a consistent design language',
      ],
      stack: ['TypeScript', 'React', 'TanStack Start', 'Tailwind CSS', 'shadcn/ui', 'Cloudflare', 'Bun'],
    },
  ],

  // Shown as chips in the skills section — keep labels short.
  skills: [
    'TypeScript', 'JavaScript', 'React Native', 'Expo',
    'Python', 'FastAPI', 'Machine Learning', 'Swift',
    'Kotlin', 'C++', 'MongoDB', 'Docker',
    'Node.js', 'Three.js', 'Git & CI',
  ],

  timeline: [
    {
      period: '2026',
      title: 'Pulsa — sound-to-vibration accessibility app',
      body: 'Designing and building an on-device ML app with phone + smartwatch delivery, from prototype to product.',
    },
    {
      period: '2026',
      title: 'LocalMind, LYME & ClearWake Routing',
      body: 'A local-first macOS AI assistant, laser-carried live video with an AI security camera, and a maritime route-optimization API.',
    },
    {
      period: 'July 2026',
      title: 'Erasmus+ exchange — Stockholm, Sweden',
      body: 'A one-week student exchange in Stockholm (1–7 July).',
    },
    {
      period: 'Summer 2026',
      title: 'Engineer Access — internship',
      body: 'A two-week internship building job-ingestion pipelines in Python — scraping public postings directly from ATS providers like Workday, no paid aggregators in the loop.',
    },
    {
      period: '2022 – 2027',
      title: 'TUES — Technological School of Electronic Systems, Sofia',
      body: 'Specialized software and hardware education; just finished 11th grade. LYME and ClearWake Routing were built here.',
    },
    {
      period: 'Grades 1 – 7',
      title: '2nd School “Academician Emilian Stanev”, Sofia',
      body: 'Where it all started.',
    },
  ],

  contact: {
    email: 'radoslav.s.slavov@gmail.com',
    socials: [
      { label: 'GitHub', url: 'https://github.com/Dizzy918' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/radoslav-slavov-384a323ba/' },
    ],
  },
};
