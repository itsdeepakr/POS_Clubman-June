import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Sparkles,
  Trophy,
  Users,
  CalendarDays,
  ShieldCheck,
  Lock,
  Smartphone,
  Check,
  Zap,
  Building2,
  Cpu,
  Layers,
  ArrowUpRight,
} from "lucide-react";

export const Route = createFileRoute("/club-landing")({
  head: () => ({
    meta: [
      { title: "Raktix ClubMan — Enterprise Club Management ERP" },
      {
        name: "description",
        content:
          "Unified sports club operations, biometric entry turnstiles, member court calendars, and charge-to-ledger F&B syncing.",
      },
    ],
  }),
  component: ClubLanding,
});

function ClubLanding() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
      <Nav />
      <Hero />
      <Stats />
      <Features />
      <InteractiveMockup />
      <Pricing />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/raktix-logo.png" alt="Raktix Logo" className="w-9 h-9 object-contain" />
          <div>
            <div className="font-display font-bold leading-none">
              RAKTIX <span className="text-primary">ClubMan</span>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">
              Enterprise Operations
            </div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition">
            Features
          </a>
          <a href="#preview" className="hover:text-foreground transition">
            Interface
          </a>
          <a href="#pricing" className="hover:text-foreground transition">
            Pricing
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            to="/club"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-gradient text-primary-foreground font-semibold text-sm shadow-elegant hover:opacity-95 transition"
          >
            Open ERP <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero-gradient">
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5">
            <Sparkles className="w-3 h-3" /> India's Only DPDP-Compliant Club ERP
          </div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl font-extrabold leading-[1.05] text-balance">
            Your members deserve biometric gates. Your accountant deserves{" "}
            <span className="text-primary">zero reconciliation errors.</span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-xl text-balance">
            Raktix ClubMan is the only platform that handles court bookings, member ledgers, IoT
            turnstile access, and UPI AutoPay — with every piece of PII encrypted under AES-GCM-256.
            Built for the Indian DPDP Act from day one.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/club"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant hover:opacity-95 active:scale-95 transition"
            >
              Launch ERP Console <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/club/simulator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-border bg-card font-semibold hover:border-primary transition active:scale-95"
            >
              Run Journey Simulator <Cpu className="w-4 h-4 text-primary" />
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-success" /> Indian DPDP Compliant
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-success" /> IoT Gate Sockets
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-success" /> UPI Autopay
            </span>
          </div>
        </div>

        <HeroMockup />
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <div className="relative">
      <div className="absolute -inset-8 bg-primary/10 blur-3xl rounded-full" />
      <div className="relative bg-sidebar text-sidebar-foreground rounded-2xl shadow-elegant border border-sidebar-border overflow-hidden">
        {/* Mock Shell Header */}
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

        {/* Mock Dashboard Layout */}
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
              <span className="text-[9px] text-muted-foreground block mt-0.5">
                Collection phase
              </span>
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
    </div>
  );
}

