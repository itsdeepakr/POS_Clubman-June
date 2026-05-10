import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { RaktixProvider } from "@/lib/raktix-store";
import { LayoutDashboard, ShoppingCart, ChefHat, UtensilsCrossed, Boxes, Users, BarChart3, Sparkles, CreditCard, Settings, Trophy } from "lucide-react";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "RAKTIX POS — Workspace" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppLayout,
});

const NAV: { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/pos", label: "POS Billing", icon: ShoppingCart },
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
  return (
    <RaktixProvider>
      <div className="min-h-screen flex bg-background">
        <aside className="w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col sticky top-0 h-screen border-r border-sidebar-border">
          <Link to="/" className="px-6 py-5 flex items-center gap-2 border-b border-sidebar-border">
            <div className="w-9 h-9 rounded-lg bg-primary-gradient grid place-items-center font-display font-bold text-primary-foreground">R</div>
            <div>
              <div className="font-display font-bold text-base leading-none">RAKTIX</div>
              <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60 mt-1">TablePilot AI</div>
            </div>
          </Link>
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {NAV.map((n) => {
              const active = n.exact ? loc.pathname === n.to : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/");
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
            <Link to="/club" className="flex items-center gap-3 rounded-lg bg-primary/15 hover:bg-primary/25 transition p-3 text-sidebar-foreground">
              <Trophy className="w-4 h-4 text-primary"/>
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-none">Club Management</div>
                <div className="text-[10px] text-sidebar-foreground/60 mt-1">Open the connected member app</div>
              </div>
            </Link>
            <div className="rounded-lg bg-sidebar-accent/60 p-3">
              <div className="text-xs font-semibold">Pro Trial · 12 days left</div>
              <div className="text-[11px] text-sidebar-foreground/60 mt-1">All AI features unlocked</div>
            </div>
          </div>
        </aside>
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </RaktixProvider>
  );
}
