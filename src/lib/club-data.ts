// Types + seed data for the RAKTIX Club Management module.
// Frontend-only demo store backed by localStorage.

export type Tier = "Bronze" | "Silver" | "Gold" | "Platinum";

export type Plan = {
  id: string;
  name: string;
  tier: Tier;
  priceMonthly: number; // INR
  perks: string[];
  popular?: boolean;
};

export type Member = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar: string; // emoji
  joinedAt: number;
  planId: string;
  expiresAt: number;
  points: number;
  badges: string[]; // badge ids
  consents: { location: boolean; marketing: boolean; ai: boolean };
};

export type Payment = {
  id: string;
  amount: number;
  method: "Card" | "UPI" | "Stripe" | "PayPal";
  planId: string;
  at: number;
};

export type Event = {
  id: string;
  title: string;
  emoji: string;
  startsAt: number;
  durationMin: number;
  location: string;
  category: "Fitness" | "Social" | "Tournament" | "Workshop" | "Kids";
  capacity: number;
  rsvpDeadline: number;
};

export type Rsvp = { eventId: string; memberId: string; at: number };

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  topic: "Announcements" | "Tennis" | "Yoga" | "Lounge" | "Kids";
  title: string;
  body: string;
  at: number;
  replies: { id: string; authorName: string; authorAvatar: string; body: string; at: number }[];
  likes: number;
};

export type Achievement = { id: string; memberId: string; text: string; at: number; emoji: string };

export type Badge = { id: string; name: string; emoji: string; description: string; pts: number };

export type CheckIn = { id: string; memberId: string; at: number; via: "geo" | "qr" | "manual" };

export type Geofence = {
  clubName: string;
  tagline: string;
  // demo coordinate space — relative pin position for the stylized map (0–1)
  pinX: number;
  pinY: number;
  // geofence radius in meters used for real geolocation Haversine check
  radiusMeters: number;
  // optional real-world center (used only when present, otherwise demo mode)
  lat?: number;
  lng?: number;
  brandColor: string;
};

export const SEED_PLANS: Plan[] = [
  {
    id: "p-bronze",
    name: "Social",
    tier: "Bronze",
    priceMonthly: 1499,
    perks: ["Lounge access", "2 events / month", "Community forum"],
  },
  {
    id: "p-silver",
    name: "Active",
    tier: "Silver",
    priceMonthly: 2999,
    perks: ["All Social perks", "Gym + Pool", "Unlimited events", "10% F&B off"],
    popular: true,
  },
  {
    id: "p-gold",
    name: "Premier",
    tier: "Gold",
    priceMonthly: 4999,
    perks: ["All Active perks", "Tennis + Squash", "Guest passes 4/mo", "20% F&B off"],
  },
  {
    id: "p-platinum",
    name: "Patron",
    tier: "Platinum",
    priceMonthly: 9999,
    perks: ["All Premier perks", "Reserved parking", "Concierge", "Family add-on free"],
  },
];

export const SEED_BADGES: Badge[] = [
  { id: "b-newbie", name: "First Step", emoji: "🌱", description: "Joined the club", pts: 50 },
  { id: "b-early", name: "Early Bird", emoji: "🌅", description: "Checked in before 7am", pts: 100 },
  { id: "b-streak5", name: "On Fire", emoji: "🔥", description: "5-day visit streak", pts: 200 },
  { id: "b-social", name: "Social Butterfly", emoji: "🦋", description: "RSVP'd to 5 events", pts: 150 },
  { id: "b-referrer", name: "Connector", emoji: "🤝", description: "Referred a friend", pts: 250 },
  { id: "b-tournament", name: "Champion", emoji: "🏆", description: "Won a tournament", pts: 500 },
];

const now = Date.now();
const day = 86400000;

