/**
 * Bookings Manager — view, add, cancel, complete bookings.
 * Filter by facility, date. Add new bookings with a bottom sheet form.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClub } from "@/lib/club-store";
import { inr, formatDate, isToday, TIME_SLOTS, type Facility } from "@/lib/club-data";
import { Plus, X, Check, Ban, Calendar, Search, Phone, FileText } from "lucide-react";
import { toast } from "sonner";
import { EmojiIcon } from "@/components/emoji-icon";

export const Route = createFileRoute("/club/calendar")({
  component: BookingsManager,
});

function BookingsManager() {
  const { bookings, facilities, addBooking, cancelBooking, completeBooking } = useClub();
  const [facilityFilter, setFacilityFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const filtered = bookings
    .filter((b) => facilityFilter === "all" || b.facilityId === facilityFilter)
    .filter(
      (b) =>
        !search ||
        b.guestName.toLowerCase().includes(search.toLowerCase()) ||
        b.guestPhone.includes(search),
    )
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.timeSlot.localeCompare(b.timeSlot);
    });

  const grouped: Record<string, typeof filtered> = {};
  for (const b of filtered) {
    (grouped[b.date] ??= []).push(b);
  }
  const dates = Object.keys(grouped).sort();

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Bookings</h1>
          <button
            onClick={() => setShowAdd(true)}
            className="bg-primary text-primary-foreground rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
        {/* Search */}
        <div className="mt-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            inputMode="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
            placeholder="Search by name or phone..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        {/* Facility filter pills */}
        <div className="flex gap-2 overflow-x-auto pt-2 -mx-4 px-4 pb-1 no-scrollbar">
          <button
            onClick={() => setFacilityFilter("all")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition ${facilityFilter === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
          >
            All
          </button>
          {facilities
            .filter((f) => f.active)
            .map((f) => (
              <button
                key={f.id}
                onClick={() => setFacilityFilter(f.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${facilityFilter === f.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                <EmojiIcon emoji={f.emoji} className="w-3.5 h-3.5" />
                <span>{f.name}</span>
              </button>
            ))}
        </div>
      </header>

      <div className="px-4 pb-4">
        {dates.map((date) => (
          <div key={date} className="mt-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              {isToday(date) ? "Today" : formatDate(date)}
            </h3>
            <div className="space-y-2">
              {grouped[date].map((b) => {
                const fac = facilities.find((f) => f.id === b.facilityId);
                return (
                  <div
                    key={b.id}
                    className={`bg-card border rounded-xl p-3 ${b.status === "cancelled" ? "border-border opacity-50" : b.status === "completed" ? "border-success/20 bg-success/10" : "border-border"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted grid place-items-center shrink-0">
                        <EmojiIcon emoji={fac?.emoji ?? "📋"} className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm">{b.guestName}</div>
                        <div className="text-xs text-muted-foreground">
                          {fac?.name} · {b.timeSlot}
                        </div>
                        {b.guestPhone && (
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-muted-foreground" /> {b.guestPhone}
                          </div>
                        )}
                        {b.notes && (
                          <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <FileText className="w-3 h-3 text-muted-foreground" /> {b.notes}
                          </div>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold">{inr(b.amount)}</div>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                            b.status === "confirmed"
                              ? "bg-primary/10 text-primary border-primary/20"
                              : b.status === "completed"
                                ? "bg-success/20 text-success border-success/30"
                                : "bg-destructive/20 text-destructive border-destructive/30"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    </div>
                    {b.status === "confirmed" && (
                      <div className="flex gap-2 mt-2 pt-2 border-t border-border">
                        <button
                          onClick={() => {
                            completeBooking(b.id);
                            toast.success("Booking completed");
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-success hover:bg-success/90 text-success-foreground text-xs font-semibold flex items-center justify-center gap-1 transition"
                        >
                          <Check className="w-3 h-3" /> Done
                        </button>
                        <button
                          onClick={() => {
                            cancelBooking(b.id);
                            toast("Booking cancelled");
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-muted text-muted-foreground text-xs font-semibold flex items-center justify-center gap-1"
                        >
                          <Ban className="w-3 h-3" /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {dates.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-16">
            <Calendar className="w-6 h-6 mx-auto mb-2 opacity-50" />
            No bookings found.
          </div>
        )}
      </div>

      {showAdd && (
        <AddBookingSheet
          facilities={facilities}
          onClose={() => setShowAdd(false)}
          onAdd={(b) => {
            addBooking(b);
            setShowAdd(false);
            toast.success("Booking created!");
          }}
        />
      )}
    </>
  );
}

function AddBookingSheet({
  facilities,
  onClose,
  onAdd,
}: {
  facilities: Facility[];
  onClose: () => void;
  onAdd: (b: Parameters<ReturnType<typeof useClub>["addBooking"]>[0]) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    facilityId: facilities[0]?.id ?? "",
    guestName: "",
    guestPhone: "",
    date: today,
    timeSlot: TIME_SLOTS[4],
    notes: "",
  });

  const fac = facilities.find((f) => f.id === form.facilityId);
  const amount = fac?.rate ?? 0;

  const valid = form.guestName.trim().length >= 2 && form.facilityId;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-background w-full max-w-md rounded-t-3xl max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg">New Booking</h3>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Facility
              </label>
              <select
                value={form.facilityId}
                onChange={(e) => setForm({ ...form, facilityId: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {facilities
                  .filter((f) => f.active)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} — {inr(f.rate)}/{f.slotUnit}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Guest Name
              </label>
              <input
                type="text"
                inputMode="text"
                autoComplete="name"
                value={form.guestName}
                onChange={(e) => setForm({ ...form, guestName: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="Guest name"
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Phone
              </label>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.guestPhone}
                onChange={(e) => setForm({ ...form, guestPhone: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="+91 98765 43210"
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  min={today}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Time Slot
                </label>
                <select
                  value={form.timeSlot}
                  onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="Full Day">Full Day</option>
                  <option value="Check-in">Check-in (Room)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Notes
              </label>
              <input
                type="text"
                inputMode="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="Optional notes..."
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 flex items-center justify-between">
              <span className="text-sm font-semibold">Amount</span>
              <span className="font-display font-bold text-lg text-primary">{inr(amount)}</span>
            </div>

            <button
              onClick={() =>
                onAdd({
                  facilityId: form.facilityId,
                  guestName: form.guestName.trim(),
                  guestPhone: form.guestPhone.trim(),
                  date: form.date,
                  timeSlot: form.timeSlot,
                  status: "confirmed",
                  amount,
                  notes: form.notes.trim(),
                })
              }
              disabled={!valid}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition"
            >
              <Check className="w-4 h-4" /> Book · {inr(amount)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
