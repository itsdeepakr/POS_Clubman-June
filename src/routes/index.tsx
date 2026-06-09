import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Shield,
  ChefHat,
  Boxes,
  Users,
  BarChart3,
  CreditCard,
  Brain,
  Check,
  ShoppingCart,
  Trophy,
  CalendarDays,
  Lock,
  Cpu,
  Layers,
  Smartphone,
  CheckCircle,
  Wifi,
  Smartphone as PhoneIcon,
  ShieldAlert,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Entry,
});

function Entry() {
  const variant = import.meta.env.VITE_APP_VARIANT;
  if (variant === "pos") return <Navigate to="/app" replace />;
  if (variant === "club") return <Navigate to="/club" replace />;

  // Combined mode — detect mobile to show app chooser vs desktop landing
  const isMobile =
    typeof window !== "undefined" &&
    (window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent));
  if (isMobile) return <AppChooser />;
  return <Landing />;
}

function AppChooser() {
  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col items-center justify-center p-6 select-none">
      <img src="/raktix-logo.png" alt="Raktix Logo" className="w-16 h-16 object-contain mb-4" />
      <h1 className="font-display text-3xl font-bold">Raktix</h1>
      <p className="text-sm text-muted-foreground mt-1 mb-8">Choose your workspace</p>
      <div className="w-full max-w-xs space-y-3">
        <Link
          to="/app"
          className="flex items-center gap-4 w-full p-5 rounded-2xl border-2 border-border bg-card hover:border-primary transition active:scale-[0.98] shadow-soft"
        >
          <div className="w-12 h-12 rounded-xl bg-primary/15 grid place-items-center shrink-0">
            <ShoppingCart className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-lg leading-none">POS Billing</div>
            <div className="text-xs text-muted-foreground mt-1">
              Orders, KDS, menu, inventory, CRM, reports
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </Link>
        <Link
          to="/club"
          className="flex items-center gap-4 w-full p-5 rounded-2xl border-2 border-border bg-card hover:border-primary transition active:scale-[0.98] shadow-soft"
        >
          <div className="w-12 h-12 rounded-xl bg-accent/15 grid place-items-center shrink-0">
            <Trophy className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-lg leading-none">Club Management</div>
            <div className="text-xs text-muted-foreground mt-1">
              Members, events, check-in, community, AI
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </Link>
      </div>
      <p className="text-[10px] text-muted-foreground mt-8">
        Demo mode · All data stored on-device
      </p>
    </div>
  );
}

