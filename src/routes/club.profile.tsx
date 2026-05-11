/**
 * Member profile — membership status, payment history, smart QR pass,
 * 1-click renew, accessibility/dark-mode toggles, consent switches, and
 * the connector that opens the RAKTIX POS for F&B / Bar orders.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useClub, SEED_PLANS } from "@/lib/club-store";
import { inr } from "@/lib/club-data";
import { CreditCard, QrCode, Sparkles, ShieldCheck, LogOut, ChefHat, Wine, Sun, Moon, Type, X, Check } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/profile")({
  component: Profile,
});

function Profile() {
  const { member, payments, prefs, togglePref, addPayment, resetMember, saveMember } = useClub();
  const [showPay, setShowPay] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!member) return null;

  const plan = SEED_PLANS.find((p) => p.id === member.planId) ?? SEED_PLANS[0];
  const expDays = Math.max(0, Math.ceil((member.expiresAt - Date.now()) / 86400000));
  const expiringSoon = expDays <= 7;

  const handleConsent = (k: "location" | "marketing" | "ai") => {
    saveMember({ ...member, consents: { ...member.consents, [k]: !member.consents[k] } });
    toast(`Consent updated — ${k}: ${!member.consents[k] ? "ON" : "OFF"}`);
  };

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <h1 className="font-display text-2xl font-bold">Profile</h1>
      </header>

      {/* Member card */}
      <section className="mx-4 rounded-2xl bg-foreground text-background p-5 relative overflow-hidden">
        <div className="flex items-center gap-3 relative">
          <div className="w-14 h-14 rounded-2xl bg-background/10 grid place-items-center text-3xl">{member.avatar}</div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase tracking-widest opacity-70">{plan.tier} member</div>
            <div className="font-display text-lg font-bold">{member.name}</div>
            <div className="text-xs opacity-70 truncate">{member.email}</div>
          </div>
          <button onClick={() => setShowQR(true)} className="p-2 rounded-lg bg-background/10" aria-label="Show pass QR">
            <QrCode className="w-5 h-5"/>
          </button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] relative">
          <div><div className="font-display font-bold text-base">{member.points}</div><div className="opacity-70">Points</div></div>
          <div><div className="font-display font-bold text-base">{plan.name}</div><div className="opacity-70">Plan</div></div>
          <div><div className={`font-display font-bold text-base ${expiringSoon ? "text-accent" : ""}`}>{expDays}d</div><div className="opacity-70">Expires</div></div>
        </div>
      </section>

      {/* Renew CTA */}
      <section className="px-4 mt-4">
        <button
          onClick={() => setShowPay(true)}
          className="w-full bg-primary text-primary-foreground rounded-2xl p-4 flex items-center gap-3 shadow-elegant"
        >
          <Sparkles className="w-5 h-5"/>
          <div className="text-left flex-1">
            <div className="font-semibold text-sm">{expiringSoon ? "Renew now & keep streak" : "1-click renewal"}</div>
            <div className="text-[11px] opacity-90">{plan.name} · {inr(plan.priceMonthly)}/mo · GST included</div>
          </div>
          <ArrowRight />
        </button>
      </section>

      {/* F&B link to POS sub-module */}
      <section className="px-4 mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button onClick={() => toast("F&B ordering coming soon", { description: "Powered by RAKTIX POS integration" })} className="bg-card border border-border rounded-2xl p-4 hover:border-primary transition text-left">
          <ChefHat className="w-5 h-5 text-primary"/>
          <div className="font-semibold text-sm mt-2">Order F&B</div>
          <div className="text-[11px] text-muted-foreground">Charge to your member account · powered by RAKTIX POS</div>
        </button>
        <button onClick={() => toast("Bar tab coming soon", { description: "Skip the queue with pre-orders" })} className="bg-card border border-border rounded-2xl p-4 hover:border-primary transition text-left">
          <Wine className="w-5 h-5 text-accent-foreground"/>
          <div className="font-semibold text-sm mt-2">Bar tab</div>
          <div className="text-[11px] text-muted-foreground">Pre-order at the lounge — skip the queue</div>
        </button>
      </section>

      {/* Payment history */}
      <section className="px-4 mt-6">
        <h3 className="font-display font-bold text-base mb-2">Payment history</h3>
        {payments.length === 0 ? (
          <p className="text-xs text-muted-foreground bg-muted/40 rounded-xl p-4 text-center">No payments yet. Renew to populate this list.</p>
        ) : (
          <div className="bg-card border border-border rounded-2xl divide-y divide-border">
            {payments.map((p) => (
              <div key={p.id} className="p-3 flex items-center gap-3">
                <CreditCard className="w-4 h-4 text-muted-foreground"/>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">{inr(p.amount)} <span className="font-normal text-muted-foreground">via {p.method}</span></div>
                  <div className="text-[11px] text-muted-foreground">{new Date(p.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-success">Paid</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Settings */}
      <section className="px-4 mt-6">
        <h3 className="font-display font-bold text-base mb-2">Preferences</h3>
        <div className="bg-card border border-border rounded-2xl divide-y divide-border">
          <Toggle icon={prefs.dark ? <Moon className="w-4 h-4"/> : <Sun className="w-4 h-4"/>} label="Dark mode" on={prefs.dark} onChange={() => togglePref("dark")} />
          <Toggle icon={<Type className="w-4 h-4"/>} label="Larger text (WCAG)" on={prefs.largeText} onChange={() => togglePref("largeText")} />
        </div>
      </section>

      {/* Consents */}
      <section className="px-4 mt-6">
        <h3 className="font-display font-bold text-base mb-2 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-success"/> Privacy & consents</h3>
        <div className="bg-card border border-border rounded-2xl divide-y divide-border">
          <Toggle label="Location tracking (geo check-in)" on={member.consents.location} onChange={() => handleConsent("location")} />
          <Toggle label="AI personalisation" on={member.consents.ai} onChange={() => handleConsent("ai")} />
          <Toggle label="Marketing emails" on={member.consents.marketing} onChange={() => handleConsent("marketing")} />
        </div>
        <p className="text-[10px] text-muted-foreground mt-2">Encrypted at rest (AES-256) · TLS in transit · GDPR / CCPA / DPDP compliant.</p>
      </section>

      <section className="px-4 mt-4">
        <Link to="/club/admin" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary transition">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-sm">Admin geofence setup</div>
            <div className="text-[11px] text-muted-foreground">Set club name, location radius and check-in boundary</div>
          </div>
          <ArrowRight />
        </Link>
      </section>

      <section className="px-4 mt-6 pb-6">
        <button
          onClick={() => { resetMember(); toast("Signed out — onboarding will restart"); }}
          className="w-full py-3 rounded-2xl bg-muted text-muted-foreground font-semibold text-sm flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4"/> Sign out & reset demo
        </button>
      </section>

      {showPay && (
        <PayModal
          plan={plan}
          onClose={() => setShowPay(false)}
          onPaid={(method) => {
            addPayment({ amount: plan.priceMonthly, method, planId: plan.id });
            toast.success(`Paid ${inr(plan.priceMonthly)} via ${method}`, { description: "Membership extended by 30 days · +100 pts" });
            setShowPay(false);
          }}
        />
      )}
      {showQR && <PassModal onClose={() => setShowQR(false)} memberId={member.id} planTier={plan.tier} />}
    </>
  );
}

function ArrowRight() {
  return <span aria-hidden className="text-lg">→</span>;
}

function Toggle({ icon, label, on, onChange }: { icon?: React.ReactNode; label: string; on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className="w-full p-3 flex items-center gap-3 text-left">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      <span className="flex-1 text-sm">{label}</span>
      <span className={`relative w-10 h-6 rounded-full transition ${on ? "bg-primary" : "bg-muted-foreground/30"}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-background transition ${on ? "left-[1.125rem]" : "left-0.5"}`}/>
      </span>
    </button>
  );
}

function PayModal({ plan, onClose, onPaid }: { plan: typeof SEED_PLANS[number]; onClose: () => void; onPaid: (m: "Card" | "UPI" | "Stripe" | "PayPal") => void }) {
  const [method, setMethod] = useState<"Card" | "UPI" | "Stripe" | "PayPal">("UPI");
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={onClose}>
      <div className="bg-background w-full max-w-md rounded-t-3xl p-5 max-h-[92dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display font-bold text-lg">Renew {plan.name}</h3>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-muted" aria-label="Close"><X className="w-4 h-4"/></button>
        </div>
        <p className="text-sm text-muted-foreground mb-3">{inr(plan.priceMonthly)} · 30 days · GST 18% included</p>
        <div className="grid grid-cols-2 gap-2">
          {(["UPI", "Card", "Stripe", "PayPal"] as const).map((m) => (
            <button key={m} onClick={() => setMethod(m)} className={`py-3 rounded-xl border text-sm font-semibold ${method === m ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>
              {m === "UPI" && "📱 "}{m === "Card" && "💳 "}{m === "Stripe" && "⚡ "}{m === "PayPal" && "🅿️ "}{m}
            </button>
          ))}
        </div>
        {method === "UPI" && (
          <div className="mt-3 rounded-xl border border-dashed border-border p-3 text-center">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?data=upi://pay?pa=raktix@upi%26pn=Raktix%26am=${plan.priceMonthly}&size=160x160&margin=0`}
              alt="UPI QR" width={160} height={160}
              className="mx-auto rounded-md bg-white p-2"
            />
            <p className="text-[11px] text-muted-foreground mt-2">Scan with any UPI app</p>
          </div>
        )}
        <button
          onClick={() => onPaid(method)}
          className="mt-4 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4"/> Pay {inr(plan.priceMonthly)}
        </button>
        <p className="text-[10px] text-center text-muted-foreground mt-2">Demo checkout — no real money is moved.</p>
      </div>
    </div>
  );
}

function PassModal({ onClose, memberId, planTier }: { onClose: () => void; memberId: string; planTier: string }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-background rounded-3xl p-6 max-w-xs w-full text-center" onClick={(e) => e.stopPropagation()}>
        <div className="text-[10px] font-bold uppercase tracking-widest text-primary">Smart Member Pass</div>
        <h3 className="font-display font-bold text-lg mt-1">Show at front desk</h3>
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent("RAKTIX-CLUB|MEM:" + memberId)}&size=220x220&margin=0`}
          alt="Member QR pass"
          width={220} height={220}
          className="mx-auto mt-4 rounded-md bg-white p-3"
        />
        <div className="mt-3 text-xs text-muted-foreground font-mono">{memberId.toUpperCase()}</div>
        <div className="mt-1 text-[10px] uppercase tracking-widest text-accent-foreground bg-accent/30 rounded-full px-3 py-1 inline-block">{planTier} TIER</div>
        <button onClick={onClose} className="mt-4 w-full py-2.5 rounded-xl bg-muted text-muted-foreground font-semibold text-sm">Close</button>
      </div>
    </div>
  );
}
