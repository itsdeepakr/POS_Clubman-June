/**
 * Member onboarding wizard:
 * Signup → verify email → profile → join club → plan → checkout → done.
 *
 * Each step has inline validation, undo (Back), and friendly micro-copy.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useClub, SEED_PLANS } from "@/lib/club-store";
import { inr } from "@/lib/club-data";
import { ArrowLeft, ArrowRight, Check, Mail, User as UserIcon, Sparkles, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/onboarding")({
  component: Onboarding,
});

const AVATARS = ["🎾", "🧘", "🏊", "🍷", "🏌️", "🎯", "🥋", "🏸"];

function Onboarding() {
  const nav = useNavigate();
  const { saveMember, addPayment, awardBadge, geofence } = useClub();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    name: "",
    email: "",
    code: "",
    avatar: AVATARS[0],
    planId: SEED_PLANS[1].id,
    method: "UPI" as "UPI" | "Card" | "Stripe" | "PayPal",
    consentLoc: true,
    consentMkt: false,
    consentAi: true,
  });

  const steps = ["Signup", "Verify", "Profile", "Plan", "Checkout"];
  const next = () => setStep((s) => Math.min(s + 1, steps.length));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = () => {
    const id = "m-" + Date.now();
    const plan = SEED_PLANS.find((p) => p.id === data.planId)!;
    saveMember({
      id,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      avatar: data.avatar,
      joinedAt: Date.now(),
      planId: plan.id,
      expiresAt: Date.now() + 30 * 86400000,
      points: 50,
      badges: [],
      consents: { location: data.consentLoc, marketing: data.consentMkt, ai: data.consentAi },
    });
    addPayment({ amount: plan.priceMonthly, method: data.method, planId: plan.id });
    awardBadge("b-newbie");
    toast.success(`Welcome to ${geofence.clubName}!`, { description: `${plan.name} unlocked · 50 + 100 pts earned` });
    nav({ to: "/club" });
  };

  return (
    <div className="flex flex-col min-h-screen md:min-h-[820px] bg-background">
      <header className="p-5 flex items-center gap-3 shrink-0">
        {step > 0 ? (
          <button onClick={back} aria-label="Back" className="p-2 rounded-full hover:bg-muted"><ArrowLeft className="w-4 h-4"/></button>
        ) : <div className="w-8"/>}
        <div className="flex-1">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition ${i <= step ? "bg-primary" : "bg-muted"}`}/>
            ))}
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mt-2">Step {step + 1} of {steps.length} · {steps[step]}</p>
        </div>
      </header>

      <main className="flex-1 px-6 pb-6 flex flex-col">
        {step === 0 && (
          <Step
            title="Welcome to Raktix Club"
            sub="One app for memberships, events, and the community."
            primary={{ label: "Continue", disabled: !data.email.includes("@") || data.email.length < 5, onClick: next }}
          >
            <Field label="Email" icon={<Mail className="w-4 h-4"/>}>
              <input
                type="email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })}
                placeholder="you@club.in"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-transparent text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <p className="text-[11px] text-muted-foreground mt-3">By continuing you agree to our terms. Encrypted at rest (AES-256), TLS in transit. GDPR / DPDP compliant.</p>
          </Step>
        )}

        {step === 1 && (
          <Step
            title="Verify your email"
            sub={`We sent a 6-digit code to ${data.email}. Demo code: 000000`}
            primary={{ label: "Verify", disabled: data.code.length !== 6, onClick: next }}
          >
            <Field label="6-digit code">
              <input
                inputMode="numeric" pattern="\d*" maxLength={6} value={data.code}
                onChange={(e) => setData({ ...data, code: e.target.value.replace(/\D/g, "") })}
                placeholder="000000"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-transparent text-2xl font-mono tracking-[0.5em] text-center focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <button onClick={() => setData({ ...data, code: "000000" })} className="text-xs text-primary font-semibold mt-3 self-start">
              Auto-fill demo code
            </button>
          </Step>
        )}

        {step === 2 && (
          <Step
            title="Tell us about you"
            sub="This is how the community will recognise you."
            primary={{ label: "Continue", disabled: data.name.trim().length < 2, onClick: next }}
          >
            <Field label="Full name" icon={<UserIcon className="w-4 h-4"/>}>
              <input
                value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Priya Sharma"
                className="w-full px-3 py-3 rounded-xl bg-muted border border-transparent text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </Field>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-4 mb-2">Avatar</p>
            <div className="grid grid-cols-4 gap-2">
              {AVATARS.map((a) => (
                <button key={a} onClick={() => setData({ ...data, avatar: a })}
                  className={`aspect-square rounded-2xl text-3xl grid place-items-center transition ${data.avatar === a ? "bg-primary/15 border-2 border-primary" : "bg-muted border-2 border-transparent"}`}>
                  {a}
                </button>
              ))}
            </div>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-4 mb-2 flex items-center gap-1.5"><ShieldCheck className="w-3 h-3"/> Consents</p>
            <div className="bg-card border border-border rounded-2xl divide-y divide-border">
              <ConsentRow label="Use my location for auto check-in" on={data.consentLoc} onChange={() => setData({ ...data, consentLoc: !data.consentLoc })} />
              <ConsentRow label="Personalise my feed with AI" on={data.consentAi} onChange={() => setData({ ...data, consentAi: !data.consentAi })} />
              <ConsentRow label="Send marketing updates" on={data.consentMkt} onChange={() => setData({ ...data, consentMkt: !data.consentMkt })} />
            </div>
          </Step>
        )}

        {step === 3 && (
          <Step title="Pick your plan" sub="Switch anytime. Cancel anytime. GST included." primary={{ label: "Continue", onClick: next }}>
            <div className="space-y-2">
              {SEED_PLANS.map((p) => (
                <button
                  key={p.id} onClick={() => setData({ ...data, planId: p.id })}
                  className={`w-full text-left rounded-2xl p-4 border-2 transition ${data.planId === p.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-primary">{p.tier}{p.popular && " · Popular"}</div>
                      <div className="font-display font-bold text-base mt-0.5">{p.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-bold text-lg">{inr(p.priceMonthly)}</div>
                      <div className="text-[10px] text-muted-foreground">/month</div>
                    </div>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {p.perks.map((perk) => (
                      <li key={perk} className="text-xs text-muted-foreground flex items-center gap-1.5"><Check className="w-3 h-3 text-success"/>{perk}</li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>
          </Step>
        )}

        {step === 4 && (
          <Step
            title="Confirm & pay"
            sub="Demo checkout — no real money is charged."
            primary={{ label: `Pay ${inr(SEED_PLANS.find((p) => p.id === data.planId)!.priceMonthly)}`, onClick: finish }}
          >
            <div className="bg-card border border-border rounded-2xl p-4">
              <div className="text-xs text-muted-foreground">You're paying for</div>
              <div className="flex items-center justify-between mt-1">
                <div className="font-semibold">{SEED_PLANS.find((p) => p.id === data.planId)!.name} · 30 days</div>
                <div className="font-display font-bold">{inr(SEED_PLANS.find((p) => p.id === data.planId)!.priceMonthly)}</div>
              </div>
            </div>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-4 mb-2">Payment method</p>
            <div className="grid grid-cols-2 gap-2">
              {(["UPI", "Card", "Stripe", "PayPal"] as const).map((m) => (
                <button key={m} onClick={() => setData({ ...data, method: m })}
                  className={`py-3 rounded-xl text-sm font-semibold border-2 ${data.method === m ? "border-primary bg-primary/5 text-primary" : "border-border"}`}>
                  {m === "UPI" && "📱 "}{m === "Card" && "💳 "}{m === "Stripe" && "⚡ "}{m === "PayPal" && "🅿️ "}{m}
                </button>
              ))}
            </div>
            <div className="mt-4 bg-accent/15 border border-accent/30 rounded-xl p-3 flex gap-2">
              <Sparkles className="w-4 h-4 text-accent-foreground shrink-0"/>
              <p className="text-xs">You'll start with <b>50 points</b> + the <b>First Step</b> badge for joining 🌱</p>
            </div>
          </Step>
        )}
      </main>
    </div>
  );
}

function Step({ title, sub, primary, children }: {
  title: string; sub: string;
  primary: { label: string; onClick: () => void; disabled?: boolean };
  children: React.ReactNode;
}) {
  return (
    <>
      <h1 className="font-display text-2xl font-bold leading-tight">{title}</h1>
      <p className="text-sm text-muted-foreground mt-1 mb-6">{sub}</p>
      <div className="flex-1">{children}</div>
      <button
        onClick={primary.onClick}
        disabled={primary.disabled}
        className="mt-6 w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 shadow-elegant"
      >
        {primary.label} <ArrowRight className="w-4 h-4"/>
      </button>
    </>
  );
}

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5 mb-1">{icon}{label}</span>
      {children}
    </label>
  );
}

function ConsentRow({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className="w-full p-3 flex items-center gap-3 text-left">
      <span className="flex-1 text-sm">{label}</span>
      <span className={`relative w-10 h-6 rounded-full transition ${on ? "bg-primary" : "bg-muted-foreground/30"}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-background transition ${on ? "left-[1.125rem]" : "left-0.5"}`}/>
      </span>
    </button>
  );
}