function Landing() {
  const [product, setProduct] = useState<"pos" | "club">("pos");

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-sans">
      <Nav activeProduct={product} setProduct={setProduct} />
      <Hero activeProduct={product} setProduct={setProduct} />
      <Logos activeProduct={product} />
      <Features activeProduct={product} />
      <Showcase activeProduct={product} />
      <Pricing activeProduct={product} />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav({
  activeProduct,
  setProduct,
}: {
  activeProduct: "pos" | "club";
  setProduct: (p: "pos" | "club") => void;
}) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/70 border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/raktix-logo.png" alt="Raktix Logo" className="w-9 h-9 object-contain" />
          <div>
            <div className="font-display font-bold leading-none">RAKTIX</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5 font-bold">
              Enterprise Suites
            </div>
          </div>
        </Link>

        {/* Product Toggle Tabs in Navigation */}
        <div className="flex bg-muted p-1 rounded-xl border border-border">
          <button
            onClick={() => setProduct("pos")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeProduct === "pos"
                ? "bg-card text-foreground shadow-elegant"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Restaurant POS
          </button>
          <button
            onClick={() => setProduct("club")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeProduct === "club"
                ? "bg-card text-foreground shadow-elegant"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" /> Club Management
          </button>
        </div>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition">
            Features
          </a>
          <a href="#showcase" className="hover:text-foreground transition">
            Tech Specs
          </a>
          <a href="#pricing" className="hover:text-foreground transition">
            Pricing
          </a>
        </div>

        <Link
          to={activeProduct === "pos" ? "/app" : "/club"}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-gradient text-primary-foreground font-semibold text-sm shadow-elegant hover:opacity-95 transition"
        >
          Open App <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
}

function Hero({
  activeProduct,
  setProduct,
}: {
  activeProduct: "pos" | "club";
  setProduct: (p: "pos" | "club") => void;
}) {
  return (
    <section className="relative overflow-hidden bg-hero-gradient pt-16 pb-20">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5">
            <Sparkles className="w-3 h-3" /> India's #1 Operating Platform
          </div>

          {activeProduct === "pos" ? (
            <div className="animate-fadeIn">
              <h1 className="font-display text-5xl md:text-6xl font-extrabold leading-[1.05] text-balance">
                Zero-latency billing. <span className="text-primary">AI</span> that guards your
                margins. One system.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground text-balance">
                RAKTIX POS replaces 6 separate tools your restaurant runs today. 3-click billing,
                live kitchen display, recipe-aware auto-deduct inventory, GST invoicing, CRM loyalty
                tiers — and an AI copilot that catches margin leaks before they hit your P&L.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant hover:opacity-95"
                >
                  Launch POS Demo <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setProduct("club")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-border bg-card font-semibold hover:border-primary transition"
                >
                  Explore Club Suite <Trophy className="w-4 h-4 text-primary" />
                </button>
              </div>
              <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> 14-day free trial
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> Works offline
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> GST-ready invoicing
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> No hardware lock-in
                </span>
              </div>
            </div>
          ) : (
            <div className="animate-fadeIn">
              <h1 className="font-display text-5xl md:text-6xl font-extrabold leading-[1.05] text-balance">
                India's first DPDP-compliant{" "}
                <span className="text-primary">Club ERP. Period.</span>
              </h1>
              <p className="mt-4 text-lg text-muted-foreground text-balance">
                Your members deserve biometric turnstile gates. Your accountant deserves zero
                reconciliation errors. Raktix ClubMan is the only system that handles court
                bookings, member ledgers, IoT access control, and UPI AutoPay — with every piece
                of PII encrypted under AES-GCM-256.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/club"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant hover:opacity-95"
                >
                  Launch ERP Console <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setProduct("pos")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-border bg-card font-semibold hover:border-primary transition"
                >
                  Explore POS Suite <ShoppingCart className="w-4 h-4 text-primary" />
                </button>
              </div>
              <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> DPDP Compliant
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> IoT Gate Sockets
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-success" /> UPI Autopay
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Mockup depending on Active Product */}
        <div className="relative">
          <div className="absolute -inset-8 bg-primary/10 blur-3xl rounded-full" />
          <div className="relative bg-sidebar text-sidebar-foreground rounded-2xl shadow-elegant border border-sidebar-border overflow-hidden">
            {activeProduct === "pos" ? <POSMockup /> : <ClubMockup />}
          </div>
        </div>
      </div>
    </section>
  );
}

function POSMockup() {
  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between px-5 py-3 border-b border-sidebar-border bg-sidebar-accent/40">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-destructive/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-warning/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-success/70" />
        </div>
        <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">
          RAKTIX · Live POS
        </div>
        <div className="text-[10px] text-sidebar-foreground/60">7:42 PM</div>
      </div>
      <div className="grid grid-cols-3 gap-0">
        <div className="col-span-2 p-5 border-r border-sidebar-border space-y-3">
          <div className="text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider">
            Mains · Tap to add
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["🍛", "Butter Chicken", "₹380"],
              ["🍲", "Paneer Masala", "₹320"],
              ["🥘", "Dal Makhani", "₹260"],
              ["🍚", "Chicken Biryani", "₹340"],
              ["🌿", "Veg Biryani", "₹280"],
              ["🍙", "Jeera Rice", "₹180"],
            ].map(([e, n, p]) => (
              <div key={n} className="bg-sidebar-accent/60 rounded-lg p-3">
                <div className="text-2xl">{e}</div>
                <div className="mt-1.5 text-[11px] font-semibold leading-tight">{n}</div>
                <div className="text-[10px] text-primary font-bold mt-0.5">{p}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="p-5 space-y-3">
          <div className="text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider">
            Table T7
          </div>
          {[
            ["🍛", "Butter Chicken", "×1"],
            ["🫓", "Garlic Naan", "×2"],
            ["🥭", "Mango Lassi", "×2"],
          ].map(([e, n, q]) => (
            <div key={n} className="flex items-center justify-between text-xs">
              <span>
                {e} {n}
              </span>
              <span className="font-bold text-sidebar-foreground/80">{q}</span>
            </div>
          ))}
          <div className="border-t border-sidebar-border pt-3 mt-3">
            <div className="flex justify-between text-[11px] text-sidebar-foreground/60">
              <span>Subtotal</span>
              <span>₹780</span>
            </div>
            <div className="flex justify-between text-[11px] text-sidebar-foreground/60">
              <span>GST 5%</span>
              <span>₹39</span>
            </div>
            <div className="flex justify-between font-display font-bold mt-1">
              <span>Total</span>
              <span>₹819</span>
            </div>
          </div>
          <button className="w-full py-2 rounded-md bg-primary-gradient text-primary-foreground text-xs font-bold">
            Send to Kitchen
          </button>
        </div>
      </div>
    </div>
  );
}

function ClubMockup() {
  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between px-5 py-3 border-b border-sidebar-border bg-sidebar-accent/40">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-destructive/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-warning/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-success/70" />
        </div>
        <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">
          RAKTIX · ClubMan OS
        </div>
        <div className="text-[10px] text-sidebar-foreground/60">Active Session</div>
      </div>
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-sidebar-accent/60 rounded-xl border border-sidebar-border/40">
            <span className="text-[8px] uppercase tracking-wider text-muted-foreground block">
              Active Members
            </span>
            <span className="text-lg font-black text-foreground block mt-1">1,248</span>
            <span className="text-[9px] text-success font-semibold flex items-center gap-0.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-success" /> 98% Active
            </span>
          </div>
          <div className="p-3 bg-sidebar-accent/60 rounded-xl border border-sidebar-border/40">
            <span className="text-[8px] uppercase tracking-wider text-muted-foreground block">
              Turnstile Scans
            </span>
            <span className="text-lg font-black text-foreground block mt-1">342</span>
            <span className="text-[9px] text-primary font-semibold block mt-0.5">Today</span>
          </div>
          <div className="p-3 bg-sidebar-accent/60 rounded-xl border border-sidebar-border/40">
            <span className="text-[8px] uppercase tracking-wider text-muted-foreground block">
              Outstanding Ledger
            </span>
            <span className="text-lg font-black text-primary block mt-1">₹4.8L</span>
            <span className="text-[9px] text-muted-foreground block mt-0.5">Collection phase</span>
          </div>
        </div>
        <div className="bg-sidebar-accent/40 rounded-xl p-3 border border-sidebar-border/40 space-y-2">
          <div className="flex items-center justify-between border-b border-sidebar-border pb-1.5">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-foreground flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 text-primary" /> Active Court Reservations
            </span>
            <span className="text-[9px] text-muted-foreground">Today</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] p-1.5 rounded-lg bg-sidebar/60">
              <span className="font-semibold text-foreground">Tennis Court 1</span>
              <span className="text-muted-foreground">18:00 - 19:00</span>
              <span className="bg-primary/20 text-primary font-black px-1.5 py-0.5 rounded text-[8px]">
                Devendra Sharma
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] p-1.5 rounded-lg bg-sidebar/60">
              <span className="font-semibold text-foreground">Badminton Hall 2</span>
              <span className="text-muted-foreground">19:30 - 20:30</span>
              <span className="bg-success/20 text-success font-black px-1.5 py-0.5 rounded text-[8px]">
                Vikram Patel
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Logos({ activeProduct }: { activeProduct: "pos" | "club" }) {
  const posStats = [
    { v: "<1.8s", l: "avg. checkout time" },
    { v: "6-in-1", l: "tools replaced" },
    { v: "99.97%", l: "uptime SLA" },
    { v: "₹999", l: "/mo starting" },
  ];

  const clubStats = [
    { v: "AES-256", l: "PII encryption" },
    { v: "<100ms", l: "gate validation" },
    { v: "₹0", l: "reconciliation leaks" },
    { v: "60s", l: "QR pass expiry" },
  ];

  const stats = activeProduct === "pos" ? posStats : clubStats;

  return (
    <section className="border-y border-border bg-card/30">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.l} className="text-center md:text-left animate-fadeIn">
            <div className="font-display text-3xl font-bold text-primary">{s.v}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features({ activeProduct }: { activeProduct: "pos" | "club" }) {
  const posFeatures = [
    {
      icon: Zap,
      title: "3-Click Billing",
      body: "Tap table → tap items → send to kitchen. Split bills, multi-tender, UPI/card/cash — all under 1.8 seconds. Works offline.",
    },
    {
      icon: ChefHat,
      title: "Live Kitchen Display",
      body: "Color-coded KOT tickets with age tracking. One-tap status updates. Your kitchen crew never asks 'which order?' again.",
    },
    {
      icon: Boxes,
      title: "Recipe-Aware Inventory",
      body: "Every sale auto-deducts exact ingredient quantities. Get reorder alerts 48 hours before you stock out. Cut food waste by up to 30%.",
    },
    {
      icon: Users,
      title: "CRM & Loyalty Engine",
      body: "Auto-tier customers (Bronze→Gold→Platinum). Run birthday campaigns. Repeat visit rate up 22% on average.",
    },
    {
      icon: BarChart3,
      title: "Actionable Reports",
      body: "Revenue by hour, payment mix, category margins, staff performance, food-cost variance — all in real-time. Not next-morning.",
    },
    {
      icon: CreditCard,
      title: "GST Subscription Billing",
      body: "Self-serve checkout, auto-renew, dunning retries, GSTIN-validated invoices — built in. No third-party billing tool needed.",
    },
  ];

  const clubFeatures = [
    {
      icon: Shield,
      title: "DPDP PII Crypto Vault",
      body: "AES-GCM-256 local encryption for every Aadhaar and phone number. SHA-256 salted hashing for server-side index matching. Full DPDP Act 2026 compliance.",
    },
    {
      icon: CalendarDays,
      title: "Court & Facility Scheduling",
      body: "Drag-and-drop calendar for tennis, badminton, pool, gym. Instant ₹ booking charges to member ledgers. Zero double-bookings.",
    },
    {
      icon: Cpu,
      title: "IoT Biometric Turnstiles",
      body: "60-second expiring QR passes with HMAC signatures. Spintly BLE, VersionX RFID integration. Screenshotted passes are cryptographically useless.",
    },
    {
      icon: Lock,
      title: "Immutable Audit Blockchain",
      body: "Every override, discount, and drawer open is SHA-256 chained. Tamper detection is automatic. Zero leakage, zero disputes.",
    },
    {
      icon: Smartphone,
      title: "Member Self-Service Portal",
      body: "Members book courts, register guest passes, view ledger statements, and settle dues via UPI — without calling the front desk.",
    },
    {
      icon: Layers,
      title: "F&B POS Ledger Sync",
      body: "Restaurant charges hit member ledgers in real-time. Credit ceiling enforcement at billing. No more unsigned chits.",
    },
  ];

  const features = activeProduct === "pos" ? posFeatures : clubFeatures;

  return (
    <section id="features" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Operational core
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold text-balance">
            {activeProduct === "pos"
              ? "Everything your restaurant needs. Cleaner, faster, AI-native."
              : "The only Club ERP built for Indian compliance and scale."}
          </h2>
          <p className="mt-4 text-muted-foreground text-balance">
            {activeProduct === "pos"
              ? "Other POS systems give you billing. Raktix gives you an operating system — with AI that learns your restaurant's patterns and protects every rupee."
              : "Legacy club software wasn't built for DPDP, IoT gates, or UPI AutoPay. Raktix ClubMan was. From day one."}
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-elegant transition animate-fadeIn"
            >
              <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary grid place-items-center mb-4">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Showcase({ activeProduct }: { activeProduct: "pos" | "club" }) {
  const posAiList = [
    "AI Menu Digitizer — photo to menu in 30s",
    "Demand Sensing — predict hour-wise rush",
    "Waste & Recipe Optimizer",
    "Dynamic Margin Guard",
    "Smart Upsell Copilot",
    "Manager Copilot Chat",
  ];

  const clubSecurityList = [
    "DPDP Section 12 SLA compliance timers",
    "Encrypted local database (SQLCipher)",
    "Parental Consent Age-gate automation",
    "Granular Rule 3 opt-in consents",
    "Cryptographic data principal audit logs",
    "Spintly BLE / VersionX IoT APIs",
  ];

  return (
    <section id="showcase" className="py-24 bg-sidebar text-sidebar-foreground">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        {activeProduct === "pos" ? (
          <div className="animate-fadeIn space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent bg-accent/10 border border-accent/30 rounded-full px-3 py-1.5">
                <Brain className="w-3 h-3 text-accent" /> The differentiator
              </div>
              <h2 className="mt-4 font-display text-4xl font-bold text-balance">
                An AI brain that protects every rupee of margin.
              </h2>
              <p className="mt-4 text-sidebar-foreground/70 max-w-xl">
                Every recommendation is explainable, editable, and traceable to live data. No black
                boxes — just operators making sharper decisions.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {posAiList.map((a) => (
                <div key={a} className="flex items-start gap-2 text-sm">
                  <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  {a}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="animate-fadeIn space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent bg-accent/10 border border-accent/30 rounded-full px-3 py-1.5">
                <Shield className="w-3 h-3 text-accent" /> Enterprise Compliance
              </div>
              <h2 className="mt-4 font-display text-4xl font-bold text-balance">
                Immutable audit blockchain protecting every asset.
              </h2>
              <p className="mt-4 text-sidebar-foreground/70 max-w-xl">
                Manual overrides, biometric matches, and cash drawer void actions are chained
                sequentially with SHA-256 hashes, preventing catalog leakages.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {clubSecurityList.map((s) => (
                <div key={s} className="flex items-start gap-2 text-sm">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  {s}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Console Mockup depending on active product */}
        {activeProduct === "pos" ? (
          <div className="bg-sidebar-accent/40 border border-sidebar-border rounded-2xl p-6 space-y-4 animate-fadeIn">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-sidebar-foreground/60">
              <Brain className="w-3.5 h-3.5 text-accent" /> Manager Copilot
            </div>
            <div className="space-y-3">
              <div className="bg-primary/15 text-sm rounded-2xl rounded-bl-sm px-4 py-2.5 max-w-[80%]">
                Why did sales drop on Tuesday?
              </div>
              <div className="bg-sidebar text-sm rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[90%] ml-auto border border-sidebar-border">
                Tuesday revenue fell 18% vs trailing avg. Driver: 3 lunch covers (T4, T9, T11)
                cancelled after 12-min KOT delay. Recommendation: add 1 prep cook on Tue lunch +
                pre-batch dal makhani.
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-sidebar-accent/40 border border-sidebar-border rounded-2xl p-6 space-y-4 animate-fadeIn">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-sidebar-foreground/60">
              <Lock className="w-3.5 h-3.5 text-accent" /> Audit Blockchain Inspector
            </div>
            <div className="space-y-2.5 font-mono text-[10px]">
              <div className="p-2.5 rounded-lg bg-sidebar/80 border border-sidebar-border">
                <div className="flex justify-between font-sans text-accent font-bold">
                  <span>BLOCK #1</span>
                  <span>TURNSTILE_CHECK_IN</span>
                </div>
                <div className="mt-1">Details: Devendra Sharma gate entry pass disengage</div>
                <div className="text-muted-foreground mt-0.5">
                  Hash: 55bab7163770d47d483321528646b9a2c2ffab623db2e8ab58cda289dfb8c2ee
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-sidebar/80 border border-sidebar-border">
                <div className="flex justify-between font-sans text-accent font-bold">
                  <span>BLOCK #2</span>
                  <span>CAPTAIN_OVERRIDE</span>
                </div>
                <div className="mt-1">Details: Table T4 order KOT bypassed (Rahul PIN 1234)</div>
                <div className="text-muted-foreground mt-0.5">
                  Hash: 5f489898c8ef4a148a04b952285d04008995337f72c073104c9ffabce88bbabf
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Pricing({ activeProduct }: { activeProduct: "pos" | "club" }) {
  const posPlans = [
    {
      n: "Starter",
      p: 999,
      b: "1 outlet · cafe / QSR",
      f: ["Billing & KOT", "Menu", "Basic reports", "1 admin"],
    },
    {
      n: "Growth",
      p: 1999,
      b: "Single outlet · 2 counters",
      f: ["Inventory & CRM", "KDS + online ordering", "3 users"],
      pop: true,
    },
    {
      n: "Pro",
      p: 3999,
      b: "Multi-station busy",
      f: ["Central kitchen", "10 users", "Loyalty", "Integrations"],
    },
  ];

  const clubPlans = [
    {
      n: "Club Lite",
      p: 4999,
      b: "Up to 500 members · Sports only",
      f: ["Member Registry", "Court Scheduling", "1 admin console", "UPI billing"],
    },
    {
      n: "Club Enterprise",
      p: 14999,
      b: "Busy clubs · Multi-facility",
      f: ["IoT Gate Turnstiles", "PII Crypto Vault", "Ledger POS Integration", "Unlimited staff"],
      pop: true,
    },
    {
      n: "Resort Elite",
      p: 29999,
      b: "Resort + Multi-tenant outlets",
      f: ["Chain Ledger Audit", "Guest Voucher Desk", "Custom integrations", "Dedicated cloud"],
    },
  ];

  const plans = activeProduct === "pos" ? posPlans : clubPlans;

  return (
    <section id="pricing" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Simple pricing
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold">Built for Indian SMB cash flow</h2>
          <p className="mt-4 text-muted-foreground">
            14-day trial · Pay 10 months get 12 on annual · GST-ready
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-12 max-w-5xl mx-auto">
          {plans.map((p) => (
            <div
              key={p.n}
              className={`relative rounded-2xl border-2 p-7 animate-fadeIn ${p.pop ? "border-primary bg-card shadow-elegant" : "border-border bg-card"}`}
            >
              {p.pop && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-3 py-1 rounded-full">
                  Most popular
                </span>
              )}
              <h3 className="font-display font-bold text-2xl">{p.n}</h3>
              <p className="text-xs text-muted-foreground mt-1">{p.b}</p>
              <div className="mt-5">
                <span className="font-display text-4xl font-bold">
                  ₹{p.p.toLocaleString("en-IN")}
                </span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <ul className="mt-6 space-y-2">
                {p.f.map((x) => (
                  <li key={x} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                    {x}
                  </li>
                ))}
              </ul>
              <Link
                to={activeProduct === "pos" ? "/app/subscription" : "/club"}
                className={`mt-7 block text-center py-2.5 rounded-md font-semibold text-sm ${p.pop ? "bg-primary-gradient text-primary-foreground shadow-elegant" : "bg-muted hover:bg-primary/10"}`}
              >
                Start trial
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="py-24">
      <div className="max-w-5xl mx-auto px-6">
        <div className="bg-primary-gradient rounded-3xl p-12 md:p-16 text-primary-foreground shadow-elegant relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
          <div className="relative">
            <Shield className="w-10 h-10 opacity-90" />
            <h2 className="mt-4 font-display text-4xl md:text-5xl font-extrabold text-balance">
              Every minute without Raktix costs you ₹47 in operational leakage.
            </h2>
            <p className="mt-4 text-lg opacity-90 max-w-2xl">
              Unsigned chits. Manual inventory counts. Untracked discounts. The average Indian
              restaurant leaks ₹2.8L/year to manual processes. The average club? ₹4.6L. Stop the
              bleeding. Onboard in under 10 minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-md bg-primary-foreground text-primary font-bold shadow-elegant"
              >
                Launch Restaurant POS <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/club"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-md border border-white/30 bg-white/10 text-white font-bold shadow-elegant hover:bg-white/20 transition"
              >
                Open Club Console <Trophy className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <img src="/raktix-logo.png" alt="Raktix Logo" className="w-7 h-7 object-contain" />
          <span>© {new Date().getFullYear()} RAKTIX. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/app" className="hover:text-foreground">
            Restaurant POS
          </Link>
          <Link to="/club" className="hover:text-foreground">
            Club ERP
          </Link>
          <a className="hover:text-foreground" href="#features">
            Features
          </a>
          <a className="hover:text-foreground" href="#pricing">
            Pricing
          </a>
        </div>
      </div>
    </footer>
  );
}
