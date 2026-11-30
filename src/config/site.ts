/**
 * Single place for everything the client may want to reword or switch off.
 *
 * The point of the `features` list is that nothing is deleted to give the
 * client their events-only site — sections are switched off. Drop a name from
 * NEXT_PUBLIC_FEATURES and its page 404s and its nav entry disappears, but the
 * code stays here for the full-platform build.
 */
import { envOr } from "@/lib/env";

export type Feature = "events" | "tickets" | "voting" | "gallery";

const ALL_FEATURES: Feature[] = ["events", "tickets", "voting", "gallery"];

const enabled = new Set<Feature>(
  envOr(process.env.NEXT_PUBLIC_FEATURES, ALL_FEATURES.join(","))
    .split(",")
    .map((f) => f.trim())
    .filter((f): f is Feature => (ALL_FEATURES as string[]).includes(f)),
);

export function isEnabled(feature: Feature): boolean {
  return enabled.has(feature);
}

export const brand = {
  name: "Ozone Entertainment",
  legalName: "Ozone Hapi Entertainment Ltd",
  tagline:
    "Capturing moments, creating experiences. Event management, ticketing, entrance control and award voting across Kigali.",
  phone: "+250 784 731 957",
  email: "ozoneentertainments1@gmail.com",
  address: "Kimironko, Kigali",
  country: "Rwanda",
  momoCode: "676866",
  /** Weflexfy USSD code for voting from any phone (menu: 1 = Vote). Tickets are sold on the website only. */
  ussdCode: "*550*2*15#",
  /** Where ticket pick-up happens for hard tickets. */
  pickupPoints: "Kicukiro, Kimironko",
} as const;

/** Public navigation. Entries whose feature is switched off are filtered out. */
const NAV: { name: string; href: string; feature?: Feature }[] = [
  { name: "Home", href: "/" },
  { name: "Events", href: "/events", feature: "events" },
  { name: "Voting", href: "/voting", feature: "voting" },
  { name: "Gallery", href: "/gallery", feature: "gallery" },
  { name: "Contact", href: "/contact" },
];

export function navLinks() {
  return NAV.filter((l) => !l.feature || isEnabled(l.feature));
}

/**
 * What this business does, now that the photography / film / modelling /
 * artist-management lines are gone. Every one of these is something the
 * platform in ../backend actually supports, rather than marketing copy:
 * tiered tickets with QR email, printed hard-ticket sheets, per-event gate
 * staff and scan logs, and paid vote packages.
 *
 * `description` is the short line on the cards; `detail` is the longer one on
 * the /services page.
 */
export const solutions = [
  {
    id: "management",
    icon: "layout",
    title: "Event Management",
    description:
      "Concept to execution — logistics, venue, staffing and creative direction, so the night runs the way it was planned.",
    detail:
      "We take an event from an idea to a finished night: venue and supplier negotiation, run-of-show, staffing, stage and lighting direction, and someone accountable on the floor while it happens. You approve the plan; we carry it.",
  },
  {
    id: "ticketing",
    icon: "ticket",
    title: "Smart Ticketing",
    description:
      "Tiered tickets sold online and paid by MoMo, each issued as a scannable QR code emailed to the buyer.",
    detail:
      "Set as many tiers as the event needs, each with its own price, capacity and sale window. Buyers pay by MTN MoMo and the ticket arrives as a QR code in their inbox. Capacity is held atomically, so two people cannot buy the same last seat.",
  },
  {
    id: "hard-tickets",
    icon: "printer",
    title: "Hard Ticket Printing",
    description:
      "Printed ticket sheets carrying the same QR codes, for pick-up points and door sales.",
    detail:
      "Not everyone buys online. We generate printed sheets of tickets carrying the same QR codes as the digital ones, ready for pick-up points and door sales, and they scan identically at the gate. Printed and online stock are tracked separately so the numbers still reconcile.",
  },
  {
    id: "entrance",
    icon: "scan",
    title: "Entrance Control",
    description:
      "Gate staff scanning at the door, so every ticket is checked once and attendance is counted live.",
    detail:
      "Door staff are given scanning access to one specific event — a person hired for Friday cannot check anyone into Saturday's show. Every scan is logged, a ticket cannot be used twice, and you watch attendance climb in real time.",
  },
  {
    id: "voting",
    icon: "vote",
    title: "Award Voting",
    description:
      "Public voting campaigns with paid vote packages and tallies that update in real time.",
    detail:
      "Run award categories with nominees the public votes for, with paid vote packages from a hundred francs upward. Tallies update live, every transaction is recorded against a nominee, and results can be shown on the night.",
  },
] as const;

