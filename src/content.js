// ============================================================
// All site text lives here. Edit this file to update the site —
// you never need to touch the 3D code.
// Each project with a `slug` gets a standalone page at /projects/<slug>.html
// ============================================================

export const content = {
  name: 'Radoslav Slavov',
  tagline: 'Software developer building apps that listen, learn, and feel alive.',

  about: [
    "I'm Radoslav — a software developer with a soft spot for projects where code meets the physical world: sound, sensors, lasers, and the screens people carry with them. Right now I'm building Pulsa, an app that turns the sounds around you into vibration on the wrist for deaf and hard-of-hearing users.",
    'Currently on an Erasmus exchange, collecting stamps in my passport and bugs in my backlog. Edit this paragraph to tell your own story — where you study, what drives you, and what you want to build next.',
  ],

  projects: [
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
    {
      slug: 'quadtree',
      title: 'Quadtree Image Compression',
      year: '2025',
      status: 'Completed',
      desc: 'Lossy image compression written from scratch in C++ — recursive quadtree subdivision trades detail for size.',
      tags: ['C++', 'Algorithms', 'Data structures'],
      repo: { url: 'https://github.com/Dizzy918/Quadtree-image-compression', private: false },
      hero: 'How much of an image can you throw away before anyone notices? A quadtree knows.',
      overview: [
        'A from-scratch implementation of quadtree-based lossy image compression in C++. The program reads an input image and recursively subdivides it into quadrants: regions whose color variance stays under an error threshold collapse into a single leaf, while detailed regions keep splitting.',
        'The result is a spatial tree that spends storage where the image has detail and almost nothing where it does not — a hands-on exploration of recursive data structures, image representation, and the quality-versus-size trade-off that underlies every lossy codec.',
      ],
      highlights: [
        'Recursive spatial subdivision with a tunable error threshold',
        'Pure C/C++ — no image-processing libraries doing the heavy lifting',
        'Visualizes the quality-vs-compression trade-off directly in the output',
      ],
      stack: ['C++', 'C'],
    },
  ],

  // Shown both as chips and as the 3D constellation — keep labels short.
  skills: [
    'TypeScript', 'JavaScript', 'React Native', 'Expo',
    'Python', 'Machine Learning', 'Swift', 'Kotlin',
    'C++', 'Node.js', 'Three.js', 'Git & CI',
  ],

  timeline: [
    {
      period: '2026',
      title: 'Pulsa — sound-to-vibration accessibility app',
      body: 'Designing and building an on-device ML app with phone + smartwatch delivery, from prototype to product.',
    },
    {
      period: '2026',
      title: 'LocalMind & LYME',
      body: 'A local-first macOS AI assistant, and a laser that carries live video into an AI security camera.',
    },
    {
      period: '2025 – 2026',
      title: 'Erasmus exchange',
      body: 'Studying abroad — replace with your university, city, and what you focused on.',
    },
    {
      period: '20XX – 20XX',
      title: 'Your degree / school',
      body: 'Placeholder — add your studies, thesis topic, or favorite courses here.',
    },
  ],

  contact: {
    email: 'radoslav.s.slavov@gmail.com',
    socials: [
      { label: 'GitHub', url: 'https://github.com/Dizzy918' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/your-handle' },
    ],
  },
};