export const SEED_EVENTS: Event[] = [
  { id: "e1", title: "Sunrise Yoga", emoji: "🧘", startsAt: now + day * 1, durationMin: 60, location: "Garden Lawn", category: "Fitness", capacity: 25, rsvpDeadline: now + day * 1 - 3600000 },
  { id: "e2", title: "Tennis Mixer Doubles", emoji: "🎾", startsAt: now + day * 2, durationMin: 120, location: "Court 1 & 2", category: "Tournament", capacity: 16, rsvpDeadline: now + day * 2 - 7200000 },
  { id: "e3", title: "Wine & Jazz Night", emoji: "🎷", startsAt: now + day * 3, durationMin: 180, location: "Rooftop Lounge", category: "Social", capacity: 80, rsvpDeadline: now + day * 3 - 3600000 },
  { id: "e4", title: "Kids Swim Camp", emoji: "🏊", startsAt: now + day * 4, durationMin: 90, location: "Pool", category: "Kids", capacity: 20, rsvpDeadline: now + day * 4 - 7200000 },
  { id: "e5", title: "Latte Art Workshop", emoji: "☕", startsAt: now + day * 5, durationMin: 75, location: "Café Terrace", category: "Workshop", capacity: 12, rsvpDeadline: now + day * 5 - 3600000 },
  { id: "e6", title: "Sunday Brunch Buffet", emoji: "🥂", startsAt: now + day * 6, durationMin: 180, location: "Main Dining", category: "Social", capacity: 120, rsvpDeadline: now + day * 6 - 3600000 },
];

export const SEED_POSTS: Post[] = [
  {
    id: "po1",
    authorId: "m-arjun",
    authorName: "Arjun M.",
    authorAvatar: "🎾",
    topic: "Tennis",
    title: "Looking for a doubles partner Saturday 6am",
    body: "Intermediate level. Will bring fresh balls. Anyone in?",
    at: now - 3600000 * 4,
    likes: 7,
    replies: [
      { id: "r1", authorName: "Priya S.", authorAvatar: "🏸", body: "I'm in! See you on Court 2.", at: now - 3600000 * 3 },
      { id: "r2", authorName: "Vikram T.", authorAvatar: "🥎", body: "Save a slot for me too.", at: now - 3600000 * 2 },
    ],
  },
  {
    id: "po2",
    authorId: "m-shreya",
    authorName: "Shreya P.",
    authorAvatar: "🧘",
    topic: "Yoga",
    title: "Pre-natal yoga sessions back from next week 🌿",
    body: "Coach Asha confirmed. Tuesdays + Thursdays, 7am.",
    at: now - 3600000 * 8,
    likes: 12,
    replies: [],
  },
  {
    id: "po3",
    authorId: "m-club",
    authorName: "Club Team",
    authorAvatar: "📣",
    topic: "Announcements",
    title: "Pool maintenance — closed Friday 2-5pm",
    body: "Routine chlorination. Sorry for the inconvenience!",
    at: now - 3600000 * 20,
    likes: 3,
    replies: [],
  },
];

export const SEED_LEADERBOARD: { name: string; avatar: string; points: number }[] = [
  { name: "Priya S.", avatar: "🦋", points: 4820 },
  { name: "Arjun M.", avatar: "🎾", points: 4210 },
  { name: "Vikram T.", avatar: "🥎", points: 3890 },
  { name: "Asha R.", avatar: "🧘", points: 3540 },
  { name: "Rohan K.", avatar: "🏊", points: 3210 },
];

export const SEED_ACHIEVEMENTS: Achievement[] = [
  { id: "a1", memberId: "m-priya", text: "Priya hit a 30-day visit streak", at: now - 3600000 * 2, emoji: "🔥" },
  { id: "a2", memberId: "m-arjun", text: "Arjun won Saturday Tennis Mixer", at: now - 3600000 * 18, emoji: "🏆" },
  { id: "a3", memberId: "m-shreya", text: "Shreya unlocked 'Social Butterfly'", at: now - 3600000 * 30, emoji: "🦋" },
];

export const DEFAULT_GEOFENCE: Geofence = {
  clubName: "Raktix Sports & Social Club",
  tagline: "Where the city plays, dines and connects.",
  pinX: 0.55,
  pinY: 0.42,
  radiusMeters: 50,
  brandColor: "primary",
};

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

// Haversine distance in meters between two GPS coords
export function haversineM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function relTime(t: number) {
  const diff = Date.now() - t;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function untilTime(t: number) {
  const diff = t - Date.now();
  if (diff < 0) return "Started";
  const m = Math.floor(diff / 60000);
  if (m < 60) return `in ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `in ${h}h`;
  const d = Math.floor(h / 24);
  return `in ${d}d`;
}
