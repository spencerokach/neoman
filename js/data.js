/* =====================================================================
   NEOMAN — STARTER CONTENT
   Used until the database is connected (and as a fallback if it can't
   be reached). Once connected, staff manage products, articles, store
   details, booking times and promotions in the admin (/admin).
   ===================================================================== */

const CONFIG = {
  brandName: "Neoman",
  legalName: "Neoman Styles",
  // Shown as a discreet notice across the site. Set to false at launch.
  demoMode: true,

  address: {
    building: "Prestige Plaza, 2nd Floor",
    street: "Ngong Road",
    city: "Nairobi, Kenya"
  },

  // WhatsApp in international format, digits only. Taken from Neoman's
  // October content brief (0708 666 444) — confirm before launch.
  whatsappNumber: "254708666444",
  whatsappDisplay: "0708 666 444",

  // ---- Not yet supplied: leave null until confirmed ----------------
  phone: null,            // e.g. "+254 7XX XXX XXX"
  email: null,            // e.g. "hello@example.co.ke"
  openingHours: null,     // e.g. [["Mon – Fri","10:00 – 19:00"], ["Sat","10:00 – 17:00"]]
  mapPinUrl: null,        // exact Google Maps share link for the boutique entrance

  instagram: "neomanstyles",

  // ---- Fittings and consultations --------------------------------
  // Starter schedule. Staff change it in the admin under Settings.
  bookingDaysAhead: 21,
  fittingCapacity: 2,             // fittings that can share one time slot
  consultCapacity: 1,             // consultations per time slot
  bookingClosedWeekdays: [0],     // 0 = Sunday (sample)
  bookingSlots: ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"], // sample

  // ---- Neoman app --------------------------------------------------
  // Leave null until the apps are live; the site shows "Coming soon".
  appStoreUrl: null,              // e.g. "https://apps.apple.com/app/..."
  playStoreUrl: null              // e.g. "https://play.google.com/store/apps/details?id=..."
};

/* ---- IMAGE CONSULTING -------------------------------------------------
   Session descriptions are sample copy. `where` controls which locations
   can be booked for each session. Set `fees` to text such as
   "Sessions from KES ..." once pricing is confirmed.                    */
const CONSULTING = {
  fees: null,
  locations: {
    boutique: { label: "At the boutique", note: "Prestige Plaza, Ngong Road" },
    home: { label: "At your home", note: "Within Nairobi. Travel confirmed when we reply." },
    office: { label: "At your office", note: "Within Nairobi. Travel confirmed when we reply." }
  },
  sessions: [
    {
      id: "style", name: "Personal Style Session", where: ["boutique", "home", "office"],
      summary: "A one-to-one conversation about how you want to come across, followed by a guided look at the colours, fits and pieces that suit you.",
      covers: ["Your work, lifestyle and the impression you want to make", "Colours and patterns that suit your complexion", "Fits and proportions for your build", "A short list of pieces to start with"]
    },
    {
      id: "wardrobe", name: "Wardrobe Review", where: ["home"],
      summary: "We go through what you already own, at home and with you. You finish with a clear view of what to keep, what to alter and what is missing.",
      covers: ["What to keep and wear more often", "What to alter or retire", "New outfits from pieces you already have", "A prioritised list of gaps"]
    },
    {
      id: "occasion", name: "Occasion Styling", where: ["boutique", "home", "office"],
      summary: "Preparation for a wedding, an interview, a speech, a photoshoot or a major presentation, so you arrive dressed for the moment.",
      covers: ["The dress code and the setting", "A complete outfit, from suit to shoes", "Grooming and finishing details", "A fitting plan before the date"]
    },
    {
      id: "executive", name: "Executive and Team Image", where: ["office", "boutique"],
      summary: "For leaders and teams who represent a business. A consistent, confident standard of dress for the office, events and public appearances.",
      covers: ["A dress standard that suits your organisation", "Individual guidance for each person", "Pieces for meetings, events and media", "A follow-up plan for each person"]
    }
  ]
};

const CATEGORIES = {
  suits: {
    label: "Suits", route: "suits",
    title: "Suits",
    intro: "The centre of a considered wardrobe. Two- and three-piece suits in steady colours and quiet patterns, cut for the boardroom, the ceremony and the dinner that follows.",
    seo: "Suits for work, weddings and evening at Neoman, Prestige Plaza, Nairobi."
  },
  shirts: {
    label: "Shirts", route: "shirts",
    title: "Shirts",
    intro: "Crisp collars, clean cuffs and patterns that sit well under a jacket. Shirts for the working week and the occasions around it.",
    seo: "Formal and business shirts at Neoman, Nairobi."
  },
  casualwear: {
    label: "Casualwear", route: "casualwear",
    title: "Casualwear",
    intro: "Knitwear, polos, overshirts and trousers with the same care as the tailoring. Pieces for Saturday plans and relaxed Fridays.",
    seo: "Polos, knitwear, overshirts and trousers at Neoman, Nairobi."
  },
  denim: {
    label: "Denim", route: "denim",
    title: "Denim",
    intro: "Clean washes and considered cuts. Denim that pairs with a good shirt or a soft jacket as easily as with a knit.",
    seo: "Jeans, denim jackets and chambray shirts at Neoman, Nairobi."
  }
};

