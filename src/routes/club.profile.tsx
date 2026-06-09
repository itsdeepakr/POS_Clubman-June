/**
 * Club Settings — owner profile, facility management, preferences, reset.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useClub } from "@/lib/club-store";
import { inr, SEED_FACILITIES, type Facility, type FacilityType } from "@/lib/club-data";
import {
  Sun,
  Moon,
  Type,
  LogOut,
  Plus,
  X,
  Check,
  Edit3,
  Trash2,
  Building2,
  Settings,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { EmojiIcon } from "@/components/emoji-icon";

export const Route = createFileRoute("/club/profile")({
  component: ClubSettings,
});

function ClubSettings() {
  const {
    owner,
    facilities,
    prefs,
    togglePref,
    addFacility,
    updateFacility,
    deleteFacility,
    resetOwner,
    switchRole,
  } = useClub();
  const [showAddFacility, setShowAddFacility] = useState(false);
  const [editFacId, setEditFacId] = useState<string | null>(null);

  if (!owner) return null;

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <h1 className="font-display text-2xl font-bold">Settings</h1>
      </header>

      {/* Owner Card */}
      <section className="mx-4 rounded-2xl bg-foreground text-background p-5 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-background/10 grid place-items-center text-2xl font-bold shrink-0">
            {owner.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase tracking-widest opacity-70">Owner</div>
            <div className="font-display text-lg font-bold">{owner.name}</div>
            <div className="text-xs opacity-70 truncate">{owner.email}</div>
            {owner.phone && <div className="text-xs opacity-70">{owner.phone}</div>}
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-background/10">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 opacity-70" />
            <div>
              <div className="font-semibold text-sm">{owner.clubName}</div>
              <div className="text-xs opacity-70">{owner.clubType}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Simulation Hub */}
      <section className="mx-4 mt-3 p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Simulators & Portals
        </h3>
        <p className="text-xs text-muted-foreground leading-normal">
          Experience Raktix ClubMan from a member's perspective. Test facility bookings, register
          guest turnstile passes, and settle ledger dues.
        </p>
        <Link
          to="/club/member"
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center justify-center gap-2 active:scale-95 transition shadow-elegant"
        >
          <Users className="w-4 h-4" />
          <span>Open Member Portal</span>
        </Link>
      </section>

      {/* Facility Management */}
      <section className="px-4 mt-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display font-bold text-base">Facilities</h3>
          <button
            onClick={() => setShowAddFacility(true)}
            className="text-xs font-semibold text-primary flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        <div className="space-y-2">
          {facilities.map((f) => (
            <div
              key={f.id}
              className={`bg-card border border-border rounded-xl p-3 flex items-center gap-3 ${!f.active ? "opacity-50" : ""}`}
            >
              <div className="w-10 h-10 rounded-lg bg-muted grid place-items-center shrink-0">
                <EmojiIcon emoji={f.emoji} className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm">{f.name}</div>
                <div className="text-xs text-muted-foreground">
                  {inr(f.rate)}/{f.slotUnit} · cap {f.capacity}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => {
                    updateFacility(f.id, { active: !f.active });
                    toast(f.active ? "Facility disabled" : "Facility enabled");
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${f.active ? "bg-success/20 text-success border border-success/30" : "bg-destructive/20 text-destructive border border-destructive/30"}`}
                >
                  {f.active ? "ON" : "OFF"}
                </button>
                <button
                  onClick={() => setEditFacId(f.id)}
                  className="p-1.5 rounded hover:bg-muted"
                  aria-label="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Preferences */}
      <section className="px-4 mt-5">
        <h3 className="font-display font-bold text-base mb-2">Preferences</h3>
        <div className="bg-card border border-border rounded-2xl divide-y divide-border">
          <Toggle
            icon={prefs.dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            label="Dark mode"
            on={prefs.dark}
            onChange={() => togglePref("dark")}
          />
          <Toggle
            icon={<Type className="w-4 h-4" />}
            label="Larger text"
            on={prefs.largeText}
            onChange={() => togglePref("largeText")}
          />
        </div>
      </section>

      <section className="px-4 mt-6 pb-6 space-y-2">
        <button
          onClick={() => {
            switchRole(null);
            toast.success("Logged out from admin session");
          }}
          className="w-full py-3 rounded-2xl bg-muted hover:bg-card border border-border text-foreground font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <LogOut className="w-4 h-4 text-primary" /> Logout of Admin Session
        </button>
        <button
          onClick={() => {
            resetOwner();
            toast("All data reset — setup will restart");
          }}
          className="w-full py-3 rounded-2xl bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <X className="w-4 h-4" /> Reset & Start Over
        </button>
      </section>

      {showAddFacility && (
        <FacilityForm
          title="Add Facility"
          onClose={() => setShowAddFacility(false)}
          onSave={(f) => {
            addFacility(f);
            setShowAddFacility(false);
            toast.success("Facility added!");
          }}
        />
      )}

      {editFacId &&
        (() => {
          const fac = facilities.find((f) => f.id === editFacId);
          if (!fac) return null;
          return (
            <FacilityForm
              title="Edit Facility"
              initial={fac}
              onClose={() => setEditFacId(null)}
              onSave={(f) => {
                updateFacility(editFacId, f);
                setEditFacId(null);
                toast.success("Facility updated!");
              }}
              onDelete={() => {
                deleteFacility(editFacId);
                setEditFacId(null);
                toast("Facility removed");
              }}
            />
          );
        })()}
    </>
  );
}

function Toggle({
  icon,
  label,
  on,
  onChange,
}: {
  icon?: React.ReactNode;
  label: string;
  on: boolean;
  onChange: () => void;
}) {
  return (
    <button onClick={onChange} className="w-full p-3 flex items-center gap-3 text-left">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      <span className="flex-1 text-sm">{label}</span>
      <span
        className={`relative w-10 h-6 rounded-full transition ${on ? "bg-primary" : "bg-muted-foreground/30"}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-background transition ${on ? "left-[1.125rem]" : "left-0.5"}`}
        />
      </span>
    </button>
  );
}

const FAC_TYPES: FacilityType[] = ["Pool", "Room", "Court", "Game", "Gym", "Banquet", "Other"];
const FAC_EMOJIS: Record<FacilityType, string> = {
  Pool: "🏊",
  Room: "🛏️",
  Court: "🎾",
  Game: "🎱",
  Gym: "🏋️",
  Banquet: "🏛️",
  Other: "📋",
};

function FacilityForm({
  title,
  initial,
  onClose,
  onSave,
  onDelete,
}: {
  title: string;
  initial?: Facility;
  onClose: () => void;
  onSave: (f: Omit<Facility, "id">) => void;
  onDelete?: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    type: initial?.type ?? ("Court" as FacilityType),
    rate: initial?.rate ?? 500,
    slotUnit: initial?.slotUnit ?? ("hour" as "hour" | "session" | "day"),
    capacity: initial?.capacity ?? 4,
    description: initial?.description ?? "",
    emoji: initial?.emoji ?? "🎾",
    active: initial?.active ?? true,
  });

  const valid = form.name.trim().length >= 2;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-background w-full max-w-md rounded-t-3xl max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg">{title}</h3>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                Facility Name
              </label>
              <input
                type="text"
                inputMode="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="e.g. Tennis Court 2"
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                Type
              </label>
              <div className="grid grid-cols-4 gap-1.5 mt-1">
                {FAC_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, type: t, emoji: FAC_EMOJIS[t] })}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-semibold border flex items-center justify-center gap-1 transition ${form.type === t ? "border-primary bg-primary/5 text-primary" : "border-border"}`}
                  >
                    <EmojiIcon emoji={FAC_EMOJIS[t]} className="w-3.5 h-3.5" />
                    <span>{t}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                  Rate (₹)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.rate}
                  onChange={(e) =>
                    setForm({ ...form, rate: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                  Per
                </label>
                <select
                  value={form.slotUnit}
                  onChange={(e) => setForm({ ...form, slotUnit: e.target.value as any })}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="hour">Hour</option>
                  <option value="session">Session</option>
                  <option value="day">Day</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                  Capacity
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                Description
              </label>
              <input
                type="text"
                inputMode="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="Short description..."
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <button
              type="button"
              onClick={() => onSave(form)}
              disabled={!valid}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition"
            >
              <Check className="w-4 h-4" /> Save
            </button>

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="w-full py-2.5 rounded-xl bg-muted text-destructive hover:bg-destructive/10 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Facility
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
