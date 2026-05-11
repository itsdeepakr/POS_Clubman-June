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
import { ArrowLeft, ArrowRight, Building2, User, Mail, Phone, Check } from "lucide-react";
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
  const { saveOwner } = useClub();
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
    toast.success("Club setup complete!", { description: "Your dashboard is ready. Add bookings, manage members." });
    nav({ to: "/club" });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="p-5 flex items-center gap-3 shrink-0">
        {step > 0 ? (
          <button onClick={back} aria-label="Back" className="p-2 rounded-full hover:bg-muted active:bg-muted">
            <ArrowLeft className="w-4 h-4"/>
          </button>
        ) : <div className="w-8"/>}
        <div className="flex-1">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition ${i <= step ? "bg-primary" : "bg-muted"}`}/>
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
            <Field label="Your Name" icon={<User className="w-4 h-4"/>}>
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
            <div className="h-3"/>
            <Field label="Email" icon={<Mail className="w-4 h-4"/>}>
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
            <div className="h-3"/>
            <Field label="Phone" icon={<Phone className="w-4 h-4"/>}>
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
            <Field label="Club Name" icon={<Building2 className="w-4 h-4"/>}>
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
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-4 mb-2">Club Type</p>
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

function StepWrap({ title, sub, btnLabel, btnDisabled, onNext, children }: {
  title: string; sub: string; btnLabel: string; btnDisabled?: boolean; onNext: () => void; children: React.ReactNode;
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
        {btnLabel} <ArrowRight className="w-4 h-4"/>
      </button>
    </>
  );
}

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5 mb-1">{icon}{label}</span>
      {children}
    </div>
  );
}
