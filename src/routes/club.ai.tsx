/**
 * AI Club Concierge.
 *
 * Frontend-only stub that uses pattern matching against the member's
 * actual data (events, plan, points, badges) to respond convincingly.
 * Wire to Lovable AI Gateway (`useChat`) when backend AI is desired.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useClub, SEED_PLANS } from "@/lib/club-store";
import { inr, untilTime } from "@/lib/club-data";
import { ArrowLeft, Send, Sparkles } from "lucide-react";

export const Route = createFileRoute("/club/ai")({
  component: AIChat,
});

const SUGGESTIONS = [
  "What events are this week?",
  "When does my membership expire?",
  "How do I book a tennis court?",
  "What's my points balance?",
];

function AIChat() {
  const { chat, pushChat, member, events, geofence } = useClub();
  const nav = useNavigate();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat, typing]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    pushChat({ id: "u-" + Date.now(), role: "user", text: t, at: Date.now() });
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const reply = answer(t, { member, events, geofence });
      pushChat({ id: "a-" + Date.now(), role: "ai", text: reply, at: Date.now() });
      setTyping(false);
    }, 600 + Math.random() * 600);
  };

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-border flex items-center gap-3 shrink-0">
        <button onClick={() => nav({ to: "/club" })} className="p-2 rounded-full hover:bg-muted" aria-label="Back">
          <ArrowLeft className="w-4 h-4"/>
        </button>
        <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground grid place-items-center"><Sparkles className="w-4 h-4"/></div>
        <div className="min-w-0">
          <div className="font-display font-bold text-base">Club Concierge</div>
          <div className="text-[10px] text-muted-foreground">Online · ask anything</div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap ${m.role === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl rounded-bl-md px-3.5 py-2 text-sm flex gap-1">
              <Dot/><Dot delay={150}/><Dot delay={300}/>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => send(s)} className="shrink-0 px-3 py-1.5 rounded-full bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition">
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-border flex gap-2 shrink-0 bg-background"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the concierge…"
          className="flex-1 px-4 py-2.5 rounded-full bg-muted border border-transparent text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button type="submit" className="w-11 h-11 rounded-full grid place-items-center bg-primary text-primary-foreground disabled:opacity-50" disabled={!input.trim()} aria-label="Send">
          <Send className="w-4 h-4"/>
        </button>
      </form>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return <span className="w-2 h-2 rounded-full bg-foreground/50 animate-bounce" style={{ animationDelay: `${delay}ms` }}/>;
}

function answer(q: string, ctx: { member: ReturnType<typeof useClub>["member"]; events: ReturnType<typeof useClub>["events"]; geofence: ReturnType<typeof useClub>["geofence"] }): string {
  const lower = q.toLowerCase();
  const m = ctx.member;
  if (!m) return "Please complete onboarding first 🙂";

  if (/event|this week|happening|upcoming/.test(lower)) {
    const top = ctx.events.slice(0, 3).map((e) => `• ${e.emoji} ${e.title} — ${e.location}, ${untilTime(e.startsAt)}`).join("\n");
    return `Here's what's coming up:\n${top}\n\nTap any of them in Calendar to RSVP and grab a QR ticket.`;
  }
  if (/expire|renew|membership|due|payment/.test(lower)) {
    const days = Math.max(0, Math.ceil((m.expiresAt - Date.now()) / 86400000));
    const plan = SEED_PLANS.find((p) => p.id === m.planId);
    return `Your ${plan?.name ?? "Active"} membership renews in ${days} days at ${inr(plan?.priceMonthly ?? 0)}/mo. Tap “1-click renewal” on Profile to extend it instantly.`;
  }
  if (/court|book|tennis|squash|pool/.test(lower)) {
    return `Court bookings open 7 days in advance. Head to Calendar → Tournament filter → tap the slot you want and RSVP. Need a partner? Post in Community → Tennis 🎾`;
  }
  if (/point|leaderboard|rank|badge/.test(lower)) {
    return `You have ${m.points.toLocaleString("en-IN")} points and ${m.badges.length} badge${m.badges.length === 1 ? "" : "s"}. Each visit earns 25, RSVPs earn 50, referrals 250. Check Community → Leaderboard.`;
  }
  if (/check.?in|geo|fence|location/.test(lower)) {
    return `Auto check-in works whenever you're inside the ${ctx.geofence.radiusMeters}m radius around ${ctx.geofence.clubName}. If GPS fails, the QR pass on your Profile works as fallback.`;
  }
  if (/food|menu|order|bar|f&b|drink/.test(lower)) {
    return `You can order F&B or pre-order at the bar via the connected RAKTIX POS. Profile → "Order F&B" or "Bar tab". Charges go on your member account at the tier discount.`;
  }
  if (/hi|hello|hey|namaste/.test(lower)) {
    return `Hey ${m.name.split(" ")[0]} 👋 What can I help with — events, dues, courts, or F&B?`;
  }
  return `I'm still learning, but I can help with events, payments, court bookings, points, and F&B orders. Try one of the suggestions below 👇`;
}
