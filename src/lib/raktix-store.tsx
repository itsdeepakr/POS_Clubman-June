import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  SEED_MENU,
  SEED_INVENTORY,
  SEED_CUSTOMERS,
  type MenuItem,
  type Order,
  type OrderItem,
  type InventoryItem,
  type Customer,
} from "./raktix-data";
import { isFirebaseConfigured, saveFirebaseState, syncFirebaseState } from "./firebase";

type State = {
  menu: MenuItem[];
  inventory: InventoryItem[];
  customers: Customer[];
  orders: Order[];
  cart: { table: string; type: Order["type"]; items: OrderItem[] };
};

type Ctx = State & {
  addToCart: (itemId: string) => void;
  setCartQty: (itemId: string, qty: number) => void;
  setCartTable: (t: string) => void;
  setCartType: (t: Order["type"]) => void;
  clearCart: () => void;
  placeKOT: (status?: Order["status"]) => string | null;
  payOrder: (orderId: string, method: Order["paymentMethod"]) => void;
  cancelOrder: (orderId: string) => void;
  advanceKDS: (orderId: string) => void;
  toggleAvailability: (id: string) => void;
  upsertMenu: (m: MenuItem) => void;
  deleteMenu: (id: string) => void;
  restock: (id: string, qty: number) => void;
  addCustomer: (c: Omit<Customer, "id" | "visits" | "spend" | "points" | "tier">) => void;
};

const RaktixCtx = createContext<Ctx | null>(null);
const KEY = "raktix-pos-v1";

