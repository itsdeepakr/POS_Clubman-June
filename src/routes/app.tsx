import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { RaktixProvider } from "@/lib/raktix-store";
import {
  LayoutDashboard,
  ShoppingCart,
  ChefHat,
  UtensilsCrossed,
  Boxes,
  Users,
  BarChart3,
  Sparkles,
  CreditCard,
  Settings,
  Trophy,
  Menu,
  X,
  MoreHorizontal,
  QrCode,
  LogOut,
} from "lucide-react";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [{ title: "RAKTIX POS — Workspace" }, { name: "robots", content: "noindex" }],
  }),
  component: AppLayout,
});

const NAV: { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/pos", label: "POS Billing", icon: ShoppingCart },
  { to: "/app/customer", label: "Self-Order", icon: QrCode },
  { to: "/app/kds", label: "Kitchen", icon: ChefHat },
  { to: "/app/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/app/inventory", label: "Inventory", icon: Boxes },
  { to: "/app/crm", label: "CRM", icon: Users },
  { to: "/app/reports", label: "Reports", icon: BarChart3 },
  { to: "/app/ai", label: "AI Copilot", icon: Sparkles },
  { to: "/app/subscription", label: "Subscription", icon: CreditCard },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function AppLayout() {
  const loc = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeItem =
    NAV.find((n) =>
      n.exact
        ? loc.pathname === n.to
        : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/"),
    ) ?? NAV[0];
  const primaryNav = NAV.slice(0, 5);
  return (
    <RaktixProvider>
      <div className="min-h-screen bg-background lg:flex">
        <aside className="hidden w-64 shrink-0 bg-sidebar text-sidebar-foreground lg:flex flex-col sticky top-0 h-screen border-r border-sidebar-border">
          <Link to="/" className="px-6 py-5 flex items-center gap-2 border-b border-sidebar-border">
            <img src="/raktix-logo.png" alt="Raktix Logo" className="w-9 h-9 object-contain" />
            <div>
              <div className="font-display font-bold text-base leading-none">RAKTIX</div>
              <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60 mt-1">
                TablePilot AI
              </div>
            </div>
          </Link>
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {NAV.map((n) => {
              const active = n.exact
                ? loc.pathname === n.to
                : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/");
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to as "/app"}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${active ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-soft" : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"}`}
                >
                  <Icon className="w-4 h-4" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-sidebar-border space-y-3">
            <Link
              to="/club"
              className="flex items-center gap-3 rounded-lg bg-primary/15 hover:bg-primary/25 transition p-3 text-sidebar-foreground"
            >
              <Trophy className="w-4 h-4 text-primary" />
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-none">Club Management</div>
                <div className="text-[10px] text-sidebar-foreground/60 mt-1">
                  Open the connected member app
                </div>
              </div>
            </Link>
            <div className="rounded-lg bg-sidebar-accent/60 p-3">
              <div className="text-xs font-semibold">Pro Trial · 12 days left</div>
              <div className="text-[11px] text-sidebar-foreground/60 mt-1">
                All AI features unlocked
              </div>
            </div>
            <Link
              to="/"
              className="flex items-center gap-3 rounded-lg bg-sidebar-accent/40 hover:bg-sidebar-accent transition p-3 text-sidebar-foreground"
            >
              <LogOut className="w-4 h-4 text-sidebar-foreground/70" />
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-none">Logout</div>
                <div className="text-[10px] text-sidebar-foreground/60 mt-1">
                  Switch app or sign out
                </div>
              </div>
            </Link>
          </div>
        </aside>

        <header className="lg:hidden sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border px-4 pt-[env(safe-area-inset-top)]">
          <div className="h-14 flex items-center justify-between gap-3">
            <Link to="/app" className="flex items-center gap-2 min-w-0">
              <img
                src="/raktix-logo.png"
                alt="Raktix Logo"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="font-display font-bold leading-none truncate">RAKTIX POS</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 truncate">
                  {activeItem.label}
                </div>
              </div>
            </Link>
            <button
              onClick={() => setMenuOpen(true)}
              className="w-10 h-10 rounded-lg border border-border bg-card grid place-items-center shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0 lg:pb-0">
          <Outlet />
        </main>

        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t border-border pb-[env(safe-area-inset-bottom)]">
          <div className="grid grid-cols-6 h-16">
            {primaryNav.map((n) => {
              const active = n.exact
                ? loc.pathname === n.to
                : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/");
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to as "/app"}
                  className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${active ? "text-primary" : "text-muted-foreground"}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="max-w-full px-0.5 truncate">
                    {n.label.replace("POS Billing", "POS")}
                  </span>
                </Link>
              );
            })}
            <button
              onClick={() => setMenuOpen(true)}
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground"
              aria-label="More navigation options"
            >
              <MoreHorizontal className="w-4 h-4" />
              More
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/50"
            onClick={() => setMenuOpen(false)}
          >
            <div
              className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-background border-t border-border shadow-elegant pb-[env(safe-area-inset-bottom)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <div className="font-display font-bold">All POS Options</div>
                  <div className="text-xs text-muted-foreground">
                    Dashboard, operations, reports and settings
                  </div>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-9 h-9 rounded-lg bg-muted grid place-items-center"
                  aria-label="Close navigation menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 grid grid-cols-2 gap-2 max-h-[70vh] overflow-y-auto">
                {NAV.map((n) => {
                  const active = n.exact
                    ? loc.pathname === n.to
                    : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/");
                  const Icon = n.icon;
                  return (
                    <Link
                      key={n.to}
                      to={n.to as "/app"}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-sm font-semibold ${active ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{n.label}</span>
                    </Link>
                  );
                })}
                <Link
                  to="/club"
                  onClick={() => setMenuOpen(false)}
                  className="col-span-2 flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm font-semibold"
                >
                  <Trophy className="w-4 h-4 text-primary" />
                  Club Management
                </Link>
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="col-span-2 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm font-semibold text-primary"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Switch App
                </Link>
                <Link
                  to="/"
                  onClick={() => {
                    setMenuOpen(false);
                    localStorage.removeItem("raktix-pos-v1");
                  }}
                  className="col-span-2 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm font-semibold text-destructive"
                >
                  <LogOut className="w-4 h-4" />
                  Logout & Clear Session
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </RaktixProvider>
  );
}