/**
 * Home page carousel. Each slide points at a feature; slides for switched-off
 * features are dropped so the carousel never links somewhere that 404s.
 */
export const heroSlides: {
  image: string;
  message: string;
  buttonText: string;
  buttonLink: string;
  feature?: Feature;
}[] = [
  {
    image: "/images/hero-events.jpg",
    message: "Unforgettable Events",
    buttonText: "Explore Events",
    buttonLink: "/events",
    feature: "events",
  },
  {
    image: "/images/awards.jpg",
    message: "Vote For Your Favourites",
    buttonText: "Cast Your Vote",
    buttonLink: "/voting",
    feature: "voting",
  },
  {
    image: "/images/gallery/agaciro-edition-1/event333.jpg",
    message: "Every Moment Captured",
    buttonText: "View Gallery",
    buttonLink: "/gallery",
    feature: "gallery",
  },
];

export function activeHeroSlides() {
  const slides = heroSlides.filter((s) => !s.feature || isEnabled(s.feature));
  return slides.length > 0 ? slides : [heroSlides[0]];
}

export type Partner = { name: string; logo: string };

/** Partner logos, carried over from the Ozone Entertainment website. */
export const partners: Partner[] = [
  { name: "Imvunwa", logo: "/images/partners/imvunwa.jpg" },
  { name: "Vexta", logo: "/images/partners/vexta.png" },
  { name: "Ebroz", logo: "/images/partners/ebroz.jpg" },
];

/**
 * Testimonials.
 *
 * The first is the client's own existing copy from the Ozone Entertainment
 * website, kept verbatim because it is about an event.
 *
 * The other two are Ozone's own real quotes, carried over verbatim from
 * Ozone/ozone/src/components/Testimonies.tsx, with the portraits that shipped
 * beside them. Nothing here is invented.
 *
 * Note: Diane's quote refers to a photoshoot, which is one of the service lines
 * this site no longer advertises. It is her actual wording, so it is kept as-is
 * rather than edited on her behalf — reword it only with her say-so.
 */
export type Testimonial = {
  name: string;
  role: string;
  content: string;
  /** Square photo. Falls back to the initial in a tinted circle when absent. */
  avatar?: string;
  tint: "navy" | "orange";
  rotation: string;
};

export const testimonials: Testimonial[] = [
  {
    name: "Sarah Johnson",
    role: "Event Organizer",
    content:
      "Ozone Entertainment made our corporate event absolutely spectacular. The location was perfect, staff was friendly and the execution was amazing. Professional, creative, and reliable!",
    tint: "navy",
    rotation: "-rotate-2",
  },
  {
    name: "Ishimwe Diane",
    role: "Client",
    content:
      "I had the pleasure of working with them on a photoshoot, and it was an amazing experience. They are professional, creative, and made the whole process enjoyable. I would definitely recommend their services to anyone!",
    avatar: "/images/testimonials/diane.jpg",
    tint: "orange",
    rotation: "rotate-0",
  },
  {
    name: "Iradukunda Jean Michel",
    role: "Client",
    content:
      "The service exceeded all my expectations. Professional, reliable, and truly outstanding results that transformed our business completely.",
    avatar: "/images/testimonials/michel.jpg",
    tint: "navy",
    rotation: "rotate-2",
  },
];

/**
 * Agaciro Entertainments Awards nomination drive, shown on the homepage right
 * after the hero. Set `open` to false when nominations close.
 *
 * The button opens a WhatsApp chat with `whatsappNumber`. To send people into
 * the WhatsApp group instead, paste the group's invite link
 * (https://chat.whatsapp.com/...) into `whatsappGroupLink`.
 */
