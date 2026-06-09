import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, CreditCard, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/subscription")({
  component: Subscription,
});

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 999,
    ai: 299,
    blurb: "1 outlet · small cafe / QSR",
    features: [
      "Billing & KOT",
      "Menu management",
      "Basic reports",
      "UPI/Card/Cash",
      "Offline sync",
      "1 admin user",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: 1999,
    ai: 499,
    blurb: "Growing single outlet",
    features: [
      "Everything in Starter",
      "Inventory & recipes",
      "CRM & loyalty",
      "KDS & online ordering",
      "3 users",
      "Advanced reports",
    ],
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 3999,
    ai: 999,
    blurb: "Multi-station busy restaurant",
    features: [
      "Everything in Growth",
      "Central kitchen",
      "10 users",
      "Loyalty campaigns",
      "Integrations",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 0,
    ai: 0,
    blurb: "Chains / franchises",
    features: [
      "Multi-outlet control",
      "Custom integrations",
      "SLA + dedicated CSM",
      "Custom AI bundle",
      "Unlimited users",
      "On-prem option",
    ],
  },
];

function Subscription() {
  const [active, setActive] = useState("growth");
  const [annual, setAnnual] = useState(false);
  const [withAI, setWithAI] = useState(true);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1400px] space-y-6 lg:space-y-8">
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-primary" />
            Subscription
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            14-day free trial · GST invoice · UPI/Cards/Net banking
          </p>
        </div>
        <div className="flex items-center gap-4 bg-card border border-border rounded-full p-1.5 shadow-soft">
          <button
            onClick={() => setAnnual(false)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold ${!annual ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold ${annual ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            Annual <span className="ml-1 text-[10px] opacity-80">save 2 mo</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLANS.map((p) => {
          const isActive = active === p.id;
          const baseDisplay =
            p.price === 0
              ? "Custom"
              : annual
                ? `₹${(p.price * 10).toLocaleString("en-IN")}/yr`
                : `₹${p.price.toLocaleString("en-IN")}/mo`;
          return (
            <div
              key={p.id}
              className={`relative rounded-2xl border-2 p-6 transition ${isActive ? "border-primary bg-card shadow-elegant" : "border-border bg-card"} ${p.popular && !isActive ? "ring-2 ring-accent/40" : ""}`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-6 text-[10px] font-bold uppercase tracking-wider bg-accent text-accent-foreground px-2 py-1 rounded-full">
                  Most popular
                </span>
              )}
              <h3 className="font-display font-bold text-xl">{p.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">{p.blurb}</p>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold">{baseDisplay}</span>
              </div>
              {p.price > 0 && (
                <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-accent" />+ ₹{p.ai}/mo for AI add-on
                </p>
              )}
              <ul className="mt-5 space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setActive(p.id)}
                className={`mt-6 w-full py-2.5 rounded-md font-semibold text-sm ${isActive ? "bg-primary-gradient text-primary-foreground shadow-elegant" : "bg-muted hover:bg-primary/10"}`}
              >
                {isActive ? "Selected" : p.price === 0 ? "Contact Sales" : "Choose Plan"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 shadow-soft">
        <h2 className="font-display font-bold text-lg mb-4">Checkout</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Row label="Plan" value={PLANS.find((p) => p.id === active)!.name} />
            <Row label="Billing" value={annual ? "Annual (pay 10, get 12)" : "Monthly"} />
            <label className="flex items-center justify-between p-3 rounded-md bg-muted cursor-pointer">
              <span className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                AI Add-on
              </span>
              <input
                type="checkbox"
                checked={withAI}
                onChange={(e) => setWithAI(e.target.checked)}
                className="accent-primary"
              />
            </label>
          </div>
          <CheckoutSummary planId={active} annual={annual} withAI={withAI} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm py-2 border-b border-border">
      <span className="text-muted-foreground">{label}</span>
      <b>{value}</b>
    </div>
  );
}

function CheckoutSummary({
  planId,
  annual,
  withAI,
}: {
  planId: string;
  annual: boolean;
  withAI: boolean;
}) {
  const plan = PLANS.find((p) => p.id === planId)!;
  if (plan.price === 0) {
    return (
      <div className="rounded-xl bg-primary-gradient text-primary-foreground p-6">
        <h3 className="font-display font-bold text-lg">Enterprise</h3>
        <p className="text-sm opacity-90 mt-1">
          Talk to our team for custom pricing, SLAs, and onboarding.
        </p>
        <button
          onClick={() => toast.success("Sales team will reach out within 24h")}
          className="mt-4 w-full py-2.5 rounded-md bg-primary-foreground text-primary font-semibold"
        >
          Request a Call
        </button>
      </div>
    );
  }
  const months = annual ? 10 : 1;
  const base = plan.price * months;
  const ai = withAI ? plan.ai * months : 0;
  const subtotal = base + ai;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return (
    <div className="rounded-xl border border-border p-5 bg-muted/30">
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Plan ({annual ? "10 mo" : "1 mo"})</span>
          <span>₹{base.toLocaleString("en-IN")}</span>
        </div>
        {withAI && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">AI Add-on</span>
            <span>₹{ai.toLocaleString("en-IN")}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted-foreground">GST (18%)</span>
          <span>₹{gst.toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between font-display font-bold text-lg pt-3 border-t border-border">
          <span>Total</span>
          <span>₹{total.toLocaleString("en-IN")}</span>
        </div>
      </div>
      <button
        onClick={() =>
          toast.success("Subscription activated", {
            description: `${plan.name} plan · GST invoice mailed.`,
          })
        }
        className="mt-5 w-full py-3 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant"
      >
        Pay ₹{total.toLocaleString("en-IN")} via UPI / Card
      </button>
      <p className="text-[11px] text-muted-foreground mt-3 text-center">
        Auto-renew · Cancel anytime · GST-ready invoice
      </p>
    </div>
  );
}
