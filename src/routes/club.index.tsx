/**
 * Club Home — personalised feed + frictionless geo-fenced check-in.
 *
 * The check-in card requests browser geolocation (foreground) and uses
 * Haversine distance against the admin-set geofence radius. When real
 * GPS coords aren't configured (demo mode), we simulate a successful
 * check-in so the flow remains testable in the editor preview.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useClub } from "@/lib/club-store";
import { haversineM, relTime, untilTime, SEED_LEADERBOARD } from "@/lib/club-data";
import { MapPin, CheckCircle2, Sparkles, Trophy, Users, ArrowRight, Bell } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/")({
  component: ClubHome,
});

function ClubHome() {
  const { member, events, posts, achievements, geofence, recordCheckIn, checkins } = useClub();

  const [checking, setChecking] = useState(false);
  const todayCheckin = checkins.find(
    (c) => member && c.memberId === member.id && new Date(c.at).toDateString() === new Date().toDateString(),
  );

  if (!member) return null; // gated by parent

  const upcoming = [...events].sort((a, b) => a.startsAt - b.startsAt).slice(0, 2);
  const newsfeed = [
    ...posts.slice(0, 2).map((p) => ({ kind: "post" as const, item: p })),
    ...achievements.map((a) => ({ kind: "ach" as const, item: a })),
  ].sort((a, b) => b.item.at - a.item.at);

  const handleCheckIn = async () => {
    setChecking(true);
    try {
      // If no real coords are configured, fall through to demo mode.
      if (!geofence.lat || !geofence.lng) {
        recordCheckIn("geo");
        toast.success(`You're checked in at ${geofence.clubName}`, {
          description: "Demo geofence (no real coords configured). +25 pts",
        });
        return;
      }

      if (!("geolocation" in navigator)) {
        toast.error("Geolocation isn't available on this device.");
        return;
      }

      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true, timeout: 10000, maximumAge: 60000,
        }),
      );

      const dist = haversineM(
        { lat: pos.coords.latitude, lng: pos.coords.longitude },
        { lat: geofence.lat!, lng: geofence.lng! },
      );

      if (dist <= geofence.radiusMeters) {
        recordCheckIn("geo");
        toast.success(`Welcome back, ${member.name.split(" ")[0]}! +25 pts`, {
          description: `Auto check-in (${Math.round(dist)} m from clubhouse)`,
        });
      } else {
        toast.error("You're outside the club geofence", {
          description: `~${Math.round(dist)} m away. Use the QR pass at the front desk.`,
        });
      }
    } catch (err) {
      toast.error("Couldn't read your location", {
        description: err instanceof GeolocationPositionError ? "Permission denied or unavailable. Use QR fallback." : "Try again or use the QR pass.",
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      {/* Status bar mock */}
      <div className="flex items-center justify-between px-5 pt-4 text-[11px] font-medium text-muted-foreground">
        <span>9:41</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-foreground"/>
          <span className="w-1 h-1 rounded-full bg-foreground"/>
          <span className="w-1 h-1 rounded-full bg-foreground"/>
          5G
        </span>
      </div>

      <header className="px-5 pt-3 pb-2 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Good morning,</p>
          <h1 className="font-display text-xl font-bold leading-tight">{member.name.split(" ")[0]} <span className="text-2xl">{member.avatar}</span></h1>
        </div>
        <button className="relative w-10 h-10 rounded-full bg-muted grid place-items-center" aria-label="Notifications">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary"/>
        </button>
      </header>

      {/* Geo Check-in card */}
      <section className="mx-5 mt-2 rounded-2xl bg-primary text-primary-foreground p-5 shadow-elegant relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-primary-foreground/10 blur-2xl" aria-hidden />
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest opacity-90">
          <MapPin className="w-3 h-3" /> Auto Check-In
        </div>
        <h2 className="mt-2 font-display text-xl font-bold leading-snug">{geofence.clubName}</h2>
        <p className="text-sm opacity-90 mt-1">{geofence.tagline}</p>

        {todayCheckin ? (
          <div className="mt-4 inline-flex items-center gap-2 bg-primary-foreground/15 backdrop-blur rounded-full px-3 py-1.5 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Checked in {relTime(todayCheckin.at)} · via {todayCheckin.via}
          </div>
        ) : (
          <button
            onClick={handleCheckIn}
            disabled={checking}
            className="mt-4 inline-flex items-center gap-2 bg-primary-foreground text-primary font-semibold rounded-full px-4 py-2 text-sm hover:opacity-95 disabled:opacity-60"
          >
            {checking ? "Locating…" : "Check me in"} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </section>

      {/* Streak / points strip */}
      <section className="mx-5 mt-4 grid grid-cols-3 gap-3">
        <Stat label="Points" value={member.points.toLocaleString("en-IN")} icon={<Sparkles className="w-3.5 h-3.5"/>} />
        <Stat label="Badges" value={String(member.badges.length)} icon={<Trophy className="w-3.5 h-3.5"/>} />
        <Stat label="Rank" value={`#${SEED_LEADERBOARD.length + 1}`} icon={<Users className="w-3.5 h-3.5"/>} />
      </section>

      {/* Upcoming events */}
      <section className="px-5 mt-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display font-bold text-base">Upcoming for you</h3>
          <Link to="/club/calendar" className="text-xs font-semibold text-primary">See all</Link>
        </div>
        <div className="space-y-2.5">
          {upcoming.map((e) => (
            <Link key={e.id} to="/club/calendar" className="flex items-center gap-3 bg-card border border-border rounded-xl p-3 hover:border-primary transition">
              <div className="w-12 h-12 rounded-lg bg-muted grid place-items-center text-2xl shrink-0">{e.emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm truncate">{e.title}</div>
                <div className="text-xs text-muted-foreground">{e.location} · {untilTime(e.startsAt)}</div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{e.category}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Newsfeed */}
      <section className="px-5 mt-6">
        <h3 className="font-display font-bold text-base mb-2">From the club</h3>
        <div className="space-y-2.5">
          {newsfeed.map((n) => n.kind === "post" ? (
            <Link key={"p-" + n.item.id} to="/club/community" className="block bg-card border border-border rounded-xl p-3 hover:border-primary transition">
              <div className="flex items-center gap-2">
                <span className="text-lg">{n.item.authorAvatar}</span>
                <span className="text-xs font-semibold">{n.item.authorName}</span>
                <span className="text-[10px] text-muted-foreground ml-auto">{relTime(n.item.at)}</span>
              </div>
              <div className="mt-1 text-sm font-semibold">{n.item.title}</div>
              <div className="text-xs text-muted-foreground line-clamp-2">{n.item.body}</div>
            </Link>
          ) : (
            <div key={"a-" + n.item.id} className="bg-accent/15 border border-accent/30 rounded-xl p-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-xl">{n.item.emoji}</span>
                <span>{n.item.text}</span>
                <span className="text-[10px] text-muted-foreground ml-auto">{relTime(n.item.at)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="h-6"/>
    </>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">{icon}{label}</div>
      <div className="font-display font-bold text-lg mt-0.5">{value}</div>
    </div>
  );
}
