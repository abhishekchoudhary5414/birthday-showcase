import fs from "fs";
import path from "path";

export interface EventDetails {
  birthdayPerson: string;
  ageCelebrating: number;
  eventDate: string; // "2026-12-18"
  eventTime: string; // "16:00 - 20:00"
  venueName: string;
  venueAddress: string;
  mapEmbedUrl: string;
  parkingInfo: string;
  contactPhone: string;
  contactEmail: string;
  hashtag: string;
  liveStreamUrl: string;
  isLiveStreamEnabled: boolean;
  streamAnnouncement: string;
  introStory: string;
  favouriteThings: string[];
  familyMessage: string;
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  description: string;
  imageUrl: string;
  order: number;
}

export interface MediaItem {
  id: string;
  title: string;
  album: string; // "Royal Portraits", "Kingdom Celebration", "Princess Party"
  type: "photo" | "video";
  url: string;
  caption: string;
  accentColor?: string;
  createdAt: string;
}

export interface RSVPRecord {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  attendance: "attending" | "not_attending" | "maybe";
  guestCount: number;
  dietary: string;
  message: string;
  submittedAt: string;
  status: "approved" | "pending" | "declined";
}

export interface GiftItem {
  id: string;
  title: string;
  description: string;
  priceEstimate: string;
  link: string;
  imageUrl: string;
  isReserved: boolean;
  reservedBy?: string;
  reservedEmail?: string;
}

export interface WishRecord {
  id: string;
  name: string;
  avatar: string; // princess sticker name or emoji
  message: string;
  submittedAt: string;
  status: "approved" | "pending" | "rejected";
}

export interface FortuneRecord {
  id: string;
  text: string;
  category: string;
  enabled: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  funFact: string;
}

export interface ThankYouTemplate {
  id: string;
  title: string;
  princessTheme: string;
  defaultMessage: string;
  backgroundGlow: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  composer: string;
  type: "waltz" | "fanfare" | "chime";
  enabled: boolean;
}

export interface PrincessDB {
  eventDetails: EventDetails;
  milestones: Milestone[];
  media: MediaItem[];
  rsvps: RSVPRecord[];
  gifts: GiftItem[];
  wishes: WishRecord[];
  fortunes: FortuneRecord[];
  quiz: QuizQuestion[];
  thankYouTemplates: ThankYouTemplate[];
  music: MusicTrack[];
  gameStats: {
    memoryMatchPlays: number;
    quizPlays: number;
    hiddenCrownPlays: number;
    puzzlePlays: number;
    wheelSpins: number;
  };
}

const DB_FILE_PATH = path.join(process.cwd(), "data", "princess_db.json");

