/**
 * Events calendar with category filter, RSVP toggle, and a QR ticket
 * generated on RSVP. Late-join lockout enforced via rsvpDeadline.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClub } from "@/lib/club-store";
import { untilTime } from "@/lib/club-data";
import { Calendar, Clock, MapPin, X, Ticket, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/calendar")({
  component: CalendarRoute,
});

const CATEGORIES = ["All", "Fitness", "Tournament", "Social", "Workshop", "Kids"] as const;

function CalendarRoute() {
  const { events, rsvps, member, rsvpToggle } = useClub();
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [activeId, setActiveId] = useState<string | null>(null);

  if (!member) return null;
  const list = events
    .filter((e) => filter === "All" || e.category === filter)
    .sort((a, b) => a.startsAt - b.startsAt);
  const myRsvps = new Set(rsvps.filter((r) => r.memberId === member.id).map((r) => r.eventId));

  const active = events.find((e) => e.id === activeId);
  const activeRsvped = active ? myRsvps.has(active.id) : false;
  const activeLocked = active ? Date.now() > active.rsvpDeadline : false;

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sticky top-0 bg-background/95 backdrop-blur z-10">
        <h1 className="font-display text-2xl font-bold">Events</h1>
        <p className="text-xs text-muted-foreground">RSVP, get a QR ticket, never miss a slot.</p>
        <div className="flex gap-2 overflow-x-auto pt-3 -mx-4 px-4 pb-1 no-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition ${filter === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      <div className="px-4 space-y-3 pb-4">
        {list.map((e) => {
          const rsvped = myRsvps.has(e.id);
          const locked = Date.now() > e.rsvpDeadline;
          return (
            <button
              key={e.id}
              onClick={() => setActiveId(e.id)}
              className="w-full text-left bg-card border border-border rounded-2xl p-4 hover:border-primary transition shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl bg-muted grid place-items-center text-3xl shrink-0">{e.emoji}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{e.category}</span>
                    {rsvped && <span className="text-[10px] font-bold uppercase tracking-wider text-success-foreground bg-success rounded-full px-2 py-0.5">Going</span>}
                    {locked && !rsvped && <span className="text-[10px] font-semibold uppercase text-muted-foreground">Closed</span>}
                  </div>
                  <div className="font-semibold text-sm mt-0.5">{e.title}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                    <Clock className="w-3 h-3"/> {untilTime(e.startsAt)}
                    <span aria-hidden>·</span>
                    <MapPin className="w-3 h-3"/> {e.location}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
        {list.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-12">
            <Calendar className="w-6 h-6 mx-auto mb-2 opacity-50"/>
            No events in this category yet.
          </div>
        )}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center p-0" onClick={() => setActiveId(null)}>
          <div className="bg-background w-full max-w-md rounded-t-3xl overflow-hidden max-h-[92dvh]" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-32 bg-primary text-primary-foreground p-5 flex flex-col justify-end">
              <button onClick={() => setActiveId(null)} className="absolute top-3 right-3 p-1.5 rounded-full bg-primary-foreground/20" aria-label="Close">
                <X className="w-4 h-4"/>
              </button>
              <div className="text-5xl">{active.emoji}</div>
            </div>
            <div className="p-5 space-y-3 overflow-y-auto max-h-[calc(92dvh-8rem)]">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-primary">{active.category}</div>
                <h2 className="font-display text-xl font-bold mt-1">{active.title}</h2>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Detail icon={<Clock className="w-3.5 h-3.5"/>} label="Starts" value={untilTime(active.startsAt)} />
                <Detail icon={<MapPin className="w-3.5 h-3.5"/>} label="Where" value={active.location} />
                <Detail icon={<Calendar className="w-3.5 h-3.5"/>} label="Duration" value={`${active.durationMin} min`} />
                <Detail icon={<Ticket className="w-3.5 h-3.5"/>} label="Capacity" value={String(active.capacity)} />
              </div>

              {activeRsvped ? (
                <div className="rounded-xl border-2 border-dashed border-primary p-4 text-center">
                  <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Your QR Ticket</div>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(`RAKTIX-CLUB|EVT:${active.id}|MEM:${member.id}`)}&size=180x180&margin=0`}
                    alt="Event ticket QR code"
                    className="mx-auto rounded-md bg-white p-2"
                    width={180} height={180}
                  />
                  <div className="text-[10px] text-muted-foreground mt-2 font-mono">{active.id.toUpperCase()}-{member.id.slice(-5).toUpperCase()}</div>
                  <button
                    onClick={() => { rsvpToggle(active.id); toast("RSVP cancelled"); }}
                    className="mt-3 text-xs font-semibold text-destructive"
                  >
                    Cancel RSVP
                  </button>
                </div>
              ) : activeLocked ? (
                <div className="rounded-xl bg-muted p-4 text-center text-sm text-muted-foreground">
                  RSVP window closed. Late joins disabled by the organiser.
                </div>
              ) : (
                <button
                  onClick={() => { rsvpToggle(active.id); toast.success("You're going!", { description: "QR ticket ready in event details." }); }}
                  className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4"/> RSVP — Get QR Ticket
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-muted rounded-lg p-2.5">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">{icon}{label}</div>
      <div className="font-semibold text-sm mt-0.5">{value}</div>
    </div>
  );
}
