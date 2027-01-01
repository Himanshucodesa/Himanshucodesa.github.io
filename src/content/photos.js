// Web copies live in public/photos/portraits and public/photos/events
// (originals stay in ~/Documents/Mywebsite/photos). Photos appear in the
// order listed here.
// objectPosition sets the focus point when a photo is cropped.

export const categories = ['Portraits', 'Events']

export const photos = [
  { id: 'portrait-03', category: 'Portraits', src: 'photos/portraits/portrait-03.jpg', width: 1600, height: 2000, objectPosition: '50% 30%',
    title: 'A woman with curly hair and red headphones, resting her face on her hand' },
  { id: 'portrait-04', category: 'Portraits', src: 'photos/portraits/portrait-04.jpg', width: 1500, height: 2000, objectPosition: '50% 40%',
    title: 'A smiling baby crawling towards the camera in a pink outfit' },
  { id: 'portrait-10', category: 'Portraits', src: 'photos/portraits/portrait-10.jpg', width: 1333, height: 2000, objectPosition: '50% 30%',
    title: 'A man in a grey cardigan posing on an old brick wall in autumn' },
  { id: 'portrait-09', category: 'Portraits', src: 'photos/portraits/portrait-09.jpg', width: 1336, height: 2000, objectPosition: '50% 30%',
    title: 'Parents lifting their baby up between them in a studio' },
  { id: 'portrait-13', category: 'Portraits', src: 'photos/portraits/portrait-13.jpg', width: 1600, height: 2000, objectPosition: '50% 30%',
    title: 'A couple sitting close together, smiling in a studio portrait' },
  { id: 'portrait-02', category: 'Portraits', src: 'photos/portraits/portrait-02.jpg', width: 1600, height: 2000, objectPosition: '50% 30%',
    title: 'A woman dressed as a blue-haired elf in a garden' },
  { id: 'portrait-06', category: 'Portraits', src: 'photos/portraits/portrait-06.jpg', width: 2000, height: 1333, objectPosition: '35% 50%',
    title: 'A baby lying on a soft blanket, looking up curiously' },
  { id: 'portrait-11', category: 'Portraits', src: 'photos/portraits/portrait-11.jpg', width: 1333, height: 2000, objectPosition: '50% 25%',
    title: 'A woman in a black blazer against a dark background' },
  { id: 'portrait-07', category: 'Portraits', src: 'photos/portraits/portrait-07.jpg', width: 1333, height: 2000, objectPosition: '50% 35%',
    title: 'A laughing baby in a pumpkin costume surrounded by autumn leaves' },
  { id: 'portrait-05', category: 'Portraits', src: 'photos/portraits/portrait-05.jpg', width: 2000, height: 1332, objectPosition: '50% 40%',
    title: 'A baby in a chef hat at a bakery-themed milestone shoot' },
  { id: 'portrait-01', category: 'Portraits', src: 'photos/portraits/portrait-01.jpg', width: 1600, height: 2000, objectPosition: '60% 30%',
    title: 'A festival performer in a mirrored helmet spreading iridescent wings' },
  { id: 'portrait-08', category: 'Portraits', src: 'photos/portraits/portrait-08.jpg', width: 2000, height: 2000, objectPosition: '45% 45%',
    title: 'A baby in a pumpkin costume reaching for a golden number 6 balloon' },
  { id: 'portrait-12', category: 'Portraits', src: 'photos/portraits/portrait-12.jpg', width: 2000, height: 1333, objectPosition: '45% 45%',
    title: 'A baby lying among bread and a Zara Bakery sign, seen from above' },
  { id: 'event-06', category: 'Events', src: 'photos/events/event-06.jpg', width: 1333, height: 2000, objectPosition: '50% 30%',
    title: 'Dancers lined up behind one another, arms spread like a goddess, at a Diwali festival' },
  { id: 'event-01', category: 'Events', src: 'photos/events/event-01.jpg', width: 1804, height: 2000, objectPosition: '50% 40%',
    title: 'A group of young dancers performing on stage in sequinned costumes' },
  { id: 'event-07', category: 'Events', src: 'photos/events/event-07.jpg', width: 1333, height: 2000, objectPosition: '50% 30%',
    title: 'A smiling woman in a pink skirt and embroidered dupatta on a city street at dusk' },
  { id: 'event-02', category: 'Events', src: 'photos/events/event-02.jpg', width: 2000, height: 2000, objectPosition: '45% 30%',
    title: 'A smiling dancer in a saree performing a classical dance pose' },
  { id: 'event-05', category: 'Events', src: 'photos/events/event-05.jpg', width: 1333, height: 2000, objectPosition: '50% 35%',
    title: 'A laughing dancer in a black top and golden dupatta striking a pose on stage' },
  { id: 'event-03', category: 'Events', src: 'photos/events/event-03.jpg', width: 1587, height: 2000, objectPosition: '45% 30%',
    title: 'A woman in traditional dress carrying a basket of flowers at night' },
  { id: 'event-04', category: 'Events', src: 'photos/events/event-04.jpg', width: 1600, height: 2000, objectPosition: '45% 30%',
    title: 'A dancer with bangles and a red scarf smiling on an outdoor stage' },
  { id: 'event-08', category: 'Events', src: 'photos/events/event-08.jpg', width: 1333, height: 2000, objectPosition: '50% 30%',
    title: 'A woman in a cream outfit touching her hair, lit by warm evening street lights' },
].map((photo) => ({ ...photo, alt: photo.title }))

