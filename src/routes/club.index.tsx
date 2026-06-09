/**
 * Club Dashboard — owner's home screen.
 * Shows today's bookings, revenue stats, facility utilisation, quick actions.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useClub } from "@/lib/club-store";
import { inr, isToday, formatDate } from "@/lib/club-data";
import { CalendarDays, Users, IndianRupee, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { EmojiIcon } from "@/components/emoji-icon";

export const Route = createFileRoute("/club/")({
  component: ClubDashboard,
});

function ClubDashboard() {
  const { owner, bookings, facilities, members } = useClub();
  if (!owner) return null;

  const today = new Date().toISOString().slice(0, 10);
  const todayBookings = bookings.filter((b) => b.date === today && b.status !== "cancelled");
  const todayRevenue = todayBookings.reduce((s, b) => s + b.amount, 0);
  const totalRevenue = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((s, b) => s + b.amount, 0);
  const activeMembers = members.filter((m) => m.active).length;
  const pendingDues = members.reduce((s, m) => s + m.dues, 0);
  const upcomingBookings = bookings
    .filter((b) => b.date >= today && b.status === "confirmed")
    .sort((a, b) => a.date.localeCompare(b.date) || a.timeSlot.localeCompare(b.timeSlot))
    .slice(0, 5);

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <p className="text-xs text-muted-foreground">Welcome back,</p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          {owner.name.split(" ")[0]}
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">{owner.clubName}</p>
      </header>

      {/* Stats Grid */}
      <section className="mx-4 grid grid-cols-2 gap-2">
        <StatCard
          icon={<IndianRupee className="w-4 h-4" />}
          label="Today Revenue"
          value={inr(todayRevenue)}
          accent
        />
        <StatCard
          icon={<CalendarDays className="w-4 h-4" />}
          label="Today Bookings"
          value={String(todayBookings.length)}
        />
        <StatCard
          icon={<Users className="w-4 h-4" />}
          label="Active Members"
          value={String(activeMembers)}
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Total Revenue"
          value={inr(totalRevenue)}
        />
      </section>

      {/* Pending Dues Alert */}
      {pendingDues > 0 && (
        <section className="mx-4 mt-3">
          <div className="bg-warning/10 border border-warning/30 rounded-xl p-3 flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-warning-foreground shrink-0" />
            <p className="text-sm text-foreground">
              <span className="font-semibold">{inr(pendingDues)}</span> in pending member dues
            </p>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section className="mx-4 mt-4 grid grid-cols-2 gap-2">
        <Link
          to="/club/calendar"
          className="bg-primary text-primary-foreground rounded-xl p-3 flex items-center gap-2 active:scale-[0.98] transition"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-semibold">New Booking</span>
        </Link>
        <Link
          to="/club/community"
          className="bg-card border border-border rounded-xl p-3 flex items-center gap-2 active:scale-[0.98] transition"
        >
          <Users className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">Add Member</span>
        </Link>
      </section>

      {/* Facility Overview */}
      <section className="px-4 mt-5">
        <h3 className="font-display font-bold text-base mb-2">Facilities</h3>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
          {facilities
            .filter((f) => f.active)
            .map((f) => {
              const fBookings = todayBookings.filter((b) => b.facilityId === f.id);
              return (
                <div
                  key={f.id}
                  className="shrink-0 w-32 bg-card border border-border rounded-xl p-3 text-center flex flex-col justify-between min-h-[96px]"
                >
                  <div className="h-8 flex items-center justify-center">
                    <EmojiIcon emoji={f.emoji} className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-xs font-semibold mt-1 truncate">{f.name}</div>
                  <div className="text-xs text-muted-foreground">{fBookings.length} today</div>
                  <div className="text-xs font-semibold text-primary mt-0.5">
                    {inr(f.rate)}/{f.slotUnit}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* Upcoming Bookings */}
      <section className="px-4 mt-5 pb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display font-bold text-base">Upcoming Bookings</h3>
          <Link to="/club/calendar" className="text-xs font-semibold text-primary">
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {upcomingBookings.map((b) => {
            const fac = facilities.find((f) => f.id === b.facilityId);
            return (
              <div
                key={b.id}
                className="bg-card border border-border rounded-xl p-3 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-muted grid place-items-center shrink-0">
                  <EmojiIcon emoji={fac?.emoji ?? "📋"} className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm truncate">{b.guestName}</div>
                  <div className="text-xs text-muted-foreground">
                    {fac?.name} · {b.timeSlot}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {isToday(b.date) ? "Today" : formatDate(b.date)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-primary">{inr(b.amount)}</div>
                </div>
              </div>
            );
          })}
          {upcomingBookings.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-8">No upcoming bookings</p>
          )}
        </div>
      </section>
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl p-3 ${accent ? "bg-primary text-primary-foreground" : "bg-card border border-border"}`}
    >
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span
          className={`text-xs uppercase tracking-wider font-semibold ${accent ? "opacity-80" : "text-muted-foreground"}`}
        >
          {label}
        </span>
      </div>
      <div className="font-display font-bold text-lg">{value}</div>
    </div>
  );
}
