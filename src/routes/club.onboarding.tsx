/**
 * Club Owner Setup Wizard — 3-step onboarding:
 * 1. Owner info (name, email, phone)
 * 2. Club details (name, type)
 * 3. Facilities selection
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useClub } from "@/lib/club-store";
import { SEED_FACILITIES, type FacilityType } from "@/lib/club-data";
import { ArrowLeft, ArrowRight, Building2, User, Mail, Phone, Check, Cpu } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/onboarding")({
  component: Onboarding,
});

const CLUB_TYPES = [
  { label: "Sports Club", emoji: "🏸" },
  { label: "Social Club", emoji: "🍷" },
  { label: "Fitness Club", emoji: "🏋️" },
  { label: "Country Club", emoji: "🏌️" },
  { label: "Community Centre", emoji: "🏘️" },
  { label: "Resort", emoji: "🏖️" },
];

function Onboarding() {
  const nav = useNavigate();
  const { saveOwner, members, switchRole } = useClub();
  const [showGate, setShowGate] = useState(true);
  const [selectedMemberId, setSelectedMemberId] = useState("m3");
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    clubName: "",
    clubType: CLUB_TYPES[0].label,
  });

  const steps = ["Owner", "Club", "Done"];
  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = () => {
    saveOwner({
      id: "owner-" + Date.now(),
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      clubName: data.clubName.trim(),
      clubType: data.clubType,
      setupAt: Date.now(),
    });
    toast.success("Club setup complete!", {
      description: "Your dashboard is ready. Add bookings, manage members.",
    });
    nav({ to: "/club" });
  };

  if (showGate) {
    return (
      <div className="flex flex-col min-h-screen bg-background justify-between p-6">
        <div className="flex flex-col items-center text-center mt-8">
          <img src="/raktix-logo.png" alt="Raktix Logo" className="w-16 h-16 object-contain mb-4" />
          <h1 className="font-display text-2xl font-black tracking-tight text-foreground">
            Raktix ClubMan
          </h1>
          <p className="text-xs text-muted-foreground max-w-xs mt-1">
            Enterprise Indian Club Operations ERP & Client Member Self-Service Portal
          </p>
        </div>

        <div className="my-auto space-y-5">
          {/* Card 1: Member Access */}
          <div className="p-5 rounded-3xl bg-card border border-border space-y-3.5 shadow-elegant">
            <div className="space-y-0.5">
              <span className="text-[10px] text-primary font-bold uppercase tracking-wider block">
                Client Gateway
              </span>
              <h2 className="text-base font-extrabold text-foreground">Enter Member Portal</h2>
              <p className="text-[11px] text-muted-foreground">
                Experience facility bookings, guest turnstile pass registrations, and ledger balance
                UPI pay sheets.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground block">
                Select simulated member account
              </label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-muted border border-input text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.membershipType} · {m.dues > 0 ? `Dues ₹${m.dues}` : "Clear"})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                saveOwner({
                  id: "owner-demo",
                  name: "Deepak Sharma",
                  email: "deepak@raktix.in",
                  phone: "+91 98765 43210",
                  clubName: "Greenfield Sports Club",
                  clubType: "Sports Club",
                  setupAt: Date.now(),
                });
                switchRole("member", selectedMemberId);
                toast.success(
                  `Welcome back, ${members.find((m) => m.id === selectedMemberId)?.name || "Member"}!`,
                );
                nav({ to: "/club/member" });
              }}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center justify-center gap-2 shadow-elegant active:scale-[0.98] transition"
            >
              <User className="w-4 h-4" /> Sign In as Member
            </button>
          </div>

          {/* Card 2: Admin Access */}
          <div className="p-5 rounded-3xl bg-card border border-border space-y-3.5 shadow-elegant">
            <div className="space-y-0.5">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
                Staff Operations
              </span>
              <h2 className="text-base font-extrabold text-foreground">Club Owner Console</h2>
              <p className="text-[11px] text-muted-foreground">
                Manage members, calendar reservations, billing ledgers, and AI turnstile metrics.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  saveOwner({
                    id: "owner-demo",
                    name: "Deepak Sharma",
                    email: "deepak@raktix.in",
                    phone: "+91 98765 43210",
                    clubName: "Greenfield Sports Club",
                    clubType: "Sports Club",
                    setupAt: Date.now(),
                  });
                  switchRole("owner");
                  toast.success("Logged in as Demo Administrator");
                  nav({ to: "/club" });
                }}
                className="py-2.5 px-3 rounded-xl bg-muted border border-border hover:bg-card text-[11px] font-bold text-foreground flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Check className="w-3.5 h-3.5 text-primary" /> Demo Login
              </button>
              <button
                type="button"
                onClick={() => setShowGate(false)}
                className="py-2.5 px-3 rounded-xl bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Building2 className="w-3.5 h-3.5" /> Setup New Club
              </button>
            </div>
          </div>

          {/* Card 3: Interactive Operational Sandbox */}
          <div className="p-5 rounded-3xl bg-card border border-border space-y-3.5 shadow-elegant bg-gradient-to-br from-card to-primary/5">
            <div className="space-y-0.5">
              <span className="text-[10px] text-primary font-bold uppercase tracking-wider block">
                Developer & Client Sandbox
              </span>
              <h2 className="text-base font-extrabold text-foreground">
                Operational Journey Sandbox
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Run an interactive, unbroken simulation of the complete member lifecycle: setup,
                DPDP onboarding, RFID check-in, tennis booking, table self-ordering, KDS cooking,
                and charge-to-ledger bill payments!
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                saveOwner({
                  id: "owner-demo",
                  name: "Deepak Sharma",
                  email: "deepak@raktix.in",
                  phone: "+91 98765 43210",
                  clubName: "Greenfield Sports Club",
                  clubType: "Sports Club",
                  setupAt: Date.now(),
                });
                switchRole("owner");
                toast.success("Sandbox initialized!");
                nav({ to: "/club/simulator" });
              }}
              className="w-full py-3 rounded-xl bg-accent text-accent-foreground font-semibold text-xs flex items-center justify-center gap-2 shadow-elegant active:scale-[0.98] transition hover:opacity-95"
            >
              <Cpu className="w-4 h-4" /> Launch Sandbox Simulator
            </button>
          </div>
        </div>

        <div className="text-center">
          <span className="text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground">
            Raktix ClubMan · Version 2.4.0
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="p-5 flex items-center gap-3 shrink-0">
        {step > 0 ? (
          <button
            onClick={back}
            aria-label="Back"
            className="p-2 rounded-full hover:bg-muted active:bg-muted"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        ) : (
          <div className="w-8" />
        )}
        <div className="flex-1">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition ${i <= step ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mt-2">
            Step {step + 1} of {steps.length} · {steps[step]}
          </p>
        </div>
      </header>

      <main className="flex-1 px-6 pb-6 flex flex-col">
        {step === 0 && (
          <StepWrap
            title="Welcome to Raktix Club"
            sub="Set up your club management in 2 minutes."
            btnLabel="Continue"
            btnDisabled={!data.name.trim() || !data.email.includes("@") || data.email.length < 5}
            onNext={next}
          >
            <Field label="Your Name" icon={<User className="w-4 h-4" />}>
              <input
                type="text"
                autoComplete="name"
                inputMode="text"
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="Deepak Sharma"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <div className="h-3" />
            <Field label="Email" icon={<Mail className="w-4 h-4" />}>
              <input
                type="email"
                autoComplete="email"
                inputMode="email"
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="you@club.in"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <div className="h-3" />
            <Field label="Phone" icon={<Phone className="w-4 h-4" />}>
              <input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={data.phone}
                onChange={(e) => setData({ ...data, phone: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
          </StepWrap>
        )}

        {step === 1 && (
          <StepWrap
            title="About your club"
            sub="Tell us your club name and type."
            btnLabel="Finish Setup"
            btnDisabled={!data.clubName.trim()}
            onNext={finish}
          >
            <Field label="Club Name" icon={<Building2 className="w-4 h-4" />}>
              <input
                type="text"
                autoComplete="organization"
                inputMode="text"
                value={data.clubName}
                onChange={(e) => setData({ ...data, clubName: e.target.value })}
                onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                placeholder="Greenfield Sports Club"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-4 mb-2">
              Club Type
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CLUB_TYPES.map((ct) => (
                <button
                  key={ct.label}
                  type="button"
                  onClick={() => setData({ ...data, clubType: ct.label })}
                  className={`text-left rounded-xl p-3 border-2 transition ${data.clubType === ct.label ? "border-primary bg-primary/5" : "border-border bg-card"}`}
                >
                  <span className="text-2xl">{ct.emoji}</span>
                  <div className="text-sm font-semibold mt-1">{ct.label}</div>
                </button>
              ))}
            </div>
          </StepWrap>
        )}
      </main>
    </div>
  );
}

function StepWrap({
  title,
  sub,
  btnLabel,
  btnDisabled,
  onNext,
  children,
}: {
  title: string;
  sub: string;
  btnLabel: string;
  btnDisabled?: boolean;
  onNext: () => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <h1 className="font-display text-2xl font-bold leading-tight">{title}</h1>
      <p className="text-sm text-muted-foreground mt-1 mb-6">{sub}</p>
      <div className="flex-1">{children}</div>
      <button
        type="button"
        onClick={onNext}
        disabled={btnDisabled}
        className="mt-6 w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 shadow-elegant active:scale-[0.98] transition"
      >
        {btnLabel} <ArrowRight className="w-4 h-4" />
      </button>
    </>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5 mb-1">
        {icon}
        {label}
      </span>
      {children}
    </div>
  );
}
