// ============================================================
// All site text lives here. Every page is prerendered from this
// file at build time (scripts/generate-pages.js), so the site reads
// fine with JavaScript switched off — you never need to touch
// the 3D code.
//
// Each project with a `slug` gets a standalone page at
// /projects/<slug>.html, and each note one at /notes/<slug>.html.
// Both are registered with Vite automatically; adding an entry
// here is the only step.
//
// Per-project `identity: { formation, accent }`: the particle shape (a
// name from src/scene/formations.js) and accent colour the project gets —
// on its own page, and on the landing page's core while its card is hovered.
//
// Optional per-project fields:
//   live:  { url, label }   a link to the running thing
//   press: [{ url, label, lang }]  coverage elsewhere; also works on awards
//          and notes. `lang` is the page's language (rendered as hreflang)
//   retro: [ 'string', … ]  "what I'd do differently" bullets
//   media: [{ src: '/media/pulsa-watch.png', alt: 'Pulsa on Apple Watch', caption: 'optional' }]
//          drop the files in public/media/ — see README
// ============================================================

// The school's own report of the Amusnet win (in Bulgarian, names the team).
const AMUSNET_NEWS = {
  url: 'https://elsys-bg.org/novini-i-sybitija/novini/tues-s-pyrvo-mjasto-na-amusnet-hackathon-2-0-992',
  label: 'TUES news (BG)',
  lang: 'bg',
};

