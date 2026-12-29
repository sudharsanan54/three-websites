export const LANGS = ["en", "ta"] as const;
export type Lang = (typeof LANGS)[number];
export type Text = Record<Lang, string>;

export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);

export const ui = {
  name: { en: "Namma Trichy", ta: "நம்ம திருச்சி" },
  skip: { en: "Skip to content", ta: "உள்ளடக்கத்திற்குச் செல்" },
  map: { en: "Map of places", ta: "இடங்களின் வரைபடம்" },
  places: { en: "Places", ta: "இடங்கள்" },
  timeline: { en: "Timeline", ta: "காலவரிசை" },
  myDay: { en: "My day", ta: "என் நாள்" },
  now: { en: "in Trichy right now", ta: "திருச்சியில் இப்போது" },
  pause: { en: "Pause motion", ta: "அசைவை நிறுத்து" },
  play: { en: "Play motion", ta: "அசைவைத் தொடங்கு" },
  tagline: {
    en: "Rock, river and temple towns. Pick a place and see where each fact comes from.",
    ta: "பாறை, ஆறு, கோயில் நகரங்கள். ஓர் இடத்தைத் தேர்ந்தெடுங்கள்; ஒவ்வொரு தகவலின் ஆதாரத்தையும் பாருங்கள்.",
  },
  all: { en: "All", ta: "அனைத்தும்" },
  filter: { en: "Show", ta: "காட்டு" },
  search: { en: "Search places", ta: "இடங்களைத் தேடு" },
  noMatch: { en: "No place matches. Clear the search or choose All.", ta: "பொருந்தும் இடம் இல்லை. தேடலை அழிக்கவும் அல்லது அனைத்தும் என்பதைத் தேர்ந்தெடுக்கவும்." },
  read: { en: "Read more", ta: "மேலும் படிக்க" },
  add: { en: "Add to my day", ta: "என் நாளில் சேர்" },
  remove: { en: "Remove from my day", ta: "என் நாளிலிருந்து நீக்கு" },
  directions: { en: "Directions", ta: "வழி காட்டு" },
  directionsNote: { en: "Opens Google Maps", ta: "Google Maps-இல் திறக்கும்" },
  known: { en: "What the sources say", ta: "ஆதாரங்கள் கூறுவது" },
  source: { en: "Source", ta: "ஆதாரம்" },
  position: { en: "Map position", ta: "வரைபட இருப்பிடம்" },
  nearby: { en: "Nearest places", ta: "அருகிலுள்ள இடங்கள்" },
  tradition: { en: "Tradition", ta: "மரபு" },
  disputed: { en: "Sources disagree", ta: "ஆதாரங்கள் முரண்படுகின்றன" },
  timelineIntro: {
    en: "Every entry links to its source. Where sources disagree or repeat a tradition, the entry says so.",
    ta: "ஒவ்வொரு பதிவும் அதன் ஆதாரத்துடன் இணைக்கப்பட்டுள்ளது. ஆதாரங்கள் முரண்பட்டாலோ மரபைக் கூறினாலோ அது குறிப்பிடப்பட்டுள்ளது.",
  },
  myDayEmpty: {
    en: "Nothing here yet. Add places from the map and they'll be put in a short walking-distance order.",
    ta: "இன்னும் எதுவும் இல்லை. வரைபடத்திலிருந்து இடங்களைச் சேருங்கள்; அருகருகே உள்ள வரிசையில் அமைக்கப்படும்.",
  },
  myDayIntro: {
    en: "Ordered so each stop is the closest one left. Distances are straight lines; roads are longer.",
    ta: "ஒவ்வொரு நிறுத்தத்திற்கும் மிக அருகிலுள்ளது அடுத்து வரும். தூரங்கள் நேர்கோட்டில் அளக்கப்பட்டவை; சாலை வழி அதிகம்.",
  },
  openRoute: { en: "Open route in Google Maps", ta: "வழித்தடத்தை Google Maps-இல் திற" },
  startHere: { en: "Start here", ta: "இங்கிருந்து தொடங்கு" },
  browse: { en: "See all places", ta: "எல்லா இடங்களும்" },
  mapOffline: { en: "Street map unavailable. The pins are still in the right places.", ta: "தெரு வரைபடம் கிடைக்கவில்லை. குறிகள் சரியான இடத்தில் உள்ளன." },
  mapFailed: { en: "This browser can't draw the map. Use the list instead.", ta: "இந்த உலாவியில் வரைபடம் இயங்கவில்லை. பட்டியலைப் பயன்படுத்துங்கள்." },
  footer: {
    en: "Check opening hours and entry rules with each place before you go. The drawings are illustrations, not exact views.",
    ta: "செல்வதற்கு முன் திறக்கும் நேரத்தையும் நுழைவு விதிகளையும் சரிபார்க்கவும். ஓவியங்கள் கற்பனை வடிவங்கள்; துல்லியமானவை அல்ல.",
  },
  notFound: { en: "We can't find that page", ta: "அந்தப் பக்கம் கிடைக்கவில்லை" },
  kinds: {
    temple: { en: "Temples", ta: "கோயில்கள்" },
    church: { en: "Churches", ta: "தேவாலயங்கள்" },
    fort: { en: "Fort", ta: "கோட்டை" },
    water: { en: "River works", ta: "அணைகள்" },
    museum: { en: "Museums", ta: "அருங்காட்சியகங்கள்" },
  },
} satisfies Record<string, Text | Record<string, Text>>;