function load(): State {
  if (typeof window === "undefined") {
    return {
      menu: SEED_MENU,
      inventory: SEED_INVENTORY,
      customers: SEED_CUSTOMERS,
      orders: [],
      cart: { table: "T1", type: "Dine-in", items: [] },
    };
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return seedState();
}

function seedState(): State {
  const now = Date.now();
  const orders: Order[] = [
    {
      id: "o-seed-1",
      table: "T3",
      type: "Dine-in",
      items: [
        { itemId: "m4", qty: 1 },
        { itemId: "m7", qty: 2 },
        { itemId: "m13", qty: 2 },
      ],
      status: "kitchen",
      createdAt: now - 1000 * 60 * 6,
    },
    {
      id: "o-seed-2",
      table: "T7",
      type: "Dine-in",
      items: [
        { itemId: "m10", qty: 2 },
        { itemId: "m15", qty: 2 },
      ],
      status: "ready",
      createdAt: now - 1000 * 60 * 12,
    },
    {
      id: "o-seed-3",
      table: "TA",
      type: "Takeaway",
      items: [
        { itemId: "m2", qty: 1 },
        { itemId: "m11", qty: 1 },
      ],
      status: "kitchen",
      createdAt: now - 1000 * 60 * 3,
    },
    {
      id: "o-paid-1",
      table: "T2",
      type: "Dine-in",
      items: [
        { itemId: "m5", qty: 1 },
        { itemId: "m8", qty: 2 },
        { itemId: "m17", qty: 1 },
      ],
      status: "paid",
      createdAt: now - 1000 * 60 * 90,
      paidAt: now - 1000 * 60 * 70,
      paymentMethod: "UPI",
    },
    {
      id: "o-paid-2",
      table: "TD",
      type: "Delivery",
      items: [
        { itemId: "m4", qty: 2 },
        { itemId: "m7", qty: 4 },
      ],
      status: "paid",
      createdAt: now - 1000 * 60 * 180,
      paidAt: now - 1000 * 60 * 150,
      paymentMethod: "Card",
    },
    {
      id: "o-paid-3",
      table: "T5",
      type: "Dine-in",
      items: [
        { itemId: "m10", qty: 1 },
        { itemId: "m13", qty: 1 },
        { itemId: "m16", qty: 1 },
      ],
      status: "paid",
      createdAt: now - 1000 * 60 * 240,
      paidAt: now - 1000 * 60 * 220,
      paymentMethod: "Cash",
    },
  ];
  return {
    menu: SEED_MENU,
    inventory: SEED_INVENTORY,
    customers: SEED_CUSTOMERS,
    orders,
    cart: { table: "T1", type: "Dine-in", items: [] },
  };
}

export function RaktixProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => load());
  const firebaseReady = useRef(!isFirebaseConfigured());

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void syncFirebaseState<State>(
      "pos",
      state,
      (remote) => {
        if (cancelled) return;
        setState(remote);
        try {
          localStorage.setItem(KEY, JSON.stringify(remote));
        } catch {}
      },
      () => {
        firebaseReady.current = true;
      },
      (error) => console.warn("POS Firebase sync failed; using localStorage fallback.", error),
    ).then((unsubscribe) => {
      cleanup = unsubscribe;
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  // Debounced persistence to localStorage + Firebase
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch {}
      if (firebaseReady.current) {
        void saveFirebaseState("pos", state).catch((error) => {
          console.warn("POS Firebase save failed; localStorage copy is still available.", error);
        });
      }
    }, 300);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state]);

  const value = useMemo<Ctx>(() => {
    const set = (fn: (s: State) => State) => setState((s) => fn(s));
    return {
      ...state,
      addToCart: (id) =>
        set((s) => {
          const ex = s.cart.items.find((i) => i.itemId === id);
          const items = ex
            ? s.cart.items.map((i) => (i.itemId === id ? { ...i, qty: i.qty + 1 } : i))
            : [...s.cart.items, { itemId: id, qty: 1 }];
          return { ...s, cart: { ...s.cart, items } };
        }),
      setCartQty: (id, qty) =>
        set((s) => ({
          ...s,
          cart: {
            ...s.cart,
            items:
              qty <= 0
                ? s.cart.items.filter((i) => i.itemId !== id)
                : s.cart.items.map((i) => (i.itemId === id ? { ...i, qty } : i)),
          },
        })),
      setCartTable: (t) => set((s) => ({ ...s, cart: { ...s.cart, table: t } })),
      setCartType: (t) => set((s) => ({ ...s, cart: { ...s.cart, type: t } })),
      clearCart: () =>
        set((s) => ({ ...s, cart: { table: s.cart.table, type: s.cart.type, items: [] } })),
      placeKOT: (status = "kitchen") => {
        let newId: string | null = null;
        set((s) => {
          if (s.cart.items.length === 0) return s;
          newId = "o-" + Date.now();
          const order: Order = {
            id: newId,
            table: s.cart.table,
            type: s.cart.type,
            items: s.cart.items,
            status,
            createdAt: Date.now(),
          };
          return { ...s, orders: [order, ...s.orders], cart: { ...s.cart, items: [] } };
        });
        return newId;
      },
      payOrder: (id, method) =>
        set((s) => ({
          ...s,
          orders: s.orders.map((o) =>
            o.id === id ? { ...o, status: "paid", paidAt: Date.now(), paymentMethod: method } : o,
          ),
        })),
      cancelOrder: (id) =>
        set((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)),
        })),
      advanceKDS: (id) =>
        set((s) => ({
          ...s,
          orders: s.orders.map((o) => {
            if (o.id !== id) return o;
            if (o.status === "open") return { ...o, status: "kitchen" };
            if (o.status === "kitchen") return { ...o, status: "ready" };
            if (o.status === "ready") return { ...o, status: "served" };
            return o;
          }),
        })),
      toggleAvailability: (id) =>
        set((s) => ({
          ...s,
          menu: s.menu.map((m) => (m.id === id ? { ...m, available: !m.available } : m)),
        })),
      upsertMenu: (m) =>
        set((s) => ({
          ...s,
          menu: s.menu.some((x) => x.id === m.id)
            ? s.menu.map((x) => (x.id === m.id ? m : x))
            : [m, ...s.menu],
        })),
      deleteMenu: (id) => set((s) => ({ ...s, menu: s.menu.filter((m) => m.id !== id) })),
      restock: (id, qty) =>
        set((s) => ({
          ...s,
          inventory: s.inventory.map((i) => (i.id === id ? { ...i, stock: i.stock + qty } : i)),
        })),
      addCustomer: (c) =>
        set((s) => ({
          ...s,
          customers: [
            { ...c, id: "c-" + Date.now(), visits: 0, spend: 0, points: 0, tier: "Bronze" },
            ...s.customers,
          ],
        })),
    };
  }, [state]);

  return <RaktixCtx.Provider value={value}>{children}</RaktixCtx.Provider>;
}

export function useRaktix() {
  const ctx = useContext(RaktixCtx);
  if (!ctx) throw new Error("useRaktix must be inside RaktixProvider");
  return ctx;
}

export function orderTotals(order: Pick<Order, "items" | "discount">, menu: MenuItem[]) {
  const sub = order.items.reduce((s, it) => {
    const m = menu.find((x) => x.id === it.itemId);
    return s + (m ? m.price * it.qty : 0);
  }, 0);
  const disc = order.discount ?? 0;
  const taxable = Math.max(0, sub - disc);
  const tax = Math.round(taxable * 0.05); // 5% GST simplified
  const total = taxable + tax;
  return { sub, disc, tax, total };
}

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
