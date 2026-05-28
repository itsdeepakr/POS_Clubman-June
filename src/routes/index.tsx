import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Zap, Shield, ChefHat, Boxes, Users, BarChart3, CreditCard, Brain, Check, ShoppingCart, Trophy } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Entry,
});

function Entry() {
  const variant = import.meta.env.VITE_APP_VARIANT;
  if (variant === "pos") return <Navigate to="/app" replace />;
  if (variant === "club") return <Navigate to="/club" replace />;
  // Combined mode — detect mobile to show app chooser vs desktop landing
  const isMobile = typeof window !== "undefined" && (window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent));
  if (isMobile) return <AppChooser />;
  return <Landing />;
}

function AppChooser() {
  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col items-center justify-center p-6">
      <div className="w-16 h-16 rounded-2xl bg-primary-gradient grid place-items-center font-display font-bold text-2xl text-primary-foreground mb-4 shadow-elegant">R</div>
      <h1 className="font-display text-3xl font-bold">Raktix ClubMan</h1>
      <p className="text-sm text-muted-foreground mt-1 mb-8">Choose your workspace</p>
      <div className="w-full max-w-xs space-y-3">
        <Link to="/app" className="flex items-center gap-4 w-full p-5 rounded-2xl border-2 border-border bg-card hover:border-primary transition active:scale-[0.98] shadow-soft">
          <div className="w-12 h-12 rounded-xl bg-primary/15 grid place-items-center shrink-0">
            <ShoppingCart className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-lg">POS Billing</div>
            <div className="text-xs text-muted-foreground mt-0.5">Orders, KDS, menu, inventory, CRM, reports</div>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </Link>
        <Link to="/club" className="flex items-center gap-4 w-full p-5 rounded-2xl border-2 border-border bg-card hover:border-primary transition active:scale-[0.98] shadow-soft">
          <div className="w-12 h-12 rounded-xl bg-accent/15 grid place-items-center shrink-0">
            <Trophy className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-lg">Club Management</div>
            <div className="text-xs text-muted-foreground mt-0.5">Members, events, check-in, community, AI</div>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
        </Link>
      </div>
      <p className="text-[10px] text-muted-foreground mt-8">Demo mode · All data stored on-device</p>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <Hero />
      <Logos />
      <Features />
      <AISection />
      <Pricing />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/70 border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary-gradient grid place-items-center text-primary-foreground font-display font-bold">R</div>
          <div>
            <div className="font-display font-bold leading-none">RAKTIX <span className="text-primary">POS</span></div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">TablePilot AI</div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition">Features</a>
          <a href="#ai" className="hover:text-foreground transition">AI Brain</a>
          <a href="#pricing" className="hover:text-foreground transition">Pricing</a>
        </nav>
        <Link to="/app" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-gradient text-primary-foreground font-semibold text-sm shadow-elegant hover:opacity-95 transition">
          Open App <ArrowRight className="w-3.5 h-3.5"/>
        </Link>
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
            <Sparkles className="w-3 h-3"/> Built for Indian restaurants
          </div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl font-bold leading-[1.05] text-balance">
            Run billing, kitchen, inventory & <span className="text-primary">AI</span> from one screen.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-xl text-balance">
            RAKTIX POS turns your restaurant into a self-optimizing operation. 3-click billing, live KDS, recipe-aware inventory, GST-ready subscription billing — and an AI brain that protects margin.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/app" className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant hover:opacity-95">
              Launch POS Demo <ArrowRight className="w-4 h-4"/>
            </Link>
            <Link to="/club-landing" className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-border bg-card font-semibold hover:border-primary transition">
              Open Club App <Sparkles className="w-4 h-4"/>
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-success"/> 14-day trial</span>
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-success"/> Offline-first</span>
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-success"/> GST invoicing</span>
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
      <div className="absolute -inset-8 bg-primary/10 blur-3xl rounded-full"/>
      <div className="relative bg-sidebar text-sidebar-foreground rounded-2xl shadow-elegant border border-sidebar-border overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-sidebar-border bg-sidebar-accent/40">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-destructive/70"/>
            <span className="w-2.5 h-2.5 rounded-full bg-warning/70"/>
            <span className="w-2.5 h-2.5 rounded-full bg-success/70"/>
          </div>
          <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">RAKTIX · Live POS</div>
          <div className="text-[10px] text-sidebar-foreground/60">7:42 PM</div>
        </div>
        <div className="grid grid-cols-3 gap-0">
          <div className="col-span-2 p-5 border-r border-sidebar-border space-y-3">
            <div className="text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider">Mains · Tap to add</div>
            <div className="grid grid-cols-3 gap-2">
              {[["🍛","Butter Chicken","₹380"],["🍲","Paneer Masala","₹320"],["🥘","Dal Makhani","₹260"],["🍚","Chicken Biryani","₹340"],["🌿","Veg Biryani","₹280"],["🍙","Jeera Rice","₹180"]].map(([e,n,p]) => (
                <div key={n} className="bg-sidebar-accent/60 rounded-lg p-3">
                  <div className="text-2xl">{e}</div>
                  <div className="mt-1.5 text-[11px] font-semibold leading-tight">{n}</div>
                  <div className="text-[10px] text-primary font-bold mt-0.5">{p}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 space-y-3">
            <div className="text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider">Table T7</div>
            {[["🍛","Butter Chicken","×1"],["🫓","Garlic Naan","×2"],["🥭","Mango Lassi","×2"]].map(([e,n,q]) => (
              <div key={n} className="flex items-center justify-between text-xs">
                <span>{e} {n}</span><span className="font-bold text-sidebar-foreground/80">{q}</span>
              </div>
            ))}
            <div className="border-t border-sidebar-border pt-3 mt-3">
              <div className="flex justify-between text-[11px] text-sidebar-foreground/60"><span>Subtotal</span><span>₹780</span></div>
              <div className="flex justify-between text-[11px] text-sidebar-foreground/60"><span>GST 5%</span><span>₹39</span></div>
              <div className="flex justify-between font-display font-bold mt-1"><span>Total</span><span>₹819</span></div>
            </div>
            <button className="w-full py-2 rounded-md bg-primary-gradient text-primary-foreground text-xs font-bold">Send to Kitchen</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Logos() {
  const stats = [
    { v: "3-click", l: "checkout speed" },
    { v: "<2s", l: "billing actions" },
    { v: "99.9%", l: "uptime target" },
    { v: "₹999", l: "starting plan" },
  ];
  return (
    <section className="border-y border-border bg-card/30">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map(s => (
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
    { icon: Zap, title: "3-Click Billing", body: "Multi-terminal POS with split bills, KOTs, UPI/card/cash, and offline sync." },
    { icon: ChefHat, title: "Live Kitchen Display", body: "Color-coded tickets, age tracking, and one-tap status changes for stations." },
    { icon: Boxes, title: "Recipe Inventory", body: "Auto-deduct ingredients on every sale. Reorder alerts before you stock out." },
    { icon: Users, title: "CRM & Loyalty", body: "Tier customers, run birthday campaigns, and reward repeat visits." },
    { icon: BarChart3, title: "Reports That Matter", body: "Sales, payment mix, category performance, staff & food cost variance." },
    { icon: CreditCard, title: "GST Subscription", body: "Self-serve checkout, auto-renew, dunning, GST invoices — built in." },
  ];
  return (
    <section id="features" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Operational core</p>
          <h2 className="mt-2 font-display text-4xl font-bold text-balance">Everything Petpooja does. Cleaner, faster, AI-native.</h2>
          <p className="mt-4 text-muted-foreground text-balance">Match the operational depth your business needs today, then unlock the AI brain when you're ready.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {features.map(f => (
            <div key={f.title} className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-elegant transition">
              <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary grid place-items-center mb-4"><f.icon className="w-5 h-5"/></div>
              <h3 className="font-display font-bold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AISection() {
  const ai = [
    "AI Menu Digitizer — photo to menu in 30s",
    "Demand Sensing — predict hour-wise rush",
    "Waste & Recipe Optimizer",
    "Dynamic Margin Guard",
    "Smart Upsell Copilot",
    "Manager Copilot Chat",
  ];
  return (
    <section id="ai" className="py-24 bg-sidebar text-sidebar-foreground">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent bg-accent/10 border border-accent/30 rounded-full px-3 py-1.5">
            <Brain className="w-3 h-3"/> The differentiator
          </div>
          <h2 className="mt-4 font-display text-4xl font-bold text-balance">An AI brain that protects every rupee of margin.</h2>
          <p className="mt-4 text-sidebar-foreground/70 max-w-xl">Every recommendation is explainable, editable, and traceable to live data. No black boxes — just operators making sharper decisions.</p>
          <div className="mt-8 grid sm:grid-cols-2 gap-3">
            {ai.map(a => (
              <div key={a} className="flex items-start gap-2 text-sm">
                <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5"/>{a}
              </div>
            ))}
          </div>
        </div>
        <div className="bg-sidebar-accent/40 border border-sidebar-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-sidebar-foreground/60">
            <Brain className="w-3.5 h-3.5 text-accent"/> Manager Copilot
          </div>
          <div className="space-y-3">
            <div className="bg-primary/15 text-sm rounded-2xl rounded-bl-sm px-4 py-2.5 max-w-[80%]">Why did sales drop on Tuesday?</div>
            <div className="bg-sidebar text-sm rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[90%] ml-auto border border-sidebar-border">Tuesday revenue fell 18% vs trailing avg. Driver: 3 lunch covers (T4, T9, T11) cancelled after 12-min KOT delay. Recommendation: add 1 prep cook on Tue lunch + pre-batch dal makhani.</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    { n: "Starter", p: 999, b: "1 outlet · cafe / QSR", f: ["Billing & KOT", "Menu", "Basic reports", "1 admin"] },
    { n: "Growth", p: 1999, b: "Single outlet · 2 counters", f: ["Inventory & CRM", "KDS + online ordering", "3 users"], pop: true },
    { n: "Pro", p: 3999, b: "Multi-station busy", f: ["Central kitchen", "10 users", "Loyalty", "Integrations"] },
  ];
  return (
    <section id="pricing" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Simple pricing</p>
          <h2 className="mt-2 font-display text-4xl font-bold">Built for Indian SMB cash flow</h2>
          <p className="mt-4 text-muted-foreground">14-day trial · Pay 10 months get 12 on annual · GST-ready</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-12 max-w-5xl mx-auto">
          {plans.map(p => (
            <div key={p.n} className={`relative rounded-2xl border-2 p-7 ${p.pop ? "border-primary bg-card shadow-elegant" : "border-border bg-card"}`}>
              {p.pop && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-3 py-1 rounded-full">Most popular</span>}
              <h3 className="font-display font-bold text-2xl">{p.n}</h3>
              <p className="text-xs text-muted-foreground mt-1">{p.b}</p>
              <div className="mt-5"><span className="font-display text-4xl font-bold">₹{p.p}</span><span className="text-muted-foreground">/mo</span></div>
              <ul className="mt-6 space-y-2">
                {p.f.map(x => <li key={x} className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-success mt-0.5 shrink-0"/>{x}</li>)}
              </ul>
              <Link to="/app/subscription" className={`mt-7 block text-center py-2.5 rounded-md font-semibold text-sm ${p.pop ? "bg-primary-gradient text-primary-foreground shadow-elegant" : "bg-muted hover:bg-primary/10"}`}>Start trial</Link>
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
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl"/>
          <div className="relative">
            <Shield className="w-10 h-10 opacity-90"/>
            <h2 className="mt-4 font-display text-4xl md:text-5xl font-bold text-balance">Your kitchen runs hot. Your software shouldn't.</h2>
            <p className="mt-4 text-lg opacity-90 max-w-2xl">Bill faster, waste less, and treat every customer like a regular. Start your trial in under a minute.</p>
            <Link to="/app" className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-md bg-primary-foreground text-primary font-bold shadow-elegant">
              Open RAKTIX POS <ArrowRight className="w-4 h-4"/>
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
          <div className="w-7 h-7 rounded-md bg-primary-gradient grid place-items-center text-primary-foreground font-display font-bold text-xs">R</div>
          <span>© {new Date().getFullYear()} RAKTIX. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-6">
          <a className="hover:text-foreground" href="#features">Features</a>
          <a className="hover:text-foreground" href="#pricing">Pricing</a>
          <Link to="/app" className="hover:text-foreground">Live Demo</Link>
        </div>
      </div>
    </footer>
  );
}