function Stats() {
  const stats = [
    { v: "AES-256", l: "PII encryption standard" },
    { v: "<100ms", l: "gate validation speed" },
    { v: "₹0", l: "reconciliation leaks" },
    { v: "60s", l: "QR pass auto-expiry" },
  ];
  return (
    <section className="border-y border-border bg-card/30">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.l} className="text-center md:text-left">
            <div className="font-display text-3xl font-bold text-primary">{s.v}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: Users,
      title: "DPDP PII Crypto Vault",
      body: "AES-GCM-256 local encryption for every Aadhaar and phone number. SHA-256 salted hashing for server-side matching. Full DPDP Act 2026 Section 12 compliance.",
    },
    {
      icon: CalendarDays,
      title: "Court & Facility Scheduling",
      body: "Drag-and-drop calendar for tennis, badminton, pool, gym. Instant ₹ booking charges to member ledgers. Zero double-bookings guaranteed.",
    },
    {
      icon: Cpu,
      title: "IoT Biometric Turnstiles",
      body: "60-second expiring HMAC-signed QR passes. Spintly BLE and VersionX RFID integration. Screenshotted passes are cryptographically useless.",
    },
    {
      icon: Lock,
      title: "Immutable Audit Blockchain",
      body: "Every override, discount, and drawer open is SHA-256 chained sequentially. Tamper detection is automatic. Zero leakage, zero disputes.",
    },
    {
      icon: Smartphone,
      title: "Member Self-Service Portal",
      body: "Members book courts, register guest passes, view ledger statements, and settle dues via UPI — without calling the front desk ever again.",
    },
    {
      icon: Layers,
      title: "F&B POS Ledger Sync",
      body: "Restaurant charges hit member ledgers in real-time. Credit ceiling enforcement at billing. ₹25,000 cap protects your club from bad debt.",
    },
  ];
  return (
    <section id="features" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            System Integrity
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold text-balance">
            The only Club ERP built for Indian compliance and scale.
          </h2>
          <p className="mt-4 text-muted-foreground text-balance">
            Legacy club software wasn't built for DPDP, IoT gates, or UPI AutoPay. Raktix ClubMan
            was. From day one. Most clubs lose ₹3.2L/year to manual processes. Fix it today.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-elegant transition"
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

function InteractiveMockup() {
  return (
    <section id="preview" className="py-24 bg-sidebar text-sidebar-foreground">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent bg-accent/10 border border-accent/30 rounded-full px-3 py-1.5">
            <Trophy className="w-3 h-3" /> Active turnstiles
          </div>
          <h2 className="mt-4 font-display text-4xl font-bold text-balance">
            Immutable audit blockchain protecting every asset.
          </h2>
          <p className="mt-4 text-sidebar-foreground/70 max-w-xl">
            Manual overrides, biometric matches, and cash drawer void actions are chained
            sequentially with consecutive SHA-256 hashes, preventing internal database adjustments
            and catalog leakages.
          </p>
          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-accent/20 text-accent grid place-items-center shrink-0 mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <span className="text-sm text-sidebar-foreground/80">
                SHA-256 Chained blocks validating system overrides
              </span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-accent/20 text-accent grid place-items-center shrink-0 mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <span className="text-sm text-sidebar-foreground/80">
                Real-time turnstile disengage triggers on match
              </span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-accent/20 text-accent grid place-items-center shrink-0 mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <span className="text-sm text-sidebar-foreground/80">
                Decentralized logging nodes verifying chain math
              </span>
            </div>
          </div>
        </div>

        {/* Mock Blockchain Terminal */}
        <div className="bg-sidebar-accent/40 border border-sidebar-border rounded-2xl p-6 space-y-4">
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
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      n: "Club Lite",
      p: "4,999",
      b: "Up to 500 members · Sports only",
      f: ["Member Registry", "Court Scheduling", "1 admin console", "UPI billing"],
    },
    {
      n: "Club Enterprise",
      p: "14,999",
      b: "Busy clubs · Multi-facility",
      f: ["IoT Gate Turnstiles", "PII Crypto Vault", "Ledger POS Integration", "Unlimited staff"],
      pop: true,
    },
    {
      n: "Resort Elite",
      p: "29,999",
      b: "Resort + Multi-tenant outlets",
      f: ["Chain Ledger Audit", "Guest Voucher Desk", "Custom integrations", "Dedicated cloud"],
    },
  ];
  return (
    <section id="pricing" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Simple pricing
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold">Engineered for Indian Clubs</h2>
          <p className="mt-4 text-muted-foreground">
            Compliant, performant, enterprise SLA support
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-12 max-w-5xl mx-auto">
          {plans.map((p) => (
            <div
              key={p.n}
              className={`relative rounded-2xl border-2 p-7 ${p.pop ? "border-primary bg-card shadow-elegant" : "border-border bg-card"}`}
            >
              {p.pop && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-3 py-1 rounded-full">
                  Most popular
                </span>
              )}
              <h3 className="font-display font-bold text-2xl">{p.n}</h3>
              <p className="text-xs text-muted-foreground mt-1">{p.b}</p>
              <div className="mt-5">
                <span className="font-display text-4xl font-bold">₹{p.p}</span>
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
                to="/club"
                className={`mt-7 block text-center py-2.5 rounded-md font-semibold text-sm ${p.pop ? "bg-primary-gradient text-primary-foreground shadow-elegant animate-pulse" : "bg-muted hover:bg-primary/10"} active:scale-95 transition`}
              >
                Launch Demo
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
            <Building2 className="w-10 h-10 opacity-90" />
            <h2 className="mt-4 font-display text-4xl md:text-5xl font-bold text-balance">
              The dashboard has booted. The ledger is active.
            </h2>
            <p className="mt-4 text-lg opacity-90 max-w-2xl">
              Onboard members in minutes, issue digital gate turnstile codes, and audit ledger
              balances dynamically. Start the simulation now.
            </p>
            <Link
              to="/club"
              className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-md bg-primary-foreground text-primary font-bold shadow-elegant active:scale-95 transition"
            >
              Open RAKTIX ClubMan <ArrowRight className="w-4 h-4" />
            </Link>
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
          <Link className="hover:text-foreground" to="/">
            POS Landing
          </Link>
          <a className="hover:text-foreground" href="#features">
            Features
          </a>
          <a className="hover:text-foreground" href="#pricing">
            Pricing
          </a>
          <Link to="/club" className="hover:text-foreground">
            ERP Demo
          </Link>
        </div>
      </div>
    </footer>
  );
}
