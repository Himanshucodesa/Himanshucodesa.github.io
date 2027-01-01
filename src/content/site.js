// ─────────────────────────────────────────────────────────────
// Site-wide settings. Edit this file to change text, links, and
// navigation — no component code needs to change.
// ─────────────────────────────────────────────────────────────
const brandWords = ['Frame', 'the', 'Portraits']
const brand = brandWords.join(' ')

export const site = {
  name: brand,
  brand,
  brandWords,
  acronym: brandWords.map((word) => word[0]).join('').toLowerCase(),
  url: 'https://www.frametheportraits.com/',
  description: `${brand} — Portrait and event photography: adult portraits, baby portraits, and dance events.`,
  tagline: 'Portraits with feeling. Events with life.',
  // Add confirmed contact details here; empty values stay out of the UI.
  email: 'info@frametheportraits.com',
  // Digits only, with country code, for tel: and wa.me links.
  phone: '31641793560',
  phoneDisplay: '+31 6 4179 3560',
  instagram: 'frametheportraits',
  kvk: '42218076', // Chamber of Commerce (KvK) registration number
  locations: ['Netherlands', 'Germany', 'Belgium'],

  nav: [
    { label: 'Portfolio', to: '/portfolio' },
    { label: 'Services', to: '/services' },
    { label: 'My story', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],

  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/frametheportraits/' },
    { label: 'WhatsApp', href: 'https://wa.me/31641793560' },
  ],

  home: {
    heading: 'People. Presence. A moment kept.',
    galleryLink: 'Stay a little longer',
    introduction: 'A portrait that feels like you. The smallest expressions of a baby. A dancer caught between two steps. These are the stories I photograph.',
  },

  gallery: {
    emptyMessage: 'A new selection of portraits and event stories is on its way.',
    heading: 'Faces, first moments, and the stage.',
    introduction: 'Explore adult portraits, baby portraits, and dance events. Different stories, the same attention to the person in the frame.',
  },

  contact: {
    heading: 'Get in touch',
    introduction: 'Planning a portrait session, photographs of your baby, or a dance event? Tell me what you have in mind and the moments you want to remember.',
  },

  // Packages and prices from the Frame the Portraits price list.
  services: {
    heading: 'Capturing emotions. Preserving memories.',
    subjects: ['Individual', 'Couples', 'Maternity', 'Baby', 'Family'],
    packages: [
      {
        name: 'Essential', price: '€99',
        features: ['30-minute session', '5 edited photos', '1 outfit', '1 location'],
        bestFor: 'Individual & profile portraits.',
      },
      {
        name: 'Signature', price: '€199', highlight: true,
        features: ['60-minute session', '15 edited photos', 'Up to 2 outfits', '1 location', 'Posing & styling guidance'],
        bestFor: 'Couples, maternity & baby.',
      },
      {
        name: 'Premium', price: '€299',
        features: ['120-minute session', '25 edited photos', 'Up to 3 outfits', 'Up to 2 nearby locations', 'Creative posing & styling guidance'],
        bestFor: 'Families & special milestones.',
      },
    ],
    included: 'All packages include professionally edited, high-resolution photographs and a private online gallery.',
    addOnsHeading: 'Enhance your experience',
    addOns: [
      { name: 'Extra edited photo', price: '€10' },
      { name: 'Extra 30 minutes', price: '€50' },
      { name: '30-second cinematic reel', price: '€50*' },
      { name: 'Premium photo album', price: 'On request' },
    ],
    addOnsNote: '*The cinematic reel requires additional session time.',
    closingHeading: "Let's capture your story.",
    closingNotes: [
      'Based in Hilversum | Available across the Netherlands',
      'Outdoor & at-home sessions available.',
      'Travel and studio rental charges may apply.',
    ],
  },

  about: {
    note: 'The shutter closes. The story stays.',
    heading: 'It started with a bird.',
    paragraphs: [
      'My photography began with birds. Watching, waiting, learning to notice the smallest movement. That was where I first learned patience, and how much a change in light can change a photograph.',
      'From birds, I moved to the streets. The subjects changed, but the curiosity stayed: a passing expression, an unexpected gesture, a story unfolding in a fraction of a second.',
      'Today, I bring that same attention to people. I photograph adult portraits, babies, and dance events, from a quiet expression to the energy of a performance. The thread through it all is the same: notice what matters, and be ready when it happens.',
    ],
    // Path inside /public, or a full URL
    portrait: 'photos/portrait-with-camera-edit.jpg',
  },
}