const DEFAULT_DB: PrincessDB = {
  eventDetails: {
    birthdayPerson: "Princess Aurelia",
    ageCelebrating: 7,
    eventDate: "2026-12-18",
    eventTime: "4:00 PM - 8:00 PM EST",
    venueName: "The Grand Crystal Palace Pavilion",
    venueAddress: "777 Fairytale Royal Way, Enchanted Kingdom, Orlando, FL 32830",
    mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d112323.36709825488!2d-81.65063065664063!3d28.374695000000008!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88e77e2ff841eb9d%3A0xb366b886292b6a95!2sCinderella%20Castle!5e0!3m2!1sen!2sus!4v1716298192839!5m2!1sen!2sus",
    parkingInfo: "Complimentary Royal Carriage & Valet Parking at the Main Castle Gate",
    contactPhone: "+1 (407) 555-ROYAL (7692)",
    contactEmail: "concierge@princessaurelia.kingdom",
    hashtag: "#PrincessAureliaRoyalCelebration",
    liveStreamUrl: "https://www.youtube.com/embed/live_stream?channel=UC4R8DWoMoI7CAwX8_BQOrMg",
    isLiveStreamEnabled: true,
    streamAnnouncement: "The Grand Royal Procession and Candle Lighting will be broadcast live for distant kingdom friends!",
    introStory: "From the moment Princess Aurelia stepped into the world with her radiant smile and gentle heart, she filled our kingdom with endless warmth, wonder, and starlight.",
    favouriteThings: ["Ballet Dancing in Silk Slippers", "Reading Fairytales & Storybooks", "Strawberry Macarons & Rose Tea", "Painting Starlight Skies with Watercolours"],
    familyMessage: "To our sweetest Aurelia: May your seventh royal birthday shine with all the courage of Cinderella, the curiosity of Ariel, and the boundless love of your family. May all your dreams take flight!",
  },
  milestones: [
    {
      id: "m-1",
      title: "Royal Arrival & First Lullaby",
      date: "Year 1 • December 2019",
      description: "Born under a winter sky dusted with starlight, bringing joyful smiles and royal joy.",
      imageUrl: "/fairy-castle.jpg",
      order: 1,
    },
    {
      id: "m-2",
      title: "First Steps in the Palace Garden",
      date: "Year 2 • Spring 2021",
      description: "Chasing butterflies across the lilac blooms and laughing in the warm sunlight.",
      imageUrl: "/princess-aurelia.jpg",
      order: 2,
    },
    {
      id: "m-3",
      title: "First Fairy Tale Ballet Recital",
      date: "Year 4 • Autumn 2023",
      description: "Gracefully pirouetting in her shimmering pink tulle tutu to Tchaikovsky’s Sleeping Beauty Waltz.",
      imageUrl: "/princess-cake.jpg",
      order: 3,
    },
    {
      id: "m-4",
      title: "Coronation of the 7th Birthday",
      date: "Year 7 • December 2026",
      description: "Stepping into her grand royal milestone surrounded by 15 fairytale princesses and beloved kingdom guests.",
      imageUrl: "/invitation-card.jpg",
      order: 4,
    },
  ],
  media: [
    {
      id: "med-1",
      title: "Enchanted Fairytale Palace & Cherry Blossoms",
      album: "The Kingdom",
      type: "photo",
      url: "/fairy-castle.jpg",
      caption: "The majestic fairytale palace with lilac spires, golden balconies, and enchanted cherry blossoms in full bloom.",
      createdAt: "2026-11-20",
    },
    {
      id: "med-2",
      title: "Handcrafted Royal Birthday Cake",
      album: "Palace & Banquet",
      type: "photo",
      url: "/princess-cake.jpg",
      caption: "Delicate pastel buttercream cake with sugar florals, carriage crest, and gold sovereign crown topper.",
      createdAt: "2026-11-21",
    },
    {
      id: "med-3",
      title: "Princess Aurelia Royal Portrait",
      album: "Royal Portraits",
      type: "photo",
      url: "/princess-aurelia.jpg",
      caption: "Official royal portrait of Her Royal Highness Aurelia in her shimmering celebration gown.",
      createdAt: "2026-11-22",
    },
    {
      id: "med-4",
      title: "Gilded Royal Invitation Scroll",
      album: "Royal Portraits",
      type: "photo",
      url: "/invitation-card.jpg",
      caption: "Hand-lettered royal invitation bearing the golden royal sovereign seal.",
      createdAt: "2026-11-23",
    },
  ],
  rsvps: [
    {
      id: "r-1",
      guestName: "Lady Genevieve & Lord Thomas",
      email: "genevieve@kingdomhighness.com",
      phone: "+1 407 555 1290",
      attendance: "attending",
      guestCount: 2,
      dietary: "Gluten-Free, Vegetarian Pastries",
      message: "We are deeply honoured to attend Princess Aurelia's 7th royal celebration!",
      submittedAt: "2026-11-22T14:30:00Z",
      status: "approved",
    },
    {
      id: "r-2",
      guestName: "Countess Marianne Beaufort",
      email: "marianne.b@fairytalemail.org",
      phone: "+1 407 555 8821",
      attendance: "attending",
      guestCount: 3,
      dietary: "No restrictions",
      message: "Our family is thrilled! Bringing little Lady Clara to dance.",
      submittedAt: "2026-11-23T09:15:00Z",
      status: "approved",
    },
    {
      id: "r-3",
      guestName: "Sir Alistair of the North Woods",
      email: "alistair.north@realm.net",
      phone: "+1 407 555 4310",
      attendance: "not_attending",
      guestCount: 0,
      dietary: "None",
      message: "Sending our highest royal felicitations and love from across the western sea!",
      submittedAt: "2026-11-23T11:45:00Z",
      status: "declined",
    },
  ],
  gifts: [
    {
      id: "g-1",
      title: "Enchanted Starlight Music Jewellery Box",
      description: "Hand-carved wooden box that plays Once Upon a Dream with velvet drawers for royal crowns and necklaces.",
      priceEstimate: "$65",
      link: "https://www.disneystore.com",
      imageUrl: "/fairy-castle.jpg",
      isReserved: true,
      reservedBy: "Duchess Evelyn",
      reservedEmail: "evelyn@kingdom.org",
    },
    {
      id: "g-2",
      title: "Royal Princess Watercolor Deluxe Art Studio",
      description: "72-color gilded watercolor set with cotton paper and squirrel hair brushes for painting fairytales.",
      priceEstimate: "$48",
      link: "https://www.disneystore.com",
      imageUrl: "/princess-cake.jpg",
      isReserved: false,
    },
    {
      id: "g-3",
      title: "Cinderella Glass-Slipper Keepsake & Silk Ballgown",
      description: "Custom tailored silk and organza ballgown with hand-sewn pearl trim and crystal slipper keepsake.",
      priceEstimate: "$120",
      link: "https://www.disneystore.com",
      imageUrl: "/invitation-card.jpg",
      isReserved: false,
    },
    {
      id: "g-4",
      title: "Illustrated Fairytale Treasury of the 15 Princesses",
      description: "Gilded leather-bound volume with gold leaf edges recounting timeless adventures and royal lore.",
      priceEstimate: "$55",
      link: "https://www.disneystore.com",
      imageUrl: "/princess-aurelia.jpg",
      isReserved: true,
      reservedBy: "Grandmother Rose",
      reservedEmail: "rose.queen@kingdom.org",
    },
  ],
  wishes: [
    {
      id: "w-1",
      name: "Duchess Charlotte",
      avatar: "👑",
      message: "Happy 7th Birthday sweet Aurelia! May your day be as sparkling and joyful as your smile!",
      submittedAt: "2026-11-23T10:00:00Z",
      status: "approved",
    },
    {
      id: "w-2",
      name: "Prince Julian & Family",
      avatar: "✨",
      message: "Wishing Her Royal Highness the most magical celebration filled with sweet treats, dancing, and laughter!",
      submittedAt: "2026-11-23T12:20:00Z",
      status: "approved",
    },
    {
      id: "w-3",
      name: "Auntie Sophia",
      avatar: "🌸",
      message: "Keep shining brightly, our darling princess. We are so proud of the kind and brave young lady you are growing into!",
      submittedAt: "2026-11-24T08:15:00Z",
      status: "approved",
    },
  ],
  fortunes: [
    { id: "f-1", text: "A shower of royal starlight will grant your fondest wish before the year ends!", category: "Wishes", enabled: true },
    { id: "f-2", text: "Your kindness will open palace gates and turn strangers into lifelong companions.", category: "Kindness", enabled: true },
    { id: "f-3", text: "Like Cinderella, your courage will turn any humble moment into a dazzling ball.", category: "Courage", enabled: true },
    { id: "f-4", text: "A grand adventure awaits you just beyond the castle garden walls!", category: "Adventure", enabled: true },
    { id: "f-5", text: "You carry a spark of magic within your heart that makes everyone around you smile.", category: "Magic", enabled: true },
    { id: "f-6", text: "Sweet treats and enchanted melodies will fill your birthday week with laughter!", category: "Celebration", enabled: true },
  ],
  quiz: [
    {
      id: "q-1",
      question: "Which royal princess has 70 feet of magical glowing golden hair?",
      options: ["Cinderella", "Rapunzel", "Aurora", "Belle"],
      correctAnswer: 1,
      funFact: "Rapunzel's hair glows whenever she sings the ancient healing song!",
    },
    {
      id: "q-2",
      question: "What color is Princess Aurora's iconic ballgown when the fairies spin together?",
      options: ["Pink & Rose", "Forest Green", "Lilac Purple", "Midnight Blue"],
      correctAnswer: 0,
      funFact: "Flora and Merryweather kept switching it between pink and blue!",
    },
    {
      id: "q-3",
      question: "Who soars across the starry sky on a magic flying carpet?",
      options: ["Jasmine", "Snow White", "Moana", "Tiana"],
      correctAnswer: 0,
      funFact: "Aladdin and Jasmine sang 'A Whole New World' high above the palace dunes!",
    },
    {
      id: "q-4",
      question: "Which princess creates dazzling ice castles and sparkling snowflakes with her hands?",
      options: ["Anna", "Elsa", "Belle", "Elena"],
      correctAnswer: 1,
      funFact: "Elsa's royal ice palace sits on the snowy peaks of the North Mountain!",
    },
  ],
  thankYouTemplates: [
    {
      id: "ty-1",
      title: "Royal Sovereign Gilded Scroll",
      princessTheme: "Cinderella",
      defaultMessage: "Thank you for gracing Princess Aurelia's 7th Royal Celebration with your presence and joyful spirit!",
      backgroundGlow: "rgba(214, 179, 106, 0.4)",
    },
    {
      id: "ty-2",
      title: "Enchanted Rose Garden Card",
      princessTheme: "Belle & Aurora",
      defaultMessage: "Your thoughtful gift and warm wishes made this royal milestone an unforgettable fairytale memory.",
      backgroundGlow: "rgba(246, 164, 205, 0.4)",
    },
  ],
  music: [
    { id: "mus-1", title: "Cinderella's Grand Palace Waltz", composer: "Royal Chamber Orchestra", type: "waltz", enabled: true },
    { id: "mus-2", title: "Once Upon a Dream Fantasia", composer: "Fairytale Harp Ensemble", type: "waltz", enabled: true },
    { id: "mus-3", title: "Coronation Fanfare of the Seven Spired Kingdom", composer: "Sovereign Brass", type: "fanfare", enabled: true },
  ],
  gameStats: {
    memoryMatchPlays: 42,
    quizPlays: 58,
    hiddenCrownPlays: 31,
    puzzlePlays: 27,
    wheelSpins: 79,
  },
};

export function getDB(): PrincessDB {
  try {
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE_PATH)) {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_FILE_PATH, "utf-8");
    return JSON.parse(data) as PrincessDB;
  } catch (err) {
    console.error("Error reading princess_db.json, returning default:", err);
    return DEFAULT_DB;
  }
}

export function saveDB(db: PrincessDB): boolean {
  try {
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error saving princess_db.json:", err);
    return false;
  }
}