/* ---- DEMO PRODUCTS -------------------------------------------------
   art.kind  : suit | shirt | polo | knit | overshirt | camp | trousers | jeans | trucker
   colour.pattern: solid | pinstripe | windowpane | herringbone | stripe | check | oxford | twill | denim
   All prices are DEMO prices in KES. Composition, fit and care are
   SAMPLE details and must be confirmed against actual stock.          */
const PRODUCTS = [
  // ---------------- SUITS ----------------
  {
    ref: "NM-SU-101", name: "The Ngong Two-Piece", category: "suits", type: "Two-piece",
    fit: "Tailored", price: 48500, isNew: true, featured: 1,
    colours: [
      { name: "Navy", hex: "#1f2a44", pattern: "solid" },
      { name: "Charcoal", hex: "#34363a", pattern: "solid" }
    ],
    sizes: ["38R", "40R", "42R", "44R", "46R", "48R"], unavailable: ["48R"],
    availability: "Available in the boutique",
    art: { kind: "suit", tie: "#6d1f24" },
    description: "A single-breasted two-piece with a notch lapel and two-button front. The steady, dependable suit that a working wardrobe is built around.",
    details: ["Notch lapel, two-button front", "Flap pockets and breast welt", "Matching flat-front trousers"],
    composition: "Wool blend (sample detail)", care: "Dry clean only. Rest on a shaped hanger between wears.",
    look: ["NM-SH-201", "NM-SH-203", "NM-CW-302"]
  },
  {
    ref: "NM-SU-102", name: "Upper Hill Pinstripe", category: "suits", type: "Two-piece",
    fit: "Tailored", price: 56000, isNew: false, featured: 3,
    colours: [
      { name: "Charcoal Pinstripe", hex: "#2f3135", pattern: "pinstripe", line: "#9a9a9e" },
      { name: "Navy Pinstripe", hex: "#1c2540", pattern: "pinstripe", line: "#8e97b0" }
    ],
    sizes: ["38R", "40R", "42R", "44R", "46R"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "suit", tie: "#2b3f6b" },
    description: "A fine pinstripe on a dark ground, made for the days when the meeting matters. Wear it with a white or pale blue shirt and a plain tie.",
    details: ["Notch lapel, two-button front", "Fine vertical pinstripe", "Matching trousers with side adjusters"],
    composition: "Wool blend (sample detail)", care: "Dry clean only.",
    look: ["NM-SH-202", "NM-SH-201", "NM-SH-206"]
  },
  {
    ref: "NM-SU-103", name: "Kilimani Windowpane", category: "suits", type: "Two-piece",
    fit: "Slim", price: 52000, isNew: true, featured: 4,
    colours: [
      { name: "Mid Grey Check", hex: "#6b6c6e", pattern: "windowpane", line: "#a8a9ab" },
      { name: "Taupe Check", hex: "#7a6d60", pattern: "windowpane", line: "#b4a796" }
    ],
    sizes: ["38R", "40R", "42R", "44R"], unavailable: ["38R"],
    availability: "Limited sizes",
    art: { kind: "suit", tie: "#1f2a44" },
    description: "A soft windowpane check that reads as plain from across the room and rewards a closer look. Slimmer through the waist for a sharper line.",
    details: ["Notch lapel, two-button front", "Windowpane check", "Slim, tapered trousers"],
    composition: "Wool blend (sample detail)", care: "Dry clean only.",
    look: ["NM-SH-203", "NM-SH-205", "NM-CW-302"]
  },
  {
    ref: "NM-SU-104", name: "The Karen Three-Piece", category: "suits", type: "Three-piece",
    fit: "Tailored", price: 64000, isNew: false, featured: 2,
    colours: [
      { name: "Tobacco Herringbone", hex: "#5a4232", pattern: "herringbone", line: "#7c614d" },
      { name: "Slate Herringbone", hex: "#3d4148", pattern: "herringbone", line: "#5d636c" }
    ],
    sizes: ["40R", "42R", "44R", "46R"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "suit", waistcoat: true, tie: "#7b2d26" },
    description: "Jacket, waistcoat and trousers in a warm herringbone. Wear all three for an occasion, or the waistcoat alone over a shirt for something less formal.",
    details: ["Notch lapel jacket", "Five-button waistcoat", "Matching trousers"],
    composition: "Wool blend (sample detail)", care: "Dry clean only.",
    look: ["NM-SH-201", "NM-SH-205", "NM-CW-304"]
  },
  {
    ref: "NM-SU-105", name: "Lavington Light Blue", category: "suits", type: "Two-piece",
    fit: "Slim", price: 49500, isNew: true, featured: 5,
    colours: [
      { name: "Light Blue", hex: "#7f9cbf", pattern: "solid" },
      { name: "Stone", hex: "#b9ab92", pattern: "solid" }
    ],
    sizes: ["38R", "40R", "42R", "44R", "46R"], unavailable: ["46R"],
    availability: "Available in the boutique",
    art: { kind: "suit", tie: "#1f2a44", square: true },
    description: "A lighter suit for daytime events, garden ceremonies and warm afternoons. Pair it with white for clarity or pale pink for warmth.",
    details: ["Notch lapel, two-button front", "Patch of pocket square shown for styling", "Matching slim trousers"],
    composition: "Cotton blend (sample detail)", care: "Dry clean only.",
    look: ["NM-SH-201", "NM-SH-205", "NM-CW-301"]
  },
  {
    ref: "NM-SU-106", name: "Midnight Evening Suit", category: "suits", type: "Evening",
    fit: "Tailored", price: 68000, isNew: true, featured: 6,
    colours: [
      { name: "Midnight", hex: "#161c2e", pattern: "solid" },
      { name: "Black", hex: "#141414", pattern: "solid" }
    ],
    sizes: ["38R", "40R", "42R", "44R", "46R"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "suit", peak: true, satin: true, tie: "#0d0d0d", bow: true },
    description: "A one-button evening suit with peak lapels and a contrast-faced lapel. For black-tie invitations, late receptions and a toast that deserves it.",
    details: ["Peak lapel with contrast facing", "One-button front", "Trousers with side stripe (sample detail)"],
    composition: "Wool blend (sample detail)", care: "Dry clean only.",
    look: ["NM-SH-206", "NM-SH-201"]
  },
  {
    ref: "NM-SU-107", name: "The Weekend Stone Suit", category: "suits", type: "Two-piece",
    fit: "Regular", price: 46000, isNew: false, featured: 7,
    colours: [
      { name: "Sand", hex: "#c7b597", pattern: "twill", line: "#b3a081" },
      { name: "Olive", hex: "#5f6247", pattern: "twill", line: "#535640" }
    ],
    sizes: ["40R", "42R", "44R", "46R", "48R"], unavailable: ["40R"],
    availability: "Available in the boutique",
    art: { kind: "suit", noTie: true, shirt: "#f1ede4" },
    description: "An easy, unstructured-looking suit for open-collar occasions. The jacket and trousers also work separately with knitwear and denim.",
    details: ["Notch lapel, two-button front", "Patch-style pockets (sample detail)", "Regular-fit trousers"],
    composition: "Cotton blend (sample detail)", care: "Dry clean recommended.",
    look: ["NM-CW-301", "NM-CW-306", "NM-DN-403"]
  },

  // ---------------- SHIRTS ----------------
  {
    ref: "NM-SH-201", name: "Essential Poplin Shirt", category: "shirts", type: "Formal",
    fit: "Slim", collar: "Spread", price: 6900, isNew: true, featured: 1,
    colours: [
      { name: "White", hex: "#f6f5f1", pattern: "solid" },
      { name: "Sky", hex: "#bcd0e6", pattern: "solid" }
    ],
    sizes: ["15", "15.5", "16", "16.5", "17", "17.5"], sizeUnit: "collar (in)", unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "shirt", collar: "spread" },
    description: "A clean, smooth shirt with a spread collar that sits neatly under a jacket. The first shirt to own in more than one.",
    details: ["Spread collar", "Single button cuff", "Curved hem for tucking"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C. Iron while slightly damp.",
    look: ["NM-SU-101", "NM-SU-105", "NM-CW-304"]
  },
  {
    ref: "NM-SH-202", name: "Bengal Stripe Shirt", category: "shirts", type: "Business",
    fit: "Regular", collar: "Spread", price: 7500, isNew: false, featured: 2,
    colours: [
      { name: "Blue Stripe", hex: "#f3f5f8", pattern: "stripe", line: "#5e7fae" },
      { name: "Burgundy Stripe", hex: "#f5f2f1", pattern: "stripe", line: "#86313a" }
    ],
    sizes: ["15", "15.5", "16", "16.5", "17", "17.5"], sizeUnit: "collar (in)", unavailable: ["15"],
    availability: "Available in the boutique",
    art: { kind: "shirt", collar: "spread" },
    description: "A bold, even stripe that brings energy to plain navy and charcoal suits. Keep the tie solid and let the stripe lead.",
    details: ["Spread collar", "Single button cuff", "Bengal stripe"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-SU-102", "NM-SU-101"]
  },
  {
    ref: "NM-SH-203", name: "Oxford Button-Down", category: "shirts", type: "Casual",
    fit: "Regular", collar: "Button-down", price: 6500, isNew: false, featured: 3,
    colours: [
      { name: "Light Blue", hex: "#a9c2dc", pattern: "oxford" },
      { name: "White", hex: "#f4f2ec", pattern: "oxford" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], sizeUnit: "", unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "shirt", collar: "buttondown" },
    description: "The most adaptable shirt in the collection. Under a suit on Monday, with a knit on Thursday, open with denim on Saturday.",
    details: ["Button-down collar", "Textured oxford weave look", "Single button cuff"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C. Needs little ironing.",
    look: ["NM-SU-103", "NM-CW-302", "NM-DN-401"]
  },
  {
    ref: "NM-SH-204", name: "Fine Check Shirt", category: "shirts", type: "Business",
    fit: "Slim", collar: "Spread", price: 7200, isNew: true, featured: 4,
    colours: [
      { name: "Blue Check", hex: "#eef2f7", pattern: "check", line: "#4f6f9e" },
      { name: "Brown Check", hex: "#f3efe9", pattern: "check", line: "#7a5a43" }
    ],
    sizes: ["15", "15.5", "16", "16.5", "17"], sizeUnit: "collar (in)", unavailable: [],
    availability: "Limited sizes",
    art: { kind: "shirt", collar: "spread" },
    description: "A small, tidy check for days that call for something with more character than plain white.",
    details: ["Spread collar", "Single button cuff", "Fine check"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-SU-101", "NM-SU-104", "NM-CW-304"]
  },
  {
    ref: "NM-SH-205", name: "Cutaway Twill Shirt", category: "shirts", type: "Formal",
    fit: "Slim", collar: "Cutaway", price: 8400, isNew: false, featured: 5,
    colours: [
      { name: "Pale Pink", hex: "#ecd6d3", pattern: "twill", line: "#e2c8c4" },
      { name: "Ivory", hex: "#f2ece0", pattern: "twill", line: "#e6dece" }
    ],
    sizes: ["15", "15.5", "16", "16.5", "17"], sizeUnit: "collar (in)", unavailable: ["17"],
    availability: "Available in the boutique",
    art: { kind: "shirt", collar: "cutaway" },
    description: "A wide cutaway collar built for a fuller tie knot. Pale pink brings warmth to grey, navy and light blue suits.",
    details: ["Cutaway collar", "Twill texture", "Single button cuff"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-SU-105", "NM-SU-103", "NM-SU-104"]
  },
  {
    ref: "NM-SH-206", name: "Double-Cuff Formal Shirt", category: "shirts", type: "Formal",
    fit: "Tailored", collar: "Spread", price: 9800, isNew: true, featured: 6,
    colours: [
      { name: "White", hex: "#f8f7f4", pattern: "solid" }
    ],
    sizes: ["15", "15.5", "16", "16.5", "17", "17.5"], sizeUnit: "collar (in)", unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "shirt", collar: "spread", double: true },
    description: "A crisp white shirt with double cuffs for cufflinks. For evening suits, weddings and formal dinners.",
    details: ["Spread collar", "Double cuffs for cufflinks", "Concealed button stand (sample detail)"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C. Iron while slightly damp.",
    look: ["NM-SU-106", "NM-SU-102"]
  },

  // ---------------- CASUALWEAR ----------------
  {
    ref: "NM-CW-301", name: "Knitted Polo", category: "casualwear", type: "Polo",
    fit: "Regular", price: 6800, isNew: true, featured: 1,
    colours: [
      { name: "Camel", hex: "#b48a5a", pattern: "knit" },
      { name: "Navy", hex: "#22304d", pattern: "knit" },
      { name: "Olive", hex: "#5f6446", pattern: "knit" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "polo" },
    description: "A knitted polo with a soft collar and a three-button placket. Smart enough under a jacket, relaxed enough on its own.",
    details: ["Three-button placket", "Ribbed collar, cuffs and hem", "Short sleeves"],
    composition: "Cotton knit (sample detail)", care: "Hand wash cold. Dry flat.",
    look: ["NM-CW-304", "NM-SU-107", "NM-DN-403"]
  },
  {
    ref: "NM-CW-302", name: "Crewneck Knit", category: "casualwear", type: "Knitwear",
    fit: "Regular", price: 8900, isNew: false, featured: 2,
    colours: [
      { name: "Oatmeal", hex: "#d2c3a8", pattern: "knit" },
      { name: "Charcoal", hex: "#3b3c3f", pattern: "knit" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: ["S"],
    availability: "Available in the boutique",
    art: { kind: "knit" },
    description: "A plain crewneck for cool Nairobi mornings. Layer it over an oxford collar or wear it alone with chinos.",
    details: ["Crew neck", "Ribbed cuffs and hem", "Fine-gauge knit look"],
    composition: "Knit (sample detail)", care: "Hand wash cold. Dry flat.",
    look: ["NM-SH-203", "NM-CW-304", "NM-DN-401"]
  },
  {
    ref: "NM-CW-303", name: "Utility Overshirt", category: "casualwear", type: "Overshirt",
    fit: "Relaxed", price: 11500, isNew: true, featured: 3,
    colours: [
      { name: "Olive", hex: "#56593e", pattern: "twill", line: "#4b4e36" },
      { name: "Sand", hex: "#c2ad88", pattern: "twill", line: "#b29d78" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "overshirt" },
    description: "A structured shirt-jacket with two flap chest pockets. Wear it open over a T-shirt or knit, or buttoned as a light outer layer.",
    details: ["Two flap chest pockets", "Snap-style front (sample detail)", "Point collar"],
    composition: "Cotton twill (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-CW-302", "NM-DN-401", "NM-CW-305"]
  },
  {
    ref: "NM-CW-304", name: "Pleated Chinos", category: "casualwear", type: "Trousers",
    fit: "Tapered", price: 7900, isNew: false, featured: 4,
    colours: [
      { name: "Khaki", hex: "#b59f78", pattern: "twill", line: "#a58f68" },
      { name: "Navy", hex: "#273352", pattern: "twill", line: "#1f2a45" },
      { name: "Stone", hex: "#d2c7b3", pattern: "twill", line: "#c2b7a3" }
    ],
    sizes: ["30", "32", "34", "36", "38", "40"], sizeUnit: "waist (in)", unavailable: ["40"],
    availability: "Available in the boutique",
    art: { kind: "trousers", pleats: true },
    description: "Single-pleat chinos with a tapered leg. They move from the office to the weekend with a change of shirt.",
    details: ["Single front pleat", "Slant side pockets", "Tapered leg"],
    composition: "Cotton twill (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-SH-203", "NM-CW-301", "NM-CW-302"]
  },
  {
    ref: "NM-CW-305", name: "Drawcord Trousers", category: "casualwear", type: "Trousers",
    fit: "Relaxed", price: 7200, isNew: false, featured: 5,
    colours: [
      { name: "Ecru", hex: "#ddd3c0", pattern: "twill", line: "#cfc4af" },
      { name: "Charcoal", hex: "#3a3b3e", pattern: "twill", line: "#2f3033" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: [],
    availability: "Arriving soon",
    art: { kind: "trousers", drawcord: true },
    description: "Easy trousers with a drawcord waist and a clean front. For travel days and unhurried weekends.",
    details: ["Drawcord waist", "Side pockets", "Relaxed leg"],
    composition: "Cotton blend (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-CW-301", "NM-CW-306", "NM-CW-303"]
  },
  {
    ref: "NM-CW-306", name: "Camp Collar Shirt", category: "casualwear", type: "Shirts",
    fit: "Relaxed", price: 6200, isNew: true, featured: 6,
    colours: [
      { name: "Rust", hex: "#9c5a3c", pattern: "solid" },
      { name: "Ivory", hex: "#efe8da", pattern: "solid" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "camp" },
    description: "A short-sleeve shirt with an open camp collar and a straight hem made to be worn untucked.",
    details: ["Camp collar", "Short sleeves", "Straight hem"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-CW-305", "NM-DN-403", "NM-SU-107"]
  },

  // ---------------- DENIM ----------------
  {
    ref: "NM-DN-401", name: "Slim Rinse Jeans", category: "denim", type: "Jeans",
    fit: "Slim", price: 8900, isNew: true, featured: 1,
    colours: [
      { name: "Rinse Indigo", hex: "#1f2c4a", pattern: "denim", line: "#33456c" },
      { name: "Washed Black", hex: "#2a2a2c", pattern: "denim", line: "#454549" }
    ],
    sizes: ["30", "32", "34", "36", "38"], sizeUnit: "waist (in)", unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "jeans" },
    description: "A dark, even wash with a slim leg. The cleanest pair to wear with a blazer or a crisp shirt.",
    details: ["Five-pocket styling", "Dark rinse", "Slim leg"],
    composition: "Cotton denim with stretch (sample detail)", care: "Wash inside out, cold.",
    look: ["NM-SH-203", "NM-CW-303", "NM-CW-302"]
  },
  {
    ref: "NM-DN-402", name: "Straight Mid-Wash Jeans", category: "denim", type: "Jeans",
    fit: "Straight", price: 8500, isNew: false, featured: 2,
    colours: [
      { name: "Mid Blue", hex: "#4e6a92", pattern: "denim", line: "#6f8ab0" }
    ],
    sizes: ["30", "32", "34", "36", "38", "40"], sizeUnit: "waist (in)", unavailable: ["30"],
    availability: "Available in the boutique",
    art: { kind: "jeans", fade: true },
    description: "A relaxed mid-blue wash with a straight leg. Easy with knitwear, polos and white shirts.",
    details: ["Five-pocket styling", "Mid wash", "Straight leg"],
    composition: "Cotton denim (sample detail)", care: "Wash inside out, cold.",
    look: ["NM-CW-301", "NM-SH-201", "NM-DN-404"]
  },
  {
    ref: "NM-DN-403", name: "Tapered Ecru Jeans", category: "denim", type: "Jeans",
    fit: "Tapered", price: 9200, isNew: true, featured: 3,
    colours: [
      { name: "Ecru", hex: "#e3dccb", pattern: "denim", line: "#d2c9b4" }
    ],
    sizes: ["30", "32", "34", "36", "38"], sizeUnit: "waist (in)", unavailable: [],
    availability: "Limited sizes",
    art: { kind: "jeans" },
    description: "Undyed-look ecru denim with a tapered leg. A fresh alternative to chinos with navy, rust and olive.",
    details: ["Five-pocket styling", "Ecru wash", "Tapered leg"],
    composition: "Cotton denim (sample detail)", care: "Wash inside out, cold.",
    look: ["NM-CW-306", "NM-CW-301", "NM-SU-107"]
  },
  {
    ref: "NM-DN-404", name: "Denim Trucker Jacket", category: "denim", type: "Jackets",
    fit: "Regular", price: 12500, isNew: true, featured: 4,
    colours: [
      { name: "Indigo", hex: "#2b3d63", pattern: "denim", line: "#425683" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: ["S"],
    availability: "Available in the boutique",
    art: { kind: "trucker" },
    description: "A classic trucker jacket with pointed chest pockets and a buttoned waistband. Layer it over a knit or a camp collar shirt.",
    details: ["Two flap chest pockets", "Button front and cuffs", "Waistband with side tabs"],
    composition: "Cotton denim (sample detail)", care: "Wash inside out, cold.",
    look: ["NM-CW-302", "NM-CW-306", "NM-DN-403"]
  },
  {
    ref: "NM-DN-405", name: "Chambray Shirt", category: "denim", type: "Shirts",
    fit: "Regular", price: 7400, isNew: false, featured: 5,
    colours: [
      { name: "Light Chambray", hex: "#8fa6c4", pattern: "denim", line: "#a7bbd3" },
      { name: "Indigo Chambray", hex: "#3e557e", pattern: "denim", line: "#55709c" }
    ],
    sizes: ["S", "M", "L", "XL", "XXL"], unavailable: [],
    availability: "Available in the boutique",
    art: { kind: "shirt", collar: "buttondown" },
    description: "A lightweight denim-look shirt that takes a tie on Friday and a pair of chinos on Sunday.",
    details: ["Button-down collar", "Chambray look", "Single button cuff"],
    composition: "Cotton (sample detail)", care: "Machine wash 30°C.",
    look: ["NM-CW-304", "NM-SU-107", "NM-CW-302"]
  }
];

/* ---- SIZE GUIDES (sample — confirm against actual stock) ---- */
const SIZE_GUIDES = {
  suits: {
    title: "Suits", note: "Jacket sizes refer to chest measurement in inches. R = regular length.",
    head: ["Size", "Chest (in)", "Trouser waist (in)"],
    rows: [["38R", "37–38", "32"], ["40R", "39–40", "34"], ["42R", "41–42", "36"], ["44R", "43–44", "38"], ["46R", "45–46", "40"], ["48R", "47–48", "42"]]
  },
  collar: {
    title: "Shirts", note: "Measure around the base of the neck and add a finger's width.",
    head: ["Collar (in)", "Collar (cm)", "Chest (in)"],
    rows: [["15", "38", "38–39"], ["15.5", "39", "40–41"], ["16", "41", "42–43"], ["16.5", "42", "44–45"], ["17", "43", "46–47"], ["17.5", "44", "48–49"]]
  },
  letter: {
    title: "Casualwear and shirts", note: "Measure around the fullest part of the chest.",
    head: ["Size", "Chest (in)", "Chest (cm)"],
    rows: [["S", "36–38", "91–97"], ["M", "39–41", "99–104"], ["L", "42–44", "107–112"], ["XL", "45–47", "114–119"], ["XXL", "48–50", "122–127"]]
  },
  waist: {
    title: "Trousers and denim", note: "Measure around your natural waist, where you wear your trousers.",
    head: ["Size", "Waist (in)", "Waist (cm)"],
    rows: [["30", "30", "76"], ["32", "32", "81"], ["34", "34", "86"], ["36", "36", "91"], ["38", "38", "97"], ["40", "40", "102"]]
  }
};

/* ---- THE NEOMAN EDIT (sample articles) ---- */
const ARTICLES = [
  {
    slug: "first-suit", title: "Your First Neoman Suit", topic: "Suits", minutes: 4,
    dek: "Where to start when you are building a wardrobe around one good suit.",
    scene: "edit-lapel",
    body: [
      ["p", "A first serious suit has a lot of work to do. It has to look right in a meeting on Tuesday, at a wedding in December and at a dinner where you would rather not think about clothes at all. That is a reason to choose carefully, not a reason to overthink it."],
      ["h", "Start with navy or charcoal"],
      ["p", "Both colours suit most skin tones, take almost any shirt and tie, and stay appropriate from morning to evening. Navy feels a little warmer and more versatile. Charcoal feels more formal and works especially well in the evening. Patterns can come later, once the foundation is in place."],
      ["h", "Check four things when you try it on"],
      ["list", [
        "The shoulders end where your shoulders end, with no dent or overhang at the top of the sleeve.",
        "With your arms relaxed, a little shirt cuff shows below the jacket sleeve.",
        "The jacket covers the seat of the trousers.",
        "The top button fastens without the fabric pulling into an X across the front."
      ]],
      ["h", "Plan to wear it more than one way"],
      ["p", "With a white shirt and a plain tie it is a working suit. Lose the tie and open the collar for a relaxed evening. Wear the jacket alone with chinos or dark jeans at the weekend. One well-chosen suit can cover a surprising number of days."],
      ["h", "Trying it on at Neoman"],
      ["p", "Bring the shoes you expect to wear with it and wear a collared shirt if you can. Both make it easier to judge trouser length and the line of the jacket. Tell us where you plan to wear the suit, and we will help you narrow the choices."]
    ],
    products: ["NM-SU-101", "NM-SH-201", "NM-CW-304"]
  },
  {
    slug: "working-week", title: "A Working Week, Well Dressed", topic: "Workwear", minutes: 3,
    dek: "Two suits, a handful of shirts and a simple plan for Monday to Friday.",
    scene: "edit-shirts",
    body: [
      ["p", "Getting dressed for work should be the easiest decision of the day. A small, well-planned rotation removes the morning guesswork and keeps each piece looking its best."],
      ["h", "The foundation"],
      ["p", "Two suits in different colours, such as navy and a charcoal pinstripe, give you a clear choice each day and let each suit rest between wears. Add five shirts: two plain, one stripe, one fine check and one oxford for the more relaxed end of the week."],
      ["h", "A simple rhythm"],
      ["list", [
        "Monday: navy suit, white shirt, plain tie. A clean start.",
        "Tuesday: pinstripe suit, pale blue shirt. Ready for the important meeting.",
        "Wednesday: navy suit again with a fine check shirt. A different feel from the same suit.",
        "Thursday: pinstripe suit with a Bengal stripe and a solid tie.",
        "Friday: jacket alone over an oxford button-down with chinos."
      ]],
      ["h", "Small habits that help"],
      ["p", "Hang a jacket on a shaped hanger as soon as you get home. Rotate shirts rather than wearing a favourite twice in a row. Keep one plain tie in a desk drawer for the meeting nobody mentioned."]
    ],
    products: ["NM-SU-102", "NM-SH-202", "NM-SH-204", "NM-SH-203"]
  },
  {
    slug: "wedding", title: "Dressing for a Wedding", topic: "Occasions", minutes: 4,
    dek: "Guest, groomsman or father of the bride: matching the suit to the role and the hour.",
    scene: "edit-evening",
    body: [
      ["p", "Weddings bring together families, generations and dress codes. The right outfit respects the couple, suits the time of day and still feels like you."],
      ["h", "Read the invitation first"],
      ["p", "An evening reception or a black-tie note points towards a dark evening suit and a white double-cuff shirt. A daytime garden ceremony leaves room for lighter colours. When the invitation says nothing, a well-fitted navy or charcoal suit is always appropriate."],
      ["h", "As a guest"],
      ["p", "For daytime, a light blue or stone suit with a white or pale pink shirt looks fresh in photographs without competing with the wedding party. For the evening, move to midnight, navy or charcoal and keep accessories simple."],
      ["h", "In the wedding party"],
      ["p", "Coordinate early. Agree on the suit colour first, then shirts, then ties or pocket squares. Ask everyone to come for sizing well before the date so there is time to sort out any changes."],
      ["h", "Small details"],
      ["list", [
        "A white pocket square is never wrong.",
        "Polish your shoes the night before, not the morning of.",
        "Check that your jacket sleeves show a little shirt cuff in every photograph."
      ]]
    ],
    products: ["NM-SU-105", "NM-SU-106", "NM-SH-206", "NM-SH-205"]
  },
  {
    slug: "one-shirt", title: "One Shirt, Three Ways", topic: "Styling", minutes: 3,
    dek: "How an oxford button-down earns its place from Monday to Saturday.",
    scene: "edit-oxford",
    body: [
      ["p", "Some pieces do one job well. The oxford button-down does several. Its slightly textured look and soft collar sit comfortably in formal and relaxed settings alike."],
      ["h", "1. With a suit"],
      ["p", "Pair a light blue oxford with a grey or navy suit and a knitted or plain tie. The result is smart, with a little more ease than a poplin shirt."],
      ["h", "2. Under a knit"],
      ["p", "Layer a crewneck over the shirt and let the collar sit neatly at the neckline. Add chinos for a polished office Friday or a long lunch."],
      ["h", "3. Open with denim"],
      ["p", "Unbutton the collar, roll the sleeves twice and wear it with dark jeans. Add an overshirt when the evening cools."],
      ["p", "A shirt that does three jobs earns its place in the wardrobe. Choose a colour you would wear in all three settings, and the decision is made."]
    ],
    products: ["NM-SH-203", "NM-SU-103", "NM-CW-302", "NM-DN-401"]
  },
  {
    slug: "weekend", title: "The Weekend Wardrobe", topic: "Casualwear", minutes: 3,
    dek: "Polos, overshirts and denim that keep the standard high on your days off.",
    scene: "edit-weekend",
    body: [
      ["p", "Weekends have their own appointments: a family lunch, a match, a drive out of town, an evening with friends. The clothes should be relaxed without looking like an afterthought."],
      ["h", "Start with texture"],
      ["p", "Knitted polos and twill overshirts bring interest that plain T-shirts cannot. Camel, olive and navy work together, so pieces mix freely."],
      ["h", "Choose trousers with shape"],
      ["p", "A tapered chino or a clean pair of jeans keeps the outline sharp. Pleated chinos add comfort when you are sitting for long periods, on a drive or at a long lunch."],
      ["h", "A useful outer layer"],
      ["p", "An overshirt or denim jacket handles the cool evening without the formality of a blazer. Wear it open over a polo or knit."],
      ["h", "Three easy combinations"],
      ["list", [
        "Camel knitted polo, navy chinos, white trainers.",
        "Olive overshirt, oatmeal knit, rinse jeans.",
        "Rust camp collar shirt, ecru jeans, brown loafers."
      ]]
    ],
    products: ["NM-CW-301", "NM-CW-303", "NM-CW-304", "NM-DN-404"]
  },
  {
    slug: "fit", title: "Understanding Your Fit", topic: "Fit guide", minutes: 4,
    dek: "What slim, tailored and regular mean on this site, and how to choose between them.",
    scene: "edit-fit",
    body: [
      ["p", "Fit decides how clothes look more than any other detail. These are the terms we use across the collection, so you can compare pieces before you visit."],
      ["h", "Slim"],
      ["p", "Closer through the chest and waist, with a narrower sleeve and trouser leg. A clean, modern line, best if you prefer a sharper silhouette."],
      ["h", "Tailored"],
      ["p", "Shaped at the waist with a little more room through the chest and shoulders than slim. A good middle ground for most builds and the easiest fit to wear all day."],
      ["h", "Regular, Straight and Relaxed"],
      ["p", "More room throughout. Regular and straight suit broader builds and anyone who values ease of movement. Relaxed describes casual pieces cut to be worn loose."],
      ["h", "Taking your measurements"],
      ["list", [
        "Chest: around the fullest part, under the arms, with the tape level.",
        "Collar: around the base of the neck, then add a finger's width.",
        "Waist: where you actually wear your trousers, not where a label says you should."
      ]],
      ["p", "Use the size guide on each product page as a starting point, then confirm the fit in person. Sizes vary between styles, and the mirror at the boutique is the most reliable guide."]
    ],
    products: ["NM-SU-103", "NM-SH-205", "NM-DN-402"]
  }
];


/* ---- PROMOTIONS, LOOKS AND POLICY PAGES (edited in the admin) ---- */
let SITE = {
  announce: { on: false, messages: [] },
  popup: { on: false },
  // Home page hero slides (Promotions in the admin). Without a photo a slide uses an illustration.
  slides: [
    { id: "s1", on: true, eyebrow: "The new season at Neoman", headline: "A Distinct Presence.", text: "Considered menswear for the way you live. Discover suits, shirts and everyday pieces that bring your wardrobe into focus.", cta: "Explore the Collection", link: "new-arrivals", image: "", scene: "hero", start: "", end: "" },
    { id: "s2", on: true, eyebrow: "Festive season", headline: "Dressed for every December occasion.", text: "Suits and shirts for weddings, office parties and family gatherings. Add pieces to your order and confirm on WhatsApp.", cta: "Shop Suits", link: "suits", image: "", scene: "campaign", start: "", end: "2026-12-31" },
    { id: "s3", on: true, eyebrow: "Fit Yourself", headline: "Build the look before you visit.", text: "Dress the mannequin, add the whole look to your order and we'll have it ready for you to try.", cta: "Open Fit Yourself", link: "fit-yourself", image: "", scene: "interior", start: "", end: "" }
  ],
  // Promotional tiles: home page and between products in collections.
  banners: [
    { id: "b1", on: true, target: "home", position: 5, eyebrow: "Order on WhatsApp", headline: "Choose online. Confirm on WhatsApp.", text: "Add pieces to your order and send it to us. We confirm availability, sizes and delivery before you pay.", cta: "Explore New Arrivals", link: "new-arrivals", image: "", scene: "swatches", start: "", end: "" },
    { id: "b2", on: true, target: "home", position: 5, eyebrow: "Image Consulting", headline: "A wardrobe plan, at home or in the office.", text: "One-to-one sessions with a Neoman consultant, at the boutique or wherever suits you.", cta: "Book a Consultation", link: "image-consulting", image: "", scene: "interior", start: "", end: "" },
    { id: "b3", on: true, target: "collections", position: 5, eyebrow: "Prestige Plaza", headline: "Try it before you decide.", text: "Book a fitting and we'll have your sizes ready in the boutique.", cta: "Plan Your Visit", link: "visit", image: "", scene: "tile:suits", start: "", end: "" }
  ],
  focus: "NM-SU-104"
};
let LOOKS = null;   // Fit Yourself ready-made looks; null = built-in looks

const PAGES = {
  privacy: {
    title: "Privacy notice", updated: "",
    body: `> Draft for review. Please have this notice checked before launch.

Neoman Styles ("Neoman", "we") respects your privacy. This notice explains what we collect when you use this website or visit the boutique at Prestige Plaza, Ngong Road, Nairobi, and how we use it, in line with Kenya's Data Protection Act, 2019.

## What we collect
- Details you give us: your name, mobile number, email, and anything you write in an enquiry or booking.
- If you create an account: your birthday (optional), sizes and measurements you choose to save, and your marketing choices.
- Records of your bookings, enquiries, purchases and points.

## How we use it
- To reply to enquiries and confirm fittings and consultations.
- To keep your account, sizes and Neoman Circle points.
- To send news and offers, only if you have opted in. You can opt out at any time.

## Who can see it
Only Neoman staff. We use trusted service providers to host the website and database. We do not sell your information.

## Your rights
You can ask to see, correct or delete your information. Use the request in your account, or contact us at the boutique.

## Contact
Neoman Styles, Prestige Plaza, Ngong Road, Nairobi.`
  },
  returns: {
    title: "Returns & exchanges", updated: "",
    body: `> Draft for review. Confirm these terms before launch.

## Exchanges
Unworn pieces with their tags can be exchanged for another size or colour within the period confirmed at purchase. Please bring your receipt.

## Alterations
Ask in the boutique about alterations before you buy. Altered pieces cannot be exchanged.

## Faulty items
If something is not right with your purchase, contact us and we will put it right.

## Contact
Visit the boutique at Prestige Plaza, Ngong Road, Nairobi, or send us an enquiry.`
  }
};
