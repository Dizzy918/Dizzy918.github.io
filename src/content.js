// ============================================================
// All site text lives here. Edit this file to update the site —
// you never need to touch the 3D code.
// ============================================================

export const content = {
  name: 'Radoslav Slavov',
  tagline: 'Software developer building apps that listen, learn, and feel alive.',

  about: [
    "I'm Radoslav — a software developer with a soft spot for projects where code meets the physical world: sound, sensors, and the screens people carry with them. Right now I'm building Tactiq, an app that uses on-device machine learning to recognize the sounds around you.",
    'Currently on an Erasmus exchange, collecting stamps in my passport and bugs in my backlog. Edit this paragraph to tell your own story — where you study, what drives you, and what you want to build next.',
  ],

  projects: [
    {
      title: 'Tactiq',
      featured: true,
      desc: 'A mobile app that listens to the world for you — on-device machine learning (YAMNet) classifies ambient sounds in real time and pushes instant alerts to your smartwatch.',
      tags: ['React Native', 'Expo', 'TensorFlow', 'Smartwatch'],
      link: null,
    },
    {
      title: 'Project Nova',
      desc: 'Placeholder — your next big thing. Describe the problem it solves and what makes it interesting to build.',
      tags: ['Tag one', 'Tag two'],
      link: null,
    },
    {
      title: 'Project Orbit',
      desc: 'Placeholder — an experiment, hackathon build, or open-source contribution worth showing off.',
      tags: ['Tag one', 'Tag two'],
      link: null,
    },
  ],

  // Shown both as chips and as the 3D constellation — keep labels short.
  skills: [
    'TypeScript', 'JavaScript', 'React Native', 'Expo',
    'Python', 'Machine Learning', 'Node.js', 'Three.js',
    'SQL', 'Git & CI', 'REST APIs', 'UI / UX',
  ],

  timeline: [
    {
      period: '2026',
      title: 'Tactiq — real-time sound classifier',
      body: 'Designing and building an on-device ML app with phone + smartwatch delivery, from prototype to product.',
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
    {
      period: '20XX',
      title: 'First lines of code',
      body: 'Placeholder — how you got started, and the first thing you ever built.',
    },
  ],

  contact: {
    email: 'radoslav.s.slavov@gmail.com',
    socials: [
      { label: 'GitHub', url: 'https://github.com/your-handle' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/your-handle' },
    ],
  },
};
