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
// Optional per-project fields:
//   live:  { url, label }   a link to the running thing
//   retro: [ 'string', … ]  "what I'd do differently" bullets
//   media: [{ src: '/media/pulsa-watch.png', alt: 'Pulsa on Apple Watch', caption: 'optional' }]
//          drop the files in public/media/ — see README
// ============================================================

export const content = {
  name: 'Radoslav Slavov',
  role: 'Software developer',
  tagline: 'Building apps that listen, learn, and feel alive.',
  // Every canonical/OG URL and the sitemap are built from this. Moving the
  // site to another domain is this one line.
  site: 'https://radoslav.dev',
  description:
    'Portfolio of Radoslav Slavov — software developer building apps that listen, learn, and feel alive.',
  ogDescription:
    'Software developer building apps that listen, learn, and feel alive. Pulsa, LocalMind, LYME and more.',
  school: 'Technological School of Electronic Systems (TUES), Sofia',
  // Shown in the footer. Keep it true — it is a claim like any other.
  colophon: 'Hand-written WebGL, no framework',

  about: [
    "I'm Radoslav — a software developer with a soft spot for projects where code meets the physical world: sound, sensors, lasers, and the screens people carry with them. Right now I'm building Pulsa, an app that turns the sounds around you into vibration on the wrist for deaf and hard-of-hearing users.",
    'I study at TUES — the Technological School of Electronic Systems in Sofia (class of 2027). This summer I interned at Engineer Access, building Python pipelines that ingest job postings straight from ATS providers, and spent a week in Stockholm on an Erasmus+ exchange — collecting stamps in my passport and bugs in my backlog.',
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
      title: 'Pulsa',
      featured: true,
      year: '2026',
      status: 'In development',
      desc: 'Sound-to-vibration accessibility app for deaf and hard-of-hearing users — on-device ML classifies ambient sound and alerts you through your watch.',
      tags: ['React Native', 'TensorFlow Lite', 'SwiftUI', 'On-device ML'],
      repo: { url: 'https://github.com/Dizzy918/Pulsa', private: true },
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
        'On top of the optical link sits an AI security camera: MediaPipe detects people in the live feed in real time, Qwen2.5-VL adds contextual object recognition, and a configurable forbidden-zone intrusion guard raises alerts. It ships as a threaded Python service behind a Flask REST API, with a web UI, an on-frame HUD, snapshot persistence and push notifications over ntfy.sh — all packaged with Docker.',
      ],
      highlights: [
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
      title: 'Bean Flames website',
      year: '2026',
      status: 'Shipped · live',
      desc: 'Production marketing site for a startup turning spent coffee grounds into heating pellets — fully prerendered and deployed on the edge.',
      tags: ['React 19', 'TanStack Start', 'Tailwind v4', 'Cloudflare'],
      repo: { url: 'https://github.com/Dizzy918/bean-flames-bg', private: false },
      live: { url: 'https://beanflames.online', label: 'beanflames.online' },
      hero: 'A real client, a real deadline, a real website — and it is still up.',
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
        'Shipped for a real client with a real deadline, and still serving traffic',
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
    'Swift',
    'Kotlin',
    'C++',
    'MongoDB',
    'Docker',
    'Node.js',
    'WebGL',
    'Git & CI',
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

  // Short technical write-ups. Each gets a page at /notes/<slug>.html.
  // `body` entries are paragraphs; an entry shaped { h: '…' } is a
  // subheading and { code: '…' } is a preformatted block.
  notes: [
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

  contact: {
    email: 'radoslav.s.slavov@gmail.com',
    socials: [
      { label: 'GitHub', url: 'https://github.com/Dizzy918' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/radoslav-slavov-384a323ba/' },
    ],
  },
};