// Opening "viewfinder": your photos, seen through a camera. List photo ids
// in order. `face` is where the focus square locks on, as fractions of the
// photo's width and height (0–1). `settings` are the readouts shown.
const viewfinderShots = [
  { id: 'portrait-06', face: [0.31, 0.3], settings: { aperture: 'f/2.0', shutter: '1/250', iso: 'ISO 200' } },
  { id: 'event-06', face: [0.47, 0.31], settings: { aperture: 'f/2.8', shutter: '1/320', iso: 'ISO 1600' } },
  { id: 'portrait-09', face: [0.33, 0.17], settings: { aperture: 'f/2.8', shutter: '1/200', iso: 'ISO 100' } },
  { id: 'event-02', face: [0.47, 0.28], settings: { aperture: 'f/1.8', shutter: '1/400', iso: 'ISO 1250' } },
  { id: 'portrait-10', face: [0.39, 0.125], settings: { aperture: 'f/1.8', shutter: '1/500', iso: 'ISO 200' } },
  { id: 'portrait-13', face: [0.51, 0.27], settings: { aperture: 'f/2.2', shutter: '1/160', iso: 'ISO 100' } },
  { id: 'event-07', face: [0.53, 0.2], settings: { aperture: 'f/1.4', shutter: '1/125', iso: 'ISO 800' } },
  { id: 'portrait-05', face: [0.55, 0.22], settings: { aperture: 'f/4.0', shutter: '1/200', iso: 'ISO 100' } },
]
export const viewfinderPhotos = viewfinderShots
  .map(({ id, face, settings }) => {
    const photo = photos.find((p) => p.id === id)
    return photo && { ...photo, face, settings }
  })
  .filter(Boolean)
export const heroPhoto = viewfinderPhotos[0] ?? photos[0]

// One homepage chapter per category, shown in this order.
export const photoChapters = [
  { category: 'Portraits', heading: 'Faces, families, and first moments.', introduction: 'Fashion and brand portraits, babies, families, and the moments in between.' },
  { category: 'Events', heading: 'Feel the rhythm. Keep the moment.', introduction: 'Dance performances, celebrations, and the energy that fills the room.' },
].map((chapter) => {
  const collection = photos.filter((photo) => photo.category === chapter.category)
  return { ...chapter, photos: collection, cover: collection.find((photo) => photo.featured) ?? collection[0] ?? heroPhoto }
})

export const featuredPhotos = photos.some((photo) => photo.featured)
  ? photos.filter((photo) => photo.featured)
  : photos
