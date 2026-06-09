// Types + seed data for the RAKTIX Club Management module.
// Club-owner-facing app for managing facility bookings (pool, rooms, courts, games).
// All currency in ₹ (INR).

export type FacilityType = "Pool" | "Room" | "Court" | "Game" | "Gym" | "Banquet" | "Other";

export type Facility = {
  id: string;
  name: string;
  type: FacilityType;
  rate: number; // ₹ per slot
  slotUnit: "hour" | "session" | "day";
  capacity: number;
  description: string;
  emoji: string;
  active: boolean;
};

export type BookingStatus = "confirmed" | "cancelled" | "completed";

export type Booking = {
  id: string;
  facilityId: string;
  guestName: string;
  guestPhone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00 - 11:00"
  status: BookingStatus;
  amount: number;
  notes: string;
  createdAt: number;
};

export type ClubMember = {
  id: string;
  name: string;
  phone: string;
  email: string;
  membershipType: "Regular" | "Premium" | "VIP";
  joinedAt: number;
  active: boolean;
  dues: number; // outstanding balance in ₹
  points?: number; // loyalty points
};

export type ClubOwner = {
  id: string;
  name: string;
  email: string;
  phone: string;
  clubName: string;
  clubType: string;
  setupAt: number;
};

export type DailyStat = {
  date: string;
  bookings: number;
  revenue: number;
};

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

const now = Date.now();
const day = 86400000;
const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(now + day).toISOString().slice(0, 10);
const dayAfter = new Date(now + day * 2).toISOString().slice(0, 10);

export const SEED_FACILITIES: Facility[] = [
  {
    id: "f1",
    name: "Swimming Pool",
    type: "Pool",
    rate: 500,
    slotUnit: "hour",
    capacity: 20,
    description: "25m heated pool with changing rooms",
    emoji: "🏊",
    active: true,
  },
  {
    id: "f2",
    name: "Tennis Court 1",
    type: "Court",
    rate: 800,
    slotUnit: "hour",
    capacity: 4,
    description: "Hard court with floodlights",
    emoji: "🎾",
    active: true,
  },
  {
    id: "f3",
    name: "Badminton Court",
    type: "Court",
    rate: 400,
    slotUnit: "hour",
    capacity: 4,
    description: "Indoor wooden court",
    emoji: "🏸",
    active: true,
  },
  {
    id: "f4",
    name: "Billiards Table",
    type: "Game",
    rate: 300,
    slotUnit: "hour",
    capacity: 4,
    description: "Full-size snooker table",
    emoji: "🎱",
    active: true,
  },
  {
    id: "f5",
    name: "Banquet Hall",
    type: "Banquet",
    rate: 15000,
    slotUnit: "day",
    capacity: 200,
    description: "AC hall with stage and sound system",
    emoji: "🏛️",
    active: true,
  },
  {
    id: "f6",
    name: "Conference Room",
    type: "Room",
    rate: 1500,
    slotUnit: "hour",
    capacity: 20,
    description: "Projector, whiteboard, Wi-Fi",
    emoji: "📋",
    active: true,
  },
  {
    id: "f7",
    name: "Guest Room A",
    type: "Room",
    rate: 3000,
    slotUnit: "day",
    capacity: 2,
    description: "AC room with attached bath",
    emoji: "🛏️",
    active: true,
  },
  {
    id: "f8",
    name: "Gym",
    type: "Gym",
    rate: 200,
    slotUnit: "session",
    capacity: 15,
    description: "Cardio + weights zone",
    emoji: "🏋️",
    active: true,
  },
];

