/**
 * Centralised state for the RAKTIX Club Management module.
 * Club-owner facing: manage facilities, bookings, members.
 * Persists to Firebase when configured, with localStorage fallback.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  SEED_FACILITIES,
  SEED_BOOKINGS,
  SEED_MEMBERS,
  type Facility,
  type Booking,
  type ClubMember,
  type ClubOwner,
} from "./club-data";
import { isFirebaseConfigured, saveFirebaseState, syncFirebaseState } from "./firebase";
import { toast } from "sonner";

type ChatMsg = { id: string; role: "user" | "ai"; text: string; at: number };

type ClubState = {
  owner: ClubOwner | null;
  facilities: Facility[];
  bookings: Booking[];
  members: ClubMember[];
  chat: ChatMsg[];
  prefs: { dark: boolean; largeText: boolean };
  activeRole: "owner" | "member" | null;
  activeMemberId: string | null;
};

type Ctx = ClubState & {
  // Session details
  activeMember: ClubMember | null;
  // Owner
  saveOwner: (o: ClubOwner) => void;
  resetOwner: () => void;
  // Session switching
  switchRole: (role: "owner" | "member" | null, memberId?: string | null) => void;
  // Facilities CRUD
  addFacility: (f: Omit<Facility, "id">) => void;
  updateFacility: (id: string, f: Partial<Facility>) => void;
  deleteFacility: (id: string) => void;
  // Bookings CRUD
  addBooking: (b: Omit<Booking, "id" | "createdAt">) => void;
  updateBooking: (id: string, b: Partial<Booking>) => void;
  cancelBooking: (id: string) => void;
  completeBooking: (id: string) => void;
  // Members CRUD
  addMember: (m: Omit<ClubMember, "id" | "joinedAt">) => void;
  updateMember: (id: string, m: Partial<ClubMember>) => void;
  deleteMember: (id: string) => void;
  // Chat & prefs
  pushChat: (msg: ChatMsg) => void;
  togglePref: (k: keyof ClubState["prefs"]) => void;
};

const KEY = "raktix-club-v2";
const ClubCtx = createContext<Ctx | null>(null);

function bootstrap(): ClubState {
  return {
    owner: null,
    facilities: SEED_FACILITIES,
    bookings: SEED_BOOKINGS,
    members: SEED_MEMBERS,
    chat: [
      {
        id: "ai-1",
        role: "ai",
        at: Date.now(),
        text: "Hi 👋 I'm your Club Assistant. Ask me about bookings, revenue, facility availability, or member management.",
      },
    ],
    prefs: { dark: false, largeText: false },
    activeRole: null,
    activeMemberId: null,
  };
}

function load(): ClubState {
  if (typeof window === "undefined") return bootstrap();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClubState;
      return {
        ...bootstrap(),
        ...parsed,
        prefs: { ...bootstrap().prefs, ...(parsed.prefs ?? {}) },
      };
    }
  } catch {}
  return bootstrap();
}

export function ClubProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ClubState>(() => load());
  const firebaseReady = useRef(!isFirebaseConfigured());

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void syncFirebaseState<ClubState>(
      "club",
      state,
      (remote) => {
        if (cancelled) return;
        setState({
          ...bootstrap(),
          ...remote,
          prefs: { ...bootstrap().prefs, ...(remote.prefs ?? {}) },
        });
        try {
          localStorage.setItem(KEY, JSON.stringify(remote));
        } catch {}
      },
      () => {
        firebaseReady.current = true;
      },
      (error) => console.warn("Club Firebase sync failed; using localStorage fallback.", error),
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
        void saveFirebaseState("club", state).catch((error) => {
          console.warn("Club Firebase save failed; localStorage copy is still available.", error);
        });
      }
    }, 300);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", state.prefs.dark);
    document.documentElement.style.fontSize = state.prefs.largeText ? "17px" : "";
  }, [state.prefs]);

  const ctx = useMemo<Ctx>(() => {
    const set = (fn: (s: ClubState) => ClubState) => setState((s) => fn(s));
    const activeMember = state.activeMemberId
      ? state.members.find((m) => m.id === state.activeMemberId) || null
      : null;

    return {
      ...state,
      activeMember,
      saveOwner: (o) => set((s) => ({ ...s, owner: o, activeRole: "owner" })),
      resetOwner: () => set(() => bootstrap()),
      switchRole: (role, memberId = null) =>
        set((s) => ({ ...s, activeRole: role, activeMemberId: memberId })),
      // Facilities
      addFacility: (f) =>
        set((s) => ({ ...s, facilities: [...s.facilities, { ...f, id: "f-" + Date.now() }] })),
      updateFacility: (id, updates) =>
        set((s) => ({
          ...s,
          facilities: s.facilities.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        })),
      deleteFacility: (id) =>
        set((s) => ({ ...s, facilities: s.facilities.filter((f) => f.id !== id) })),
      // Bookings
      addBooking: (b) => {
        if (state.activeMemberId) {
          const m = state.members.find((x) => x.id === state.activeMemberId);
          if (m) {
            const projectedDues = m.dues + b.amount;
            if (projectedDues > 25000) {
              toast.error("Booking Blocked: Ledger limit exceeded!", {
                description: `Dues (₹${m.dues}) + Booking (₹${b.amount}) exceeds ₹25,000 credit ceiling.`,
              });
              return;
            }
            // Auto-increment dues for this member
            set((s) => ({
              ...s,
              members: s.members.map((x) =>
                x.id === state.activeMemberId ? { ...x, dues: x.dues + b.amount } : x,
              ),
            }));
          }
        }
        set((s) => ({
          ...s,
          bookings: [{ ...b, id: "bk-" + Date.now(), createdAt: Date.now() }, ...s.bookings],
        }));
      },
      updateBooking: (id, updates) =>
        set((s) => ({
          ...s,
          bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),
      cancelBooking: (id) =>
        set((s) => ({
          ...s,
          bookings: s.bookings.map((b) =>
            b.id === id ? { ...b, status: "cancelled" as const } : b,
          ),
        })),
      completeBooking: (id) =>
        set((s) => ({
          ...s,
          bookings: s.bookings.map((b) =>
            b.id === id ? { ...b, status: "completed" as const } : b,
          ),
        })),
      // Members
      addMember: (m) =>
        set((s) => ({
          ...s,
          members: [...s.members, { ...m, id: "m-" + Date.now(), joinedAt: Date.now() }],
        })),
      updateMember: (id, updates) =>
        set((s) => ({
          ...s,
          members: s.members.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        })),
      deleteMember: (id) => set((s) => ({ ...s, members: s.members.filter((m) => m.id !== id) })),
      // Chat & Prefs
      pushChat: (msg) => set((s) => ({ ...s, chat: [...s.chat, msg] })),
      togglePref: (k) => set((s) => ({ ...s, prefs: { ...s.prefs, [k]: !s.prefs[k] } })),
    };
  }, [state]);

  return <ClubCtx.Provider value={ctx}>{children}</ClubCtx.Provider>;
}

export function useClub() {
  const c = useContext(ClubCtx);
  if (!c) throw new Error("useClub must be inside ClubProvider");
  return c;
}