export const content = {
  name: 'Radoslav Slavov',
  role: 'Software developer',
  tagline: 'Building apps that listen, learn, and feel alive.',
  // Every canonical/OG URL and the sitemap are built from this. Moving the
  // site to another domain is this one line.
  site: 'https://dizzy918.github.io',
  description:
    'Portfolio of Radoslav Slavov — software developer building apps that listen, learn, and feel alive.',
  ogDescription:
    'Software developer building apps that listen, learn, and feel alive. 1st place at Amusnet Hackathon 2.0. After the Shutter, Pulsa, LocalMind, LYME and more.',
  school: 'Technological School of Electronic Systems (TUES), Sofia',
  // Shown in the footer. Keep it true — it is a claim like any other.
  colophon: 'Hand-written WebGL, no framework',

  about: [
    "I'm Radoslav — a software developer with a soft spot for projects where code meets the physical world: sound, sensors, lasers, and the screens people carry with them. Right now I'm building Pulsa, an app that turns the sounds around you into vibration on the wrist for deaf and hard-of-hearing users.",
    "I'm in my final year at TUES — the Technological School of Electronic Systems in Sofia (class of 2027). In 2026 I interned at Engineer Access (Python job-ingestion pipelines) and at Raisen (stereo vision for an autonomous rover) and joined Erasmus+ exchanges in Stockholm and Romania.",
  ],

  // The hero badge — one line, links to an anchor on the page.
  badge: { label: '1st place · Amusnet Hackathon 2.0', href: '#awards' },

  projects: [
    {
      slug: 'after-the-shutter',
      // The particle shape and colour this project gets on the site (time winding back to 1926).
      identity: { formation: 'spiral', accent: '#e3b27a' },
      title: 'After the Shutter',
      featured: true,
      year: '2026',
      status: '1st place · Amusnet Hackathon 2.0',
      desc: 'A 3D game about the butterfly effect, built in 36 hours: sixty seconds on a 1926 London wharf, nineteen endings.',
      tags: ['Unity 6', 'Blender', 'Three.js', 'Game dev'],
      repo: { url: 'https://github.com/Dizzy918/After-the-Shutter', private: false },
      press: [AMUSNET_NEWS],
      hero: 'Sixty seconds in 1926. One photograph. A hundred years of consequences.',
      stats: [
        { value: 36, label: 'hours' },
        { value: 19, label: 'endings' },
      ],
      overview: [
        'A time machine drops you onto a foggy Limehouse wharf on 7 May 1926, in the middle of the General Strike, for exactly sixty seconds. Untie a horse, feed a dog, slip a barge’s rope, bribe a paperboy. Then the press photographer’s flash goes off and you are pulled back to the same wharf today, changed by what you did: a gangster’s skyscraper, a workers’ gin distillery, a football pitch, a world without weekends.',
        'We built it in 36 hours at Amusnet Hackathon 2.0, on the theme "the butterfly effect", as a team of four, with me on 3D models. The first version ran in the browser on Three.js and cannon-es with twelve endings; we then ported it to Unity 6 (URP) for the final submission, which grew to nineteen endings, Windows, macOS and Linux builds, and full gamepad support. It took first place and the €5,000 first prize.',
        'My part was the world itself. I modelled the set pieces in Blender — the 1926 dock crane whose hook hangs over the crate in front of the photographer, the Thames barge and its present-day floating garden on the same hull, the Marlowe Wharf flats with real windows, arches, balconies and a penthouse, plane trees, dray carts, a sausage barrow, museum cases, the photographer’s plate case with a hinged lid — and prepared the third-party models so they behaved in-engine: re-skinning the horse with its 28 animations, repainting a truck as a 1926 London lorry with separate wheels. Between models I fixed what playtests turned up: shaky walking on Macs, the camera clipping into walls, people gliding instead of walking.',
      ],
      highlights: [
        'First place at Amusnet Hackathon 2.0 — 36 hours, €5,000 first prize',
        'Nineteen endings decided by cause and effect, including a secret one for changing five things in one run',
        'Shipped twice in one weekend: a Three.js browser version, then a Unity 6 port for Windows, macOS and Linux',
        'Team-made Blender models: the dock crane, the barge, the wharf buildings, carts, cases, bollards, rope and chain',
        'Third-party models prepared for the engine — fixed skinning, metric scale, 2K textures, period repaints',
        'Playtest fixes: steady 60 fps on 120 Hz Macs, camera kept out of walls, no gliding NPCs',
        'Every run ends in the Evening Lantern — your photograph on tomorrow’s front page',
      ],
      stack: ['Unity 6 (URP)', 'C#', 'Blender', 'Three.js', 'cannon-es', 'Vite'],
      media: [
        {
          src: '/media/after-the-shutter-photo.webp',
          alt: 'A sepia in-game photograph: a crowd of dockers stands on a cobbled wharf at dusk, facing a man on a crate, with warehouses and a cathedral dome behind them',
          caption: 'A photograph saved from the game — the ending where the docks never closed.',
          width: 800,
          height: 600,
        },
        {
          src: '/media/after-the-shutter-title.webp',
          alt: 'Painted title art: a time traveller in goggles and a long coat stands on a foggy Thames wharf at dusk beside a dock crane and an old plate camera on a tripod',
          caption: 'Title art, generated by the team with Higgsfield.',
          width: 1440,
          height: 814,
        },
      ],
    },
    {
      slug: 'localmind',
      // The particle shape and colour this project gets on the site (a mind that stays on the machine).
      identity: { formation: 'core', accent: '#8fb8ff' },
      title: 'LocalMind',
      year: '2026',
      status: 'In development',
      desc: 'A private, local-first AI assistant for macOS — chat, documents, vision and voice, with no cloud and no telemetry.',
      tags: ['Swift 6', 'macOS', 'Local LLMs', 'RAG'],
      repo: { url: 'https://github.com/Dizzy918/LocalMind', private: false },
      hero: 'The private AI assistant that reads your documents and remembers your conversations — without a single byte leaving your Mac.',
      overview: [
        'Plenty of apps run AI models on a Mac. LocalMind is what goes on top of them: a native Swift 6 / SwiftUI assistant layer (no Electron) that connects to whatever backend you already have — Apple Intelligence, Ollama, LM Studio, or any OpenAI-compatible server — and auto-detects whichever is running. No account, no telemetry, no cloud fallback.',
        'Drop in PDFs or point it at a folder and it answers from your documents with citations, OCR included, embedded entirely on-device. Beyond chat there are reusable specialist agents that answer in parallel, critique each other over rounds and chain into pipelines; scheduled automations that leave results waiting as unread conversations; and opt-in cross-chat memory that recalls earlier conversations, searched locally.',
        'The rest is the comfort layer: hands-free voice mode with on-device recognition and speech, a global hotkey that summons a floating bubble over any app, a Services-menu entry that sends selected text straight into a chat, conversation branching, side-by-side model comparison, and MCP tool-call approval with an audit log so the assistant never acts silently.',
      ],
      highlights: [
        'Chat with your documents: local RAG with citations and OCR, embeddings on-device',
        'Agents, teams and debate — specialists that answer in parallel and critique each other',
        'Scheduled automations that deliver results as unread conversations',
        'Opt-in cross-chat memory, embedded and searched locally',
        'Multiple backends with auto-detection — Ollama, LM Studio, Apple Intelligence',
        'MCP tool-call approval and audit trail — the AI never acts silently',
        'Menu-bar app, global hotkey bubble, full-text search, 4 export formats',
        'MIT-licensed, no telemetry, and every network call the app can make is documented',
      ],
      stack: [
        'Swift 6',
        'SwiftUI',
        'macOS 15+',
        'Ollama / LM Studio APIs',
        'Apple NaturalLanguage',
        'MCP',
      ],
    },
    {
      slug: 'pulsa',
      // The particle shape and colour this project gets on the site (sound as a landscape).
      identity: { formation: 'terrain', accent: '#7ef0c8' },
      title: 'Pulsa',
      featured: true,
      year: '2026',
      status: 'In development',
      desc: 'Sound-to-vibration accessibility app for deaf and hard-of-hearing users — on-device ML classifies ambient sound and alerts you through your watch.',
      tags: ['React Native', 'TensorFlow Lite', 'SwiftUI', 'On-device ML'],
      repo: { url: 'https://github.com/Dizzy918/Pulsa', private: false },
      hero: 'Alarms, doorbells, a crying baby, someone calling your name — Pulsa makes sure none of it goes unnoticed.',
      overview: [
        'Pulsa is a standalone Android + iOS app for deaf and hard-of-hearing users. It listens to ambient sound through the phone microphone, classifies it entirely on-device with YAMNet (a 521-class TensorFlow Lite model, with a rules-based DSP fallback on FFT heuristics), and translates what it hears into distinct vibration patterns on the wrist.',
        'Delivery to the wrist works in two tiers: a native Apple Watch app (SwiftUI) over WatchConnectivity, and high-priority notification mirroring as a universal fallback — which covers Huawei, Xiaomi, Zepp, Garmin and essentially any band that mirrors phone notifications.',
        'The watch app also runs standalone: the watch\'s own microphone feeds Apple SoundAnalysis on watchOS, so the phone can stay at home. The classifier reports the concrete sound it heard ("Smoke detector, smoke alarm · 87%") while the coarser category is what drives the vibration pattern.',
      ],
      highlights: [
        'Eight alert categories, each with its own wrist pattern — an alarm feels different from a doorbell, a baby cry arrives as a heartbeat',
        'Fully on-device ML — no cloud, no audio ever leaves the phone',
        'Native Apple Watch app (SwiftUI) with a standalone on-watch listening mode',
        'Universal fallback covers virtually any smart band via notification mirroring',
        'The 521→8 category mapping is generated from a rules file, not hand-written',
        'Background listening service that survives the app being closed',
      ],
      stack: [
        'TypeScript',
        'React Native / Expo',
        'TensorFlow Lite (YAMNet)',
        'SwiftUI',
        'watchOS',
        'Apple SoundAnalysis',
        'WatchConnectivity',
      ],
      // Screenshots go here — see "Project screenshots" in the README.
      // media: [{ src: '/media/pulsa-watch.png', alt: '…', width: 1200, height: 750 }],
      retro: [
        'A Kotlin Wear OS app shipped in v0.1 and I later removed it. Notification mirroring already reached Wear OS devices along with every other band, so the native app was a second codebase earning very little — cutting it was the right call, but I should have measured that reach before building it.',
        'The native modules (audio capture, TFLite, watch connectivity) mean Expo Go can never run this app; every contributor needs a dev build. Worth knowing on day one rather than day thirty.',
      ],
    },
    {
      slug: 'lyme',
      // The particle shape and colour this project gets on the site (a signal riding a red laser).
      identity: { formation: 'helix', accent: '#ff6b6b' },
      title: 'LYME',
      year: '2026',
      status: 'Finalist · HackTUES 12 · team project',
      desc: 'Live video transmitted over a laser beam — custom analog electronics end to end, capped with an AI security camera watching the feed.',
      tags: ['Electronics', 'Python', 'Computer Vision', 'Raspberry Pi'],
      repo: { url: 'https://github.com/Dizzy918/LYME', private: false },
      hero: 'Composite video, flying through the air on a beam of light — then analyzed in real time by AI.',
      overview: [
        'LYME (built with a team for HackTUES 12, where we made the finals) transmits live analog composite video (CVBS) through free air on a laser. A Raspberry Pi acts as the hardware DAC video source; a custom transmitter circuit — DC biasing, AC coupling, and an emitter-follower driver — modulates the laser with the video signal.',
        'On the receiving end, a reverse-biased photodiode feeds a transimpedance amplifier that reconstructs the signal, stabilized by a feedback loop. Getting the recovered video into a computer required winning "the war with impedance": a 75-ohm series terminator hack and careful sync-slicing calibration to make a cheap EasyCap USB capture card cooperate.',
        'On top of the optical link sits an AI security camera: MediaPipe detects people in the live feed in real time, Qwen2.5-VL adds contextual object recognition, and a configurable forbidden-zone intrusion guard raises alerts. It ships as a threaded Python service behind a Flask REST API, with a web UI, an on-frame HUD, snapshot persistence and push notifications over ntfy.sh — all packaged with Docker.',
      ],
      highlights: [
        'Finalist at HackTUES 12',
        'Analog TX/RX electronics designed from first principles — bias, coupling, driver, TIA',
        'Raspberry Pi repurposed as a hardware composite-video DAC (an ESP32 proof-of-concept came first)',
        '75Ω series-terminator hack to tame a stubborn USB capture card',
        'Real-time person detection with MediaPipe on the laser-delivered feed',
        'Qwen2.5-VL vision-language model for contextual object recognition',
        'Forbidden-zone intrusion guard with ntfy.sh push alerts and saved snapshots',
        'Flask REST API, web UI and HUD over a multi-threaded capture pipeline, in Docker',
      ],
      stack: [
        'Analog electronics',
        'Raspberry Pi',
        'Python',
        'MediaPipe',
        'Qwen2.5-VL',
        'Flask',
        'Docker',
      ],
      media: [
        {
          src: '/media/lyme-intrusion.webp',
          alt: 'The LYME workbench: a monitor showing the AI camera flagging an intrusion on the laser-delivered video feed, with the transmitter breadboard and Raspberry Pi on the desk',
          caption: 'The intrusion guard firing on video that arrived over the laser link.',
          width: 854,
          height: 480,
        },
      ],
      retro: [
        'Choosing analog composite video was what made the project possible in the time we had — no clock recovery, no framing, no error correction to build. It also caps the link at whatever a 1950s TV standard can carry, so there is no path from this prototype to anything higher-bandwidth without starting the receiver over.',
      ],
    },
    {
      slug: 'clearwake-routing',
      // The particle shape and colour this project gets on the site (routes around the globe).
      identity: { formation: 'planet', accent: '#5cc8ff' },
      title: 'ClearWake Routing',
      year: '2026',
      status: 'Completed · team project',
      desc: 'B2B maritime routing API — A* pathfinding over ocean graphs with dynamic no-go zones, ocean currents, and emission-aware strategies.',
      tags: ['Python', 'FastAPI', 'MongoDB', 'Docker'],
      repo: { url: 'https://github.com/Dizzy918/ClearWake-Routing', private: false },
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
        '195 unit and integration tests, with pre-commit hooks and CI/CD on every push',
        'Event system + audit log — zone changes notify every affected route',
        'Dockerized, with auto-generated OpenAPI docs',
      ],
      stack: ['Python 3.11', 'FastAPI', 'MongoDB', 'GeoJSON', 'A*', 'Docker', 'pytest', 'CI/CD'],
      media: [
        {
          src: '/media/clearwake-map.webp',
          alt: 'The ClearWake planning map: a world chart with a strategy picker offering Fastest or Eco, origin and destination fields, vessel selection, and layer toggles for zones, vessels, rain radar and ocean currents',
          caption: 'The planning map — strategy, vessel constraints and live weather layers.',
          width: 1440,
          height: 900,
        },
      ],
      retro: [
        'The land mask is a static Natural Earth GeoJSON baked into the repo. It is accurate enough for planning demo routes and completely wrong for anything a real ship would trust — a production version needs proper bathymetry and draft constraints, not just "is this pixel water".',
      ],
    },
    {
      slug: 'bean-flames',
      // The particle shape and colour this project gets on the site (embers swirling).
      identity: { formation: 'galaxy', accent: '#ff9d4d' },
      title: 'Bean Flames website',
      year: '2026',
      status: 'Shipped',
      desc: 'Production marketing site for a startup turning spent coffee grounds into heating pellets — fully prerendered and deployed on the edge.',
      tags: ['React 19', 'TanStack Start', 'Tailwind v4', 'Cloudflare'],
      repo: { url: 'https://github.com/Dizzy918/bean-flames-bg', private: false },
      // No `live` link while the domain is down: since December 2026 its
      // nameservers refuse the zone. Once it resolves again, restore
      // live: { url: 'https://beanflames.online', label: 'beanflames.online' }
      // and the address in scripts/make_cv.py.
      hero: 'A real client, a real deadline, a real website.',
      overview: [
        'Bean Flames is a Bulgarian startup out of the Teenovator programme that turns spent coffee grounds into bio-pellets for heating: circular economy, zero wood cut. I built their marketing site — the concept, product specs, production process, current partners, and a partnership contact form, in Bulgarian.',
        'It runs on TanStack Start (React 19, file-based routing) with Tailwind CSS v4, built by Vite 7 and deployed to Cloudflare Workers through the Cloudflare Vite plugin. All six routes are prerendered at build time, so every page is static HTML by the time a visitor asks for it.',
        'The component architecture is deliberately small: a reusable page-hero and a site-chrome shell carry every route, which is why a six-page site needs almost no bespoke layout code. ESLint and Prettier are wired into the build to keep it that way.',
      ],
      highlights: [
        'Full-stack React 19 on TanStack Start, with all six routes prerendered',
        'Deployed to Cloudflare Workers via the Cloudflare Vite plugin',
        'Tailwind CSS v4 with a consistent design language',
        'Two shared components — page-hero and site-chrome — carry every page',
        'Shipped for a real client with a real deadline',
      ],
      stack: [
        'TypeScript',
        'React 19',
        'TanStack Start',
        'Tailwind CSS v4',
        'Vite 7',
        'Cloudflare Workers',
      ],
      media: [
        {
          src: '/media/bean-flames-home.webp',
          alt: 'The Bean Flames home page: a dark landing page headlined "Гори кафе, не гори" beside a photo of coffee-ground pellets burning in a fireplace, with counters reading 100% coffee raw material and 0 trees felled',
          caption: 'The home page. The site is in Bulgarian — "Burn coffee, not forests".',
          width: 1440,
          height: 900,
        },
      ],
    },
    {
      slug: 'fitness-tracker',
      // The particle shape and colour this project gets on the site (laps on a loop).
      identity: { formation: 'knot', accent: '#b8f36c' },
      title: 'FitnessTracker',
      year: '2026',
      status: 'Personal project',
      desc: 'A personal training database for iOS and macOS — FIT-file import, Strava and intervals.icu sync, and real sports-science analytics, tested by 800 tests.',
      tags: ['Swift', 'SwiftUI', 'SwiftData', 'iOS + macOS'],
      repo: { url: 'https://github.com/Dizzy918/fitness-tracker', private: false },
      hero: 'The watch records. This app remembers, and does the maths.',
      overview: [
        'FitnessTracker is a native SwiftUI + SwiftData app for iOS and macOS built around one workflow: a Suunto watch records, the FIT file lands on the Mac, and the app stores and analyses it. No live GPS tracking, no accounts, no backend — drop a file or a whole folder onto the window, or point it at the folder your watch app exports to and new workouts import themselves.',
        'Imports are idempotent by design: FIT files dedupe on a content hash, so the same ride exported twice under different names is one workout, and re-scanning a folder of a hundred files imports nothing. Strava (own-app OAuth with rotating refresh tokens) and intervals.icu sync pull activities and backfill per-second streams inside the rate limits.',
        'On top sits the analysis: training load on one stress scale across every sport with fitness, fatigue and form curves; Normalized Power, Intensity Factor and TSS for rides; SWOLF for swims; Riegel race predictions; best efforts from 1 km to the marathon; a readiness score from HRV, resting heart rate and sleep; and a tap-to-build route planner with GPX export. Every formula is pinned by tests against the identity it claims — one hour at FTP is TSS 100.',
      ],
      highlights: [
        'FIT import with content-hash dedupe, drag-and-drop folders and a watched-folder auto-import',
        'Strava and intervals.icu sync with per-second stream backfill inside the rate limits',
        'Training load, fitness / fatigue / form, NP / IF / TSS, SWOLF and Riegel race predictions',
        'Readiness from HRV, resting HR and sleep, plus HealthKit import and workout write-back on iOS',
        'Route planner with path snapping, elevation profiles and GPX import / export',
        'Localised into 50 languages, light and dark, metric and imperial',
        '800 tests, including one regression test per bug found in a September 2026 audit',
      ],
      stack: ['Swift', 'SwiftUI', 'SwiftData', 'Swift Charts', 'HealthKit', 'XcodeGen'],
    },
    {
      slug: 'raisen-rover',
      // The particle shape and colour this project gets on the site (an occupancy grid).
      identity: { formation: 'blocks', accent: '#c4a6ff' },
      title: 'Raisen rover vision',
      year: '2026',
      status: 'Internship · Summer 2026',
      desc: 'Two weeks interning at Raisen: stereo camera, calibration and indoor occupancy mapping for an autonomous rover on an NVIDIA Jetson — and the fix that took the camera from 13.7 to 29.9 fps.',
      tags: ['Python', 'Jetson', 'Computer Vision', 'vSLAM'],
      repo: { url: 'https://github.com/Dizzy918/raisen-rover', private: false },
      hero: 'Teaching a rover to see in stereo — and making sure what runs on the robot is what is in the repo.',
      overview: [
        'I spent a two-week internship at Raisen working on their autonomous rover, driven by an NVIDIA Jetson with an AR0234 stereo camera. I owned its eyes: stereo calibration from a printed checkerboard, the capture tooling, depth, visual SLAM through NVIDIA cuVSLAM, and an occupancy grid that turns depth into a map of where the rover can drive.',
        'The camera could only be held by one process, so vSLAM, the occupancy grid and the live preview were each proven alone but could never run together. I merged them into a single pipeline that owns the camera once and fans frames out to every consumer, with a shared core for the sensor format, both calibrations and the frame hub.',
        'Two fixes mattered most. The auto-exposure upper clamp doubled as a frame-rate ceiling — exposure is measured in sensor row-times, so the stock limit pinned frames at 72.9 ms. Capping it at the longest exposure that fits a 30 fps period took the stream from 13.7 to 29.9 fps. And after "committed" and "running on the Jetson" drifted apart twice, deployment became a script that md5-verifies both ends and refuses to report success on a mismatch.',
      ],
      highlights: [
        'Stereo calibration of a 3840×1200 side-by-side AR0234 camera, inverted and eye-swapped',
        'One-camera pipeline: vSLAM, occupancy grid, auto-exposure and preview in one process',
        'Auto-exposure clamp fix: 13.7 → 29.9 fps, measured live',
        'Enabled the right-eye debayer so stereo consumers could subscribe at all',
        'md5-verified deploy script, because the robot silently ran stale code twice',
        '24 offline checks against real captured frames — no Jetson needed to test',
      ],
      stack: ['Python', 'NVIDIA Jetson', 'OpenCV', 'NumPy', 'cuVSLAM', 'ROS 2', 'V4L2'],
      media: [
        {
          src: '/media/raisen-rover-grid.webp',
          alt: 'Three views side by side: the rover camera low under an office table, the same view with the floor painted green, table legs and chair bases red and everything higher blue, and a fan-shaped occupancy grid with obstacles in black',
          caption:
            'From the rover itself: the camera view, the same view sorted by height (green floor, red obstacles, blue above 40 cm), and the occupancy grid built from it.',
          width: 1234,
          height: 294,
        },
      ],
    },
  ],

  // Smaller public repos, shown as a compact list under the projects.
  alsoBuilt: [
    {
      title: 'Bulgarian Quiz Night',
      year: '2026',
      desc: 'A pub-quiz room over local Wi-Fi: one laptop hosts, everyone plays on their own phone. Three files, no dependencies, server-sent events.',
      url: 'https://github.com/Dizzy918/bulgarian-quiz-night',
      tags: ['Node.js', 'SSE'],
    },
    {
      title: 'Quiz Conquest',
      year: '2026',
      desc: 'A territory-conquest quiz game in progress: Django REST Framework backend, React + Vite frontend, a 12-territory map of Bulgaria.',
      url: 'https://github.com/Dizzy918/Quiz',
      tags: ['Django', 'React'],
    },
    {
      title: 'Quadtree image compression',
      year: '2025',
      desc: 'Compresses an image by recursively splitting it into quadrants until each one is close enough to a single colour. Written in C.',
      url: 'https://github.com/Dizzy918/Quadtree-image-compression',
      tags: ['C'],
    },
  ],

  // The numbers strip on the landing page. Keep every one checkable.
  stats: [
    { value: 8, label: 'projects with case studies' },
    { value: 2, label: 'internships' },
    { value: 1000, suffix: '+', label: 'automated tests across projects' },
  ],

  // Shown as chips in the skills section — keep labels short.
  skills: [
    'TypeScript',
    'JavaScript',
    'React Native',
    'Expo',
    'Python',
    'FastAPI',
    'Machine Learning',
    'Computer Vision',
    'Swift',
    'SwiftUI',
    'Kotlin',
    'C++',
    'Unity',
    'Blender',
    'MongoDB',
    'Docker',
    'Node.js',
    'WebGL',
    'Git & CI',
  ],

  // Awards and certificates. `stat` renders a counting number; `link`
  // points at a page on the site; `press` links out to coverage.
  // `highlight` gets the animated border.
  awards: [
    {
      highlight: true,
      kicker: 'November 2026',
      title: 'Amusnet Hackathon 2.0 — first place',
      body: 'Thirty-six hours on the theme "the butterfly effect". Our team built After the Shutter, a 3D time-travel game with nineteen endings, and took first place.',
      link: { href: '/projects/after-the-shutter.html', label: 'The game →' },
      press: [AMUSNET_NEWS],
    },
    {
      kicker: 'March 2026 · HackTUES 12',
      title: 'HackTUES 12 — finalists',
      body: 'With my team we sent live video across the room on a laser beam, through analog electronics we designed ourselves, and put an AI security camera on the far end. It took us to the finals.',
      link: { href: '/projects/lyme.html', label: 'LYME →' },
    },
    {
      kicker: 'September 2026 · Youthpass',
      title: 'Beyond the Algorithm — Erasmus+ Youth Exchange',
      body: 'Ten days in Izvoare, Romania, with young people from Romania, Bulgaria and Slovakia, exploring how AI shapes everyday life — workshops, simulations, media literacy. Working language: English.',
    },
    {
      kicker: '2025 – 2026 · Certificate',
      title: 'Teenovator — startup programme',
      body: 'Completed the programme for fostering startup and entrepreneurial culture among students in Bulgaria. Bean Flames came out of it.',
      link: { href: '/projects/bean-flames.html', label: 'Bean Flames →' },
    },
    {
      kicker: 'October 2026 · EU DigComp',
      title: 'Digital competences — Level 6, Advanced',
      body: 'Advanced in all five areas of the EU Digital Competence Framework: information, communication, content creation, safety and problem solving. A self-assessment, not an exam.',
    },
  ],

  timeline: [
    {
      period: 'September 2026',
      title: 'Erasmus+ Youth Exchange — Izvoare, Romania',
      body: '“Beyond the Algorithm”: ten days on the impact of AI on everyday life, with participants from Romania, Bulgaria and Slovakia.',
    },
    {
      period: 'Summer 2026',
      title: 'Engineer Access — internship',
      body: 'A two-week internship building job-ingestion pipelines in Python — scraping public postings directly from ATS providers like Workday, no paid aggregators in the loop.',
    },
    {
      period: 'Summer 2026',
      title: 'Raisen — internship',
      body: 'A two-week internship on Raisen’s autonomous rover: calibrated its stereo camera, merged vSLAM and occupancy mapping into one pipeline on the Jetson, and doubled the camera’s frame rate.',
    },
    {
      period: 'July 2026',
      title: 'Erasmus+ exchange — Stockholm, Sweden',
      body: 'A one-week student exchange in Stockholm (1–7 July).',
    },
    {
      period: 'March 2026',
      title: 'HackTUES 12 — finalists',
      body: 'LYME: live video over a laser beam with an AI security camera on the receiving end, built with a team.',
    },
    {
      period: '2025 – 2026',
      title: 'Teenovator — startup programme',
      body: 'A year-long programme on startups and entrepreneurship. Our team’s idea, Bean Flames, got a real website — mine.',
    },
    {
      period: '2026',
      title: 'Pulsa, LocalMind, LYME & ClearWake Routing',
      body: 'A sound-to-vibration accessibility app, a local-first macOS AI assistant, laser-carried live video with an AI security camera, and a maritime route-optimization API.',
    },
    {
      period: '2022 – 2027',
      title: 'TUES — Technological School of Electronic Systems, Sofia',
      body: 'Specialized software and hardware education; now in 12th grade. My diploma project, RunSight, is a system for kinematic and telemetric running analysis. LYME and ClearWake Routing were built here.',
    },
    {
      period: 'Grades 1 – 7',
      title: '2nd School “Academician Emilian Stanev”, Sofia',
      body: 'Where it all started.',
    },
  ],

  // Short technical write-ups. Each gets a page at /notes/<slug>.html.
  // `body` entries are paragraphs; an entry shaped { h: '…' } is a
  // subheading and { code: '…' } is a preformatted block.
  notes: [
    {
      slug: 'exposure-capped-frame-rate',
      title: 'The exposure setting that capped my frame rate',
      date: '2026-12-02',
      dateLabel: 'December 2026',
      summary:
        'A rover camera stuck at 13.7 fps, a setting that said nothing about frame rate, and the deploy script I wrote after the robot ran stale code twice.',
      body: [
        'During my internship at Raisen I owned the eyes of a small autonomous rover: an NVIDIA Jetson with a stereo camera that delivers both views side by side in one 3840×1200 frame. The camera was meant to stream at 30 frames per second. It streamed at 13.7, and stayed there.',
        { h: 'The setting that was not about speed' },
        'Nothing in the configuration mentioned frame rate. What it did have was an upper limit for auto-exposure: how long the sensor may collect light for one frame when the scene is dark. That limit was 5000.',
        'The unit is the catch. Exposure on this sensor is counted in row-times — the time it takes to read one row of pixels, about 14.57 µs at full resolution. 5000 row-times is 72.9 ms, and a frame cannot finish faster than its own exposure. 1 / 0.0729 s is 13.7 frames per second. The "maximum brightness" knob was quietly a frame-rate ceiling, and once auto-exposure walked up to it the stream never recovered.',
        {
          code: `# 30 fps leaves 33.3 ms per frame.
# 33.3 ms / 14.57 µs per row ≈ 2290 row-times.
auto_exposure_max: 2290`,
        },
        'Capping exposure at the longest value that still fits a 30 fps frame period took the measured stream from 13.7 to 29.9 fps. In bright light the change does nothing, because exposure never gets near either limit — which is exactly why the problem hid during daytime testing and only showed up indoors.',
        { h: '"Committed" is not "running"' },
        'The second lesson was less technical and cost more time. Twice, a fix was committed to the repository and never actually copied to the Jetson. One of those was a gyro gate in the heading filter: the repo said the filter was gated, the robot ran the ungated version for days, and nobody could tell from the code. I found it by grepping the file on the robot itself and getting zero matches.',
        'So deployment became a script that copies every file, computes an md5 on both ends, and refuses to report success on any mismatch.',
        'Both bugs had the same shape: the thing you look at (a config value, a git log) describes something slightly different from what the machine is actually doing. Now I check the machine.',
      ],
    },
    {
      slug: 'a-game-in-36-hours',
      title: 'Building a game in 36 hours, twice',
      date: '2026-12-02',
      dateLabel: 'December 2026',
      press: [AMUSNET_NEWS],
      summary:
        'How a team of four shipped a browser game and then a Unity port of it in one hackathon weekend — and won Amusnet Hackathon 2.0.',
      body: [
        'Amusnet Hackathon 2.0 gave us 36 hours and one theme: the butterfly effect. Our answer was After the Shutter — sixty seconds on a foggy London wharf in 1926, one photograph, and a present day that changes depending on what you did. We were four people; my job was the world itself, in Blender.',
        { h: 'A plan with two fixed points' },
        'Before writing any code the team agreed on a build plan with exactly two deadlines that could not move: a grey-box milestone on Saturday evening, where the whole game is playable start to finish with placeholder boxes, and a feature freeze at 07:00 on Sunday. Everything else could slip, as long as it slipped by cutting from its own "nice to have" list rather than eating the next phase.',
        'That rule mattered more than any technical choice. The first version — Three.js and cannon-es, running in the browser — had all twelve endings working as grey boxes before anything looked good. Only then did models replace boxes.',
        { h: 'Then we did it again in Unity' },
        'With the browser game working, we ported it to Unity 6 for a desktop build that could look more real. The port grew to nineteen endings and shipped for Windows, macOS and Linux with gamepad support.',
        { h: 'What a 3D modeller fixes at 3 a.m.' },
        'My models were the set: the 1926 dock crane whose hook hangs over the crate in front of the photographer, the Thames barge and its present-day floating garden built on the same hull, the wharf buildings, carts, a sausage barrow, museum display cases. Bought-in models needed work too — a horse re-skinned so its 28 animations played correctly, a truck repainted as a 1926 London lorry with wheels that could turn.',
        "The less glamorous work was playtesting. On Macs with 120 Hz screens walking looked shaky, because the game was not syncing to the display; turning vSync on gave a steady 60. The camera could slide into walls. People in the crowd glided instead of walking. Writing PlayMode tests for the boats and the lorry also turned up two real crashes that only happened when a scene was reloaded — the kind of bug that would have appeared during the judges' demo and nowhere else.",
        'We won. The thing I would keep from the weekend is not a technique but the plan: decide in advance what must be true at which hour, and protect those hours from everything else.',
      ],
    },
    {
      slug: 'tests-for-training-maths',
      title: 'Testing training maths against its own definitions',
      date: '2026-12-02',
      dateLabel: 'December 2026',
      summary:
        'FitnessTracker has 800 tests. The useful ones do not check outputs I computed by hand — they check identities the formulas promise.',
      body: [
        'FitnessTracker is my personal training database for iOS and macOS. It imports workouts from a watch, syncs Strava and intervals.icu, and computes the numbers endurance athletes use: training stress, fitness and fatigue curves, normalized power, race predictions.',
        'Formulas like these are easy to get subtly wrong and hard to notice, because the output is always a plausible-looking number. A test that says "this ride should score 87.3" only proves the code agrees with whatever I calculated by hand — possibly with the same mistake.',
        { h: 'Test the promise, not the number' },
        'Most of these metrics come with identities built into their definitions. One hour at your threshold power is, by definition, a training stress score of exactly 100. Stress grows with the square of intensity. If you train at the same daily load forever, your fitness curve converges on that load. Those statements are true regardless of any particular workout, so they make good tests:',
        {
          code: `// One hour exactly at FTP should be IF 1.0 and TSS ~100 by definition.
XCTAssertEqual(try XCTUnwrap(summary.trainingStressScore), 100, accuracy: 3)`,
        },
        'A bug in the formula almost always breaks an identity like that, and the test explains itself when it fails.',
        { h: 'Round trips and regressions' },
        'The other big group is round trips: encode a workout as a FIT file, decode it, and check that nothing changed. Export a route as GPX and parse it back. If both directions are mine, the pair has to agree with itself.',
        "And after an audit in September 2026, every bug that turned up got exactly one regression test in its own file, named for what broke. The file reads like a history of the app's mistakes, and none of them has come back.",
        'One thing the tests deliberately do not claim: the screen-render tests prove a view draws without crashing, not that it shows the right content, because on macOS the renderer returns a blank image for navigation stacks either way. Writing down what a test does not prove turned out to be as useful as the test.',
      ],
    },
    {
      slug: 'video-over-a-laser',
      title: 'The war with impedance',
      date: '2026-04-12',
      dateLabel: 'April 2026',
      summary:
        'Getting analog video off a laser beam and into a computer took one resistor, and about two weeks of not knowing that.',
      body: [
        'The hard part of sending video over a laser is not the laser. It is the last ten centimetres, where a signal you have carefully reconstructed from photons has to convince a cheap USB capture card that it is looking at real television.',
        { h: 'Why analog at all' },
        'The obvious plan is digital: encode frames, send bits, decode. The obvious plan also means building clock recovery, framing and error correction before you can see a single picture, and we had weeks, not months.',
        'Analog composite video (CVBS) moves all of that into a standard that was finished decades before any of us was born. Brightness, sync and colour are already multiplexed into one wire, and every capture device on earth knows how to read it. The cost is that the standard also caps you at exactly what 1950s television needed — but a working prototype beats an elegant one that never shows a picture.',
        { h: 'The transmitter' },
        'You cannot wire a video output straight to a laser diode. Video swings around zero volts and a laser only emits in one direction, so half your picture would simply not exist. Three stages fix it: a DC bias that lifts the whole signal into the region where the laser actually emits, AC coupling so the video rides on top of that bias without fighting it, and an emitter-follower to supply the current the signal itself cannot.',
        { h: 'The receiver' },
        'A reverse-biased photodiode produces current, not voltage, and very little of it. A transimpedance amplifier converts that current into a voltage large enough to be video again, with a feedback loop keeping it stable rather than oscillating.',
        'At this point an oscilloscope showed a signal that looked, to a human, exactly like composite video. The capture card disagreed.',
        { h: 'One resistor' },
        'Composite video assumes a 75-ohm world. Our reconstructed signal was arriving at the wrong impedance, so the capture card saw levels it could not slice into sync pulses, and produced rolling nonsense. A 75-ohm series terminator, plus calibrating where the sync slicer decided a pulse had begun, was the entire fix.',
        'The lesson I keep: the analog chain does not fail loudly. Every stage produced something that looked plausible on a scope, and the system stayed broken until the one stage that was quietly wrong got fixed. Being able to see a signal is not the same as it being correct.',
      ],
    },
    {
      slug: 'on-device-sound',
      title: 'Why Pulsa never sends your audio anywhere',
      date: '2026-05-20',
      dateLabel: 'May 2026',
      summary:
        'An accessibility app that listens to your home all day has exactly one acceptable place to do the listening.',
      body: [
        'Pulsa turns ambient sound into vibration on the wrist, so a deaf or hard-of-hearing user notices the alarm, the doorbell, the baby. To do that it has to listen continuously, in the places people actually live.',
        "That single sentence settles the architecture. An app that streams a live microphone feed from someone's kitchen to a server is not an accessibility tool, it is a surveillance device with a helpful feature. Everything runs on the phone.",
        { h: 'What on-device costs you' },
        'The classifier is YAMNet, a TensorFlow Lite model with 521 sound classes, running on the phone with a rules-based DSP fallback built on FFT heuristics for when the model is unavailable. Nothing about that is free: the model has to be small enough to run continuously without cooking the battery, and there is no option to quietly improve it with a bigger server-side version later.',
        "You also inherit the model's vocabulary. YAMNet has 521 classes and a wrist has, realistically, about eight distinguishable vibration patterns before they blur into each other.",
        { h: 'The 521 to 8 problem' },
        'The mapping from classes to alert categories is generated from a rules file rather than typed out by hand. That sounds like a small thing and it is the difference between a mapping you can reason about and 521 lines nobody will ever re-read.',
        'The categories are chosen by urgency, not by acoustics. Alarm, siren, smoke detector and car horn all become one high-urgency pattern because the correct human response to all four is the same: look up now. A baby cry gets its own heartbeat pattern. Speech and music get gentle ones, because they are information, not emergencies.',
        'The interface then shows both layers: the concrete classification with its confidence, and the coarse category the wrist actually felt. "Smoke detector, smoke alarm · 87%" tells you why your wrist just did that.',
        { h: 'The tier I deleted' },
        'The first version had a native Kotlin app for Wear OS alongside the Apple Watch one. It worked. I removed it, because high-priority notification mirroring already reached Wear OS watches — along with Huawei, Xiaomi, Zepp, Garmin and essentially anything that mirrors phone notifications — and a second native codebase was a lot of surface area for a tier that was already covered.',
        'Deleting working code you wrote is not fun. It is usually correct.',
      ],
    },
    {
      slug: 'a-star-at-sea',
      title: 'The heuristic that lied',
      date: '2026-06-08',
      dateLabel: 'June 2026',
      summary:
        'Ocean currents made my A* heuristic optimistic in the wrong direction, and my zone checks were hitting the database eight thousand times per route.',
      body: [
        'ClearWake computes optimal sea routes: A* over a graph of ocean waypoints, avoiding protected zones, optionally riding favourable currents. Two problems in it were more interesting than the pathfinding itself.',
        { h: 'A* is only optimal if your heuristic under-estimates' },
        'A* guarantees the shortest path on one condition: the heuristic must never over-estimate the remaining cost. Great-circle distance to the destination is the textbook choice for maps, because nothing can be shorter than a straight line. Admissible, provably optimal, done.',
        'Then I added ocean currents. A favourable current makes an edge *cheaper* to traverse than its physical length — in our model, down to half. Suddenly the straight-line distance is no longer a lower bound on cost: the true remaining cost can be half of it. The heuristic over-estimates, admissibility breaks, and A* quietly starts returning paths that are not optimal.',
        'Quietly is the problem. Nothing crashes. You get a route, it looks like a route, and it is simply not the best one. The fix is one line — scale the heuristic by the largest discount any edge can receive, so it is a lower bound again:',
        {
          code: `# effective_weight() can discount an edge to 0.5x its haversine
# length, so the plain haversine heuristic would over-estimate and
# break admissibility; scale it down to the minimum possible cost.
h_scale = 0.5 if use_current_weights else 1.0`,
        },
        'The lesson is not about currents. It is that A* has a correctness precondition which lives in your cost function, not in your search code — so changing how edges are priced can silently invalidate a search you wrote weeks earlier and never touched.',
        { h: 'Eight thousand queries to plan one route' },
        'The eco strategy avoids restricted zones. Zones live in MongoDB as GeoJSON polygons with a 2dsphere index, and asking "does this edge cross a closed zone?" is a `$geoIntersects` query.',
        'The obvious implementation checks every edge in the graph before searching. That is around eight thousand round trips to the database to plan a single route, and it took minutes.',
        'But A* does not look at every edge — that is the entire point of it. It explores a small envelope around the promising direction and never touches the rest of the graph. So the check moved inside the search: an edge is tested against the database only when A* actually tries to expand it.',
        'That drops it to roughly fifty to a hundred queries per route, and the runtime from minutes to under a second. Same answer, two orders of magnitude less work — purely from asking the question later.',
        'It generalises: when an expensive predicate is filtering a search, pushing it into the search almost always beats precomputing it, because a good search algorithm is already spending its life avoiding most of the space.',
      ],
    },
  ],

  // Visitor stats with GoatCounter (free, no cookies, no personal data).
  // Sign up at goatcounter.com, then put your site code here — e.g. 'rslavov'
  // for rslavov.goatcounter.com. Empty means no analytics script at all.
  analytics: { goatcounter: 'xxdizzy' },

  contact: {
    email: 'radoslav.s.slavov@gmail.com',
    socials: [
      { label: 'GitHub', url: 'https://github.com/Dizzy918' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/radoslav-slavov-384a323ba/' },
    ],
  },
};