export const SEED_BOOKINGS: Booking[] = [
  {
    id: "b1",
    facilityId: "f1",
    guestName: "Rajesh Kumar",
    guestPhone: "9876543210",
    date: today,
    timeSlot: "06:00 - 07:00",
    status: "confirmed",
    amount: 500,
    notes: "Morning swim",
    createdAt: now - 3600000 * 2,
  },
  {
    id: "b2",
    facilityId: "f2",
    guestName: "Priya Sharma",
    guestPhone: "9876543211",
    date: today,
    timeSlot: "07:00 - 08:00",
    status: "confirmed",
    amount: 800,
    notes: "Singles practice",
    createdAt: now - 3600000 * 3,
  },
  {
    id: "b3",
    facilityId: "f4",
    guestName: "Vikram Patel",
    guestPhone: "9876543212",
    date: today,
    timeSlot: "18:00 - 19:00",
    status: "confirmed",
    amount: 300,
    notes: "",
    createdAt: now - 3600000,
  },
  {
    id: "b4",
    facilityId: "f6",
    guestName: "Sunita Agarwal",
    guestPhone: "9876543213",
    date: today,
    timeSlot: "10:00 - 12:00",
    status: "confirmed",
    amount: 3000,
    notes: "Board meeting",
    createdAt: now - day,
  },
  {
    id: "b5",
    facilityId: "f5",
    guestName: "Arjun Mehta",
    guestPhone: "9876543214",
    date: tomorrow,
    timeSlot: "Full Day",
    status: "confirmed",
    amount: 15000,
    notes: "Anniversary party",
    createdAt: now - day * 2,
  },
  {
    id: "b6",
    facilityId: "f7",
    guestName: "Deepak Joshi",
    guestPhone: "9876543215",
    date: today,
    timeSlot: "Check-in",
    status: "confirmed",
    amount: 3000,
    notes: "1 night stay",
    createdAt: now - day,
  },
  {
    id: "b7",
    facilityId: "f3",
    guestName: "Neha Singh",
    guestPhone: "9876543216",
    date: tomorrow,
    timeSlot: "17:00 - 18:00",
    status: "confirmed",
    amount: 400,
    notes: "Doubles game",
    createdAt: now - 7200000,
  },
  {
    id: "b8",
    facilityId: "f8",
    guestName: "Rohit Verma",
    guestPhone: "9876543217",
    date: today,
    timeSlot: "06:00 - 07:00",
    status: "completed",
    amount: 200,
    notes: "Morning session",
    createdAt: now - day,
  },
  {
    id: "b9",
    facilityId: "f1",
    guestName: "Kavita Rao",
    guestPhone: "9876543218",
    date: dayAfter,
    timeSlot: "08:00 - 09:00",
    status: "confirmed",
    amount: 500,
    notes: "Kids swim class",
    createdAt: now - 1800000,
  },
  {
    id: "b10",
    facilityId: "f2",
    guestName: "Amit Shah",
    guestPhone: "9876543219",
    date: today,
    timeSlot: "18:00 - 19:00",
    status: "cancelled",
    amount: 800,
    notes: "Rain cancellation",
    createdAt: now - day * 3,
  },
];

export const SEED_MEMBERS: ClubMember[] = [
  {
    id: "m1",
    name: "Rajesh Kumar",
    phone: "9876543210",
    email: "rajesh@gmail.com",
    membershipType: "Premium",
    joinedAt: now - day * 180,
    active: true,
    dues: 0,
  },
  {
    id: "m2",
    name: "Priya Sharma",
    phone: "9876543211",
    email: "priya@gmail.com",
    membershipType: "VIP",
    joinedAt: now - day * 365,
    active: true,
    dues: 0,
  },
  {
    id: "m3",
    name: "Vikram Patel",
    phone: "9876543212",
    email: "vikram@gmail.com",
    membershipType: "Regular",
    joinedAt: now - day * 90,
    active: true,
    dues: 1500,
  },
  {
    id: "m4",
    name: "Sunita Agarwal",
    phone: "9876543213",
    email: "sunita@gmail.com",
    membershipType: "Premium",
    joinedAt: now - day * 200,
    active: true,
    dues: 0,
  },
  {
    id: "m5",
    name: "Arjun Mehta",
    phone: "9876543214",
    email: "arjun@gmail.com",
    membershipType: "Regular",
    joinedAt: now - day * 45,
    active: true,
    dues: 2500,
  },
  {
    id: "m6",
    name: "Neha Singh",
    phone: "9876543216",
    email: "neha@gmail.com",
    membershipType: "VIP",
    joinedAt: now - day * 400,
    active: true,
    dues: 0,
  },
  {
    id: "m7",
    name: "Rohit Verma",
    phone: "9876543217",
    email: "rohit@gmail.com",
    membershipType: "Regular",
    joinedAt: now - day * 30,
    active: false,
    dues: 5000,
  },
  {
    id: "m8",
    name: "Kavita Rao",
    phone: "9876543218",
    email: "kavita@gmail.com",
    membershipType: "Premium",
    joinedAt: now - day * 150,
    active: true,
    dues: 0,
  },
];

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

export function formatDate(d: string) {
  const date = new Date(d + "T00:00:00");
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function isToday(d: string) {
  return d === new Date().toISOString().slice(0, 10);
}

export const TIME_SLOTS = [
  "06:00 - 07:00",
  "07:00 - 08:00",
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
  "17:00 - 18:00",
  "18:00 - 19:00",
  "19:00 - 20:00",
  "20:00 - 21:00",
  "21:00 - 22:00",
];
