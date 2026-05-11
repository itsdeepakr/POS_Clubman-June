/**
 * Centralised state for the RAKTIX Club Management module.
 *
 * Persists to Firebase when configured, with localStorage as an offline/demo
 * fallback so member flows survive a refresh.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  SEED_EVENTS, SEED_POSTS, SEED_PLANS, SEED_BADGES, SEED_LEADERBOARD, SEED_ACHIEVEMENTS, DEFAULT_GEOFENCE,
  type Member, type Event, type Rsvp, type Post, type Payment, type Geofence, type CheckIn, type Achievement,
} from "./club-data";
import { isFirebaseConfigured, saveFirebaseState, syncFirebaseState } from "./firebase";

type ChatMsg = { id: string; role: "user" | "ai"; text: string; at: number };

type ClubState = {
  geofence: Geofence;
  member: Member | null;
  events: Event[];
  rsvps: Rsvp[];
  posts: Post[];
  payments: Payment[];
  checkins: CheckIn[];
  achievements: Achievement[];
  chat: ChatMsg[];
  // Member-level prefs
  prefs: { dark: boolean; largeText: boolean };
};

type Ctx = ClubState & {
  saveMember: (m: Member) => void;
  resetMember: () => void;
  setGeofence: (g: Geofence) => void;
  rsvpToggle: (eventId: string) => void;
  addPost: (p: { topic: Post["topic"]; title: string; body: string }) => void;
  reply: (postId: string, body: string) => void;
  likePost: (postId: string) => void;
  recordCheckIn: (via: CheckIn["via"]) => CheckIn | null;
  addPayment: (p: Omit<Payment, "id" | "at">) => void;
  awardBadge: (badgeId: string) => void;
  pushChat: (msg: ChatMsg) => void;
  togglePref: (k: keyof ClubState["prefs"]) => void;
};

const KEY = "raktix-club-v1";
const ClubCtx = createContext<Ctx | null>(null);

function bootstrap(): ClubState {
  return {
    geofence: DEFAULT_GEOFENCE,
    member: null,
    events: SEED_EVENTS,
    rsvps: [],
    posts: SEED_POSTS,
    payments: [],
    checkins: [],
    achievements: SEED_ACHIEVEMENTS,
    chat: [
      {
        id: "ai-1",
        role: "ai",
        at: Date.now(),
        text: "Hi 👋 I'm your Club Concierge. Ask me about events, your dues, or how to book a court.",
      },
    ],
    prefs: { dark: false, largeText: false },
  };
}

function load(): ClubState {
  if (typeof window === "undefined") return bootstrap();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClubState;
      // backfill anything new
      return { ...bootstrap(), ...parsed, prefs: { ...bootstrap().prefs, ...(parsed.prefs ?? {}) } };
    }
  } catch {
    // ignore corrupt storage
  }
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
        setState({ ...bootstrap(), ...remote, prefs: { ...bootstrap().prefs, ...(remote.prefs ?? {}) } });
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

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // localStorage may be full / disabled; non-fatal
    }
    if (firebaseReady.current) {
      void saveFirebaseState("club", state).catch((error) => {
        console.warn("Club Firebase save failed; localStorage copy is still available.", error);
      });
    }
  }, [state]);

  // Apply UI prefs at the document level (dark / large text)
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", state.prefs.dark);
    document.documentElement.style.fontSize = state.prefs.largeText ? "17px" : "";
  }, [state.prefs]);

  const ctx = useMemo<Ctx>(() => {
    const set = (fn: (s: ClubState) => ClubState) => setState((s) => fn(s));
    return {
      ...state,
      saveMember: (m) => set((s) => ({ ...s, member: m })),
      resetMember: () => set((s) => ({ ...s, member: null, payments: [], rsvps: [], checkins: [] })),
      setGeofence: (g) => set((s) => ({ ...s, geofence: g })),
      rsvpToggle: (eventId) => set((s) => {
        if (!s.member) return s;
        const has = s.rsvps.find((r) => r.eventId === eventId && r.memberId === s.member!.id);
        if (has) {
          return { ...s, rsvps: s.rsvps.filter((r) => !(r.eventId === eventId && r.memberId === s.member!.id)) };
        }
        return { ...s, rsvps: [...s.rsvps, { eventId, memberId: s.member.id, at: Date.now() }] };
      }),
      addPost: ({ topic, title, body }) => set((s) => {
        if (!s.member) return s;
        const p: Post = {
          id: "po-" + Date.now(),
          authorId: s.member.id,
          authorName: s.member.name,
          authorAvatar: s.member.avatar,
          topic, title, body,
          at: Date.now(),
          likes: 0,
          replies: [],
        };
        return { ...s, posts: [p, ...s.posts] };
      }),
      reply: (postId, body) => set((s) => {
        if (!s.member) return s;
        return {
          ...s,
          posts: s.posts.map((p) => p.id === postId
            ? { ...p, replies: [...p.replies, { id: "r-" + Date.now(), authorName: s.member!.name, authorAvatar: s.member!.avatar, body, at: Date.now() }] }
            : p),
        };
      }),
      likePost: (postId) => set((s) => ({ ...s, posts: s.posts.map((p) => p.id === postId ? { ...p, likes: p.likes + 1 } : p) })),
      recordCheckIn: (via) => {
        let entry: CheckIn | null = null;
        set((s) => {
          if (!s.member) return s;
          // de-dupe: ignore check-ins within the last 5 minutes
          const recent = s.checkins.find((c) => c.memberId === s.member!.id && Date.now() - c.at < 5 * 60_000);
          if (recent) { entry = recent; return s; }
          entry = { id: "ci-" + Date.now(), memberId: s.member.id, at: Date.now(), via };
          const member = { ...s.member, points: s.member.points + 25 };
          return { ...s, checkins: [entry, ...s.checkins], member };
        });
        return entry;
      },
      addPayment: (p) => set((s) => {
        const pay: Payment = { ...p, id: "pay-" + Date.now(), at: Date.now() };
        const member = s.member
          ? { ...s.member, planId: p.planId, expiresAt: Date.now() + 30 * 86400000, points: s.member.points + 100 }
          : s.member;
        return { ...s, payments: [pay, ...s.payments], member };
      }),
      awardBadge: (badgeId) => set((s) => {
        if (!s.member || s.member.badges.includes(badgeId)) return s;
        const badge = SEED_BADGES.find((b) => b.id === badgeId);
        const member = { ...s.member, badges: [...s.member.badges, badgeId], points: s.member.points + (badge?.pts ?? 0) };
        return { ...s, member };
      }),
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

export { SEED_PLANS, SEED_BADGES, SEED_LEADERBOARD };