export const nominations = {
  open: true,
  awardName: "Agaciro Entertainments Awards",
  presentedBy: "Ozone Entertainment & NAF Model Empire",
  flyer: "/image/agaciro-coming-soon.jpg",
  flyerAlt: "Agaciro Entertainments Awards, 3rd edition, coming soon on 18 December 2026",
  whatsappNumber: "250784731957",
  whatsappGroupLink: "",
  whatsappMessage: "Hello, I would like to submit a nomination for the Agaciro Entertainments Awards.",
  callNumbers: ["+250 784 731 957", "+250 738 421 387"],
} as const;

/**
 * Homepage "upcoming event" call, shown after the hero in place of the
 * nominations section. Set `open` to false to hide it.
 */
export const upcoming = {
  open: true,
  name: "Film Screen Talent",
  tagline: "Discover. Train. Showcase.",
  flyer: "/image/filme.jpeg",
  flyerAlt: "Film Screen Talent call for entries: acting and screenwriting, win RWF 2,000,000",
  categories: [
    {
      title: "Acting / Monologue",
      pitch: "Show your talent and own the stage.",
      prize: "RWF 2,000,000",
      requirements: [
        "Register for the competition.",
        "Prepare a powerful monologue that shows your acting ability.",
        "Be ready to perform before the judges.",
      ],
    },
    {
      title: "Scripting / Screenwriting",
      pitch: "Tell your story and bring it to life.",
      prize: "RWF 2,000,000",
      requirements: [
        "Synopsis: a clear summary of the story, its main characters, conflict and resolution.",
        "Screenplay: a well-structured script with dialogue, scenes and action.",
        "Originality: your work must be original and created by you.",
        "Writer's details: full name and contact information.",
      ],
    },
  ],
  email: "britonhussein12@gmail.com",
  callNumbers: ["+250 725 298 870", "+250 798 868 211"],
  /** WhatsApp chat for entrants, in international format without "+". */
  whatsappNumber: "250725298870",
  whatsappMessage: "Hello, I would like to register for Film Screen Talent.",
} as const;

export function upcomingWhatsappUrl(): string {
  return `https://wa.me/${upcoming.whatsappNumber}?text=${encodeURIComponent(upcoming.whatsappMessage)}`;
}

export function nominationsWhatsappUrl(): string {
  if (nominations.whatsappGroupLink) return nominations.whatsappGroupLink;
  return `https://wa.me/${nominations.whatsappNumber}?text=${encodeURIComponent(nominations.whatsappMessage)}`;
}

/**
 * Edition 3's Top 3 Voting Cash Awards, shown on the homepage after the
 * upcoming-event call. Set `open` to false to hide it.
 */
export const cashAwards = {
  open: true,
  edition: "Agaciro Entertainment Awards 2026 · Edition 3",
  title: "3 Cash Prizes",
  intro: "The three nominees with the most votes, across all categories, win cash.",
  // The current top 5 nominees by votes (a screenshot of the leaderboard).
  // The earlier flyer was /image/cash-prizes-2.jpeg (it showed the prizes).
  flyer: "/image/top-5.jpeg",
  flyerWidth: 747,
  flyerHeight: 391,
  flyerAlt: "Agaciro Entertainment Awards: the 5 nominees with the most votes so far",
  // Shown as text now that the image no longer shows the prize amounts.
  prizes: [
    { place: "1st", name: "Agaciro Grand People's Choice Award", amount: "1,000,000 RWF" },
    { place: "2nd", name: "Agaciro People's Choice Excellence Award", amount: "300,000 RWF" },
    { place: "3rd", name: "Agaciro People's Choice Recognition Award", amount: "50,000 RWF" },
  ],
  votePath: "/voting/agaciro-entertainment-awards-2026-edition-3",
  rules: [
    "All nominees in all categories can win.",
    "The nominees with the most votes win.",
    "Only votes on this website or by USSD count.",
    "Fake or cheating votes do not count.",
    "This is extra to the category awards. Each nominee can win only one cash prize.",
    "We check all votes before we announce the winners.",
  ],
} as const;
