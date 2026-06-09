// Seed data + types for RAKTIX POS
export type Category =
  | "Starters"
  | "Mains"
  | "Breads"
  | "Rice & Biryani"
  | "Beverages"
  | "Desserts";

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  price: number;
  veg: boolean;
  available: boolean;
  emoji: string;
  cost: number;
};

export type OrderItem = { itemId: string; qty: number; notes?: string };

export type Order = {
  id: string;
  table: string;
  type: "Dine-in" | "Takeaway" | "Delivery";
  items: OrderItem[];
  status: "open" | "kitchen" | "ready" | "served" | "paid" | "cancelled";
  createdAt: number;
  paidAt?: number;
  paymentMethod?: "Cash" | "UPI" | "Card" | "Charge to Ledger";
  customerId?: string;
  discount?: number;
};

export type InventoryItem = {
  id: string;
  name: string;
  unit: string;
  stock: number;
  reorder: number;
  costPerUnit: number;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  visits: number;
  spend: number;
  points: number;
  tier: "Bronze" | "Silver" | "Gold";
};

export const CATEGORIES: Category[] = [
  "Starters",
  "Mains",
  "Breads",
  "Rice & Biryani",
  "Beverages",
  "Desserts",
];

export const SEED_MENU: MenuItem[] = [
  {
    id: "m1",
    name: "Paneer Tikka",
    category: "Starters",
    price: 280,
    cost: 110,
    veg: true,
    available: true,
    emoji: "🧀",
  },
  {
    id: "m2",
    name: "Chicken 65",
    category: "Starters",
    price: 320,
    cost: 140,
    veg: false,
    available: true,
    emoji: "🍗",
  },
  {
    id: "m3",
    name: "Veg Manchurian",
    category: "Starters",
    price: 240,
    cost: 90,
    veg: true,
    available: true,
    emoji: "🥦",
  },
  {
    id: "m4",
    name: "Butter Chicken",
    category: "Mains",
    price: 380,
    cost: 160,
    veg: false,
    available: true,
    emoji: "🍛",
  },
  {
    id: "m5",
    name: "Paneer Butter Masala",
    category: "Mains",
    price: 320,
    cost: 130,
    veg: true,
    available: true,
    emoji: "🍲",
  },
  {
    id: "m6",
    name: "Dal Makhani",
    category: "Mains",
    price: 260,
    cost: 80,
    veg: true,
    available: true,
    emoji: "🥘",
  },
  {
    id: "m7",
    name: "Butter Naan",
    category: "Breads",
    price: 60,
    cost: 18,
    veg: true,
    available: true,
    emoji: "🫓",
  },
  {
    id: "m8",
    name: "Garlic Naan",
    category: "Breads",
    price: 80,
    cost: 22,
    veg: true,
    available: true,
    emoji: "🧄",
  },
  {
    id: "m9",
    name: "Tandoori Roti",
    category: "Breads",
    price: 40,
    cost: 12,
    veg: true,
    available: true,
    emoji: "🌾",
  },
  {
    id: "m10",
    name: "Chicken Biryani",
    category: "Rice & Biryani",
    price: 340,
    cost: 130,
    veg: false,
    available: true,
    emoji: "🍚",
  },
  {
    id: "m11",
    name: "Veg Biryani",
    category: "Rice & Biryani",
    price: 280,
    cost: 95,
    veg: true,
    available: true,
    emoji: "🌿",
  },
  {
    id: "m12",
    name: "Jeera Rice",
    category: "Rice & Biryani",
    price: 180,
    cost: 50,
    veg: true,
    available: true,
    emoji: "🍙",
  },
  {
    id: "m13",
    name: "Masala Chai",
    category: "Beverages",
    price: 60,
    cost: 15,
    veg: true,
    available: true,
    emoji: "🍵",
  },
  {
    id: "m14",
    name: "Fresh Lime Soda",
    category: "Beverages",
    price: 90,
    cost: 25,
    veg: true,
    available: true,
    emoji: "🥤",
  },
  {
    id: "m15",
    name: "Mango Lassi",
    category: "Beverages",
    price: 120,
    cost: 40,
    veg: true,
    available: true,
    emoji: "🥭",
  },
  {
    id: "m16",
    name: "Gulab Jamun",
    category: "Desserts",
    price: 140,
    cost: 50,
    veg: true,
    available: true,
    emoji: "🍡",
  },
  {
    id: "m17",
    name: "Rasmalai",
    category: "Desserts",
    price: 160,
    cost: 60,
    veg: true,
    available: true,
    emoji: "🍮",
  },
];

export const SEED_INVENTORY: InventoryItem[] = [
  { id: "i1", name: "Paneer", unit: "kg", stock: 8.5, reorder: 5, costPerUnit: 320 },
  { id: "i2", name: "Chicken", unit: "kg", stock: 12, reorder: 8, costPerUnit: 280 },
  { id: "i3", name: "Basmati Rice", unit: "kg", stock: 24, reorder: 10, costPerUnit: 95 },
  { id: "i4", name: "Wheat Flour", unit: "kg", stock: 18, reorder: 10, costPerUnit: 45 },
  { id: "i5", name: "Tomato", unit: "kg", stock: 4, reorder: 6, costPerUnit: 40 },
  { id: "i6", name: "Onion", unit: "kg", stock: 15, reorder: 8, costPerUnit: 35 },
  { id: "i7", name: "Butter", unit: "kg", stock: 3.2, reorder: 4, costPerUnit: 480 },
  { id: "i8", name: "Cooking Oil", unit: "L", stock: 22, reorder: 10, costPerUnit: 140 },
  { id: "i9", name: "Milk", unit: "L", stock: 18, reorder: 12, costPerUnit: 60 },
  { id: "i10", name: "Spice Mix", unit: "kg", stock: 2.8, reorder: 3, costPerUnit: 220 },
];

export const SEED_CUSTOMERS: Customer[] = [
  {
    id: "c1",
    name: "Arjun Sharma",
    phone: "9876543210",
    visits: 24,
    spend: 18420,
    points: 920,
    tier: "Gold",
  },
  {
    id: "c2",
    name: "Priya Patel",
    phone: "9876543211",
    visits: 12,
    spend: 8200,
    points: 410,
    tier: "Silver",
  },
  {
    id: "c3",
    name: "Rahul Iyer",
    phone: "9876543212",
    visits: 6,
    spend: 3100,
    points: 155,
    tier: "Bronze",
  },
  {
    id: "c4",
    name: "Sneha Reddy",
    phone: "9876543213",
    visits: 18,
    spend: 12800,
    points: 640,
    tier: "Gold",
  },
  {
    id: "c5",
    name: "Vikram Singh",
    phone: "9876543214",
    visits: 4,
    spend: 1980,
    points: 99,
    tier: "Bronze",
  },
];

export const TABLES = Array.from({ length: 12 }, (_, i) => `T${i + 1}`);
