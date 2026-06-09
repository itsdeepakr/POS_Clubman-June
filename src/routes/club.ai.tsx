/**
 * AI Club Assistant — helps the club owner with bookings, revenue, and facility questions.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useClub } from "@/lib/club-store";
import { inr, isToday, formatDate } from "@/lib/club-data";
import { ArrowLeft, Send, Sparkles } from "lucide-react";
import { askStatefulAgent } from "@/lib/ai-service";

export const Route = createFileRoute("/club/ai")({
  component: AIChat,
});

const SUGGESTIONS = [
  "How many bookings today?",
  "What's today's revenue?",
  "Which facility is most popular?",
  "Any pending member dues?",
];

function AIChat() {
  const { chat, pushChat, owner, bookings, facilities, members } = useClub();
  const nav = useNavigate();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat, typing]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t) return;
    const userMsg = { id: "u-" + Date.now(), role: "user" as const, text: t, at: Date.now() };
    pushChat(userMsg);
    setInput("");
    setTyping(true);

    try {
      const res = await askStatefulAgent({ data: { prompt: t, history: [...chat, userMsg] } });
      let reply = res.reply;
      if (res.status === "fallback") {
        reply = answer(t, { owner, bookings, facilities, members });
      }
      pushChat({ id: "a-" + Date.now(), role: "ai" as const, text: reply, at: Date.now() });
    } catch (e) {
      const reply = answer(t, { owner, bookings, facilities, members });
      pushChat({ id: "a-" + Date.now(), role: "ai" as const, text: reply, at: Date.now() });
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-border flex items-center gap-3 shrink-0">
        <button
          onClick={() => nav({ to: "/club" })}
          className="p-2 rounded-full hover:bg-muted"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground grid place-items-center">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="font-display font-bold text-base">Club Assistant</div>
          <div className="text-[10px] text-muted-foreground">Online · ask anything</div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap ${m.role === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl rounded-bl-md px-3.5 py-2 text-sm flex gap-1">
              <Dot />
              <Dot delay={150} />
              <Dot delay={300} />
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="shrink-0 px-3 py-1.5 rounded-full bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-border flex gap-2 shrink-0 bg-background"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
          placeholder="Ask about bookings, revenue..."
          className="flex-1 px-4 py-2.5 rounded-full bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          className="w-11 h-11 rounded-full grid place-items-center bg-primary text-primary-foreground disabled:opacity-50"
          disabled={!input.trim()}
          aria-label="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="w-2 h-2 rounded-full bg-foreground/50 animate-bounce"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}

function answer(
  q: string,
  ctx: {
    owner: ReturnType<typeof useClub>["owner"];
    bookings: ReturnType<typeof useClub>["bookings"];
    facilities: ReturnType<typeof useClub>["facilities"];
    members: ReturnType<typeof useClub>["members"];
  },
): string {
  const lower = q.toLowerCase();
  const { owner, bookings, facilities, members } = ctx;
  if (!owner) return "Please complete the club setup first 🙂";

  const today = new Date().toISOString().slice(0, 10);
  const todayBookings = bookings.filter((b) => b.date === today && b.status !== "cancelled");
  const todayRevenue = todayBookings.reduce((s, b) => s + b.amount, 0);
  const totalRevenue = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((s, b) => s + b.amount, 0);

  if (/booking.*(today|current)|today.*booking|how many booking/.test(lower)) {
    const confirmed = todayBookings.filter((b) => b.status === "confirmed").length;
    const completed = todayBookings.filter((b) => b.status === "completed").length;
    return `You have ${todayBookings.length} bookings today:\n• ${confirmed} confirmed\n• ${completed} completed\n\nTotal revenue today: ${inr(todayRevenue)}`;
  }
  if (/revenue|earning|income|money/.test(lower)) {
    return `Today's revenue: ${inr(todayRevenue)}\nTotal all-time revenue: ${inr(totalRevenue)}\n\n${todayBookings.length} bookings today across ${new Set(todayBookings.map((b) => b.facilityId)).size} facilities.`;
  }
  if (/popular|most.*book|best.*facility|top.*facility/.test(lower)) {
    const counts: Record<string, number> = {};
    bookings
      .filter((b) => b.status !== "cancelled")
      .forEach((b) => {
        counts[b.facilityId] = (counts[b.facilityId] ?? 0) + 1;
      });
    const sorted = Object.entries(counts).sort(([, a], [, b]) => b - a);
    const top3 = sorted.slice(0, 3).map(([fid, cnt]) => {
      const f = facilities.find((x) => x.id === fid);
      return `• ${f?.emoji} ${f?.name}: ${cnt} bookings`;
    });
    return `Most popular facilities:\n${top3.join("\n")}`;
  }
  if (/dues|outstanding|pending|owe/.test(lower)) {
    const withDues = members.filter((m) => m.dues > 0);
    const total = withDues.reduce((s, m) => s + m.dues, 0);
    if (withDues.length === 0) return "No pending dues! All members are up to date. ✅";
    const list = withDues.map((m) => `• ${m.name}: ${inr(m.dues)}`).join("\n");
    return `${withDues.length} members have pending dues totalling ${inr(total)}:\n${list}`;
  }
  if (/member|how many.*member|total.*member/.test(lower)) {
    const active = members.filter((m) => m.active).length;
    return `You have ${members.length} total members:\n• ${active} active\n• ${members.length - active} inactive\n\nVIP: ${members.filter((m) => m.membershipType === "VIP").length} · Premium: ${members.filter((m) => m.membershipType === "Premium").length} · Regular: ${members.filter((m) => m.membershipType === "Regular").length}`;
  }
  if (/facility|pool|court|room|gym|banquet/.test(lower)) {
    const active = facilities.filter((f) => f.active);
    const list = active
      .map((f) => `• ${f.emoji} ${f.name} — ${inr(f.rate)}/${f.slotUnit}`)
      .join("\n");
    return `You have ${active.length} active facilities:\n${list}`;
  }
  if (/hi|hello|hey|namaste/.test(lower)) {
    return `Hey ${owner.name.split(" ")[0]} 👋 How can I help? I can tell you about bookings, revenue, facility status, or member dues.`;
  }
  return `I can help with:\n• Today's bookings & revenue\n• Most popular facilities\n• Member dues & stats\n• Facility overview\n\nTry one of the suggestions below 👇`;
}
