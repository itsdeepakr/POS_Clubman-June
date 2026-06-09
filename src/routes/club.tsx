/**
 * Club Management responsive shell.
 * Desktop: sidebar + full-width content (mirrors POS layout).
 * Mobile: bottom tab bar + floating AI FAB.
 * Gates behind owner onboarding.
 */
import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClubProvider, useClub } from "@/lib/club-store";
import {
  Home,
  CalendarDays,
  Users,
  Settings,
  Sparkles,
  Cpu,
  ShoppingCart,
  LogOut,
  Menu,
  X,
  MoreHorizontal,
  LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club")({
  head: () => ({
    meta: [
      { title: "Raktix ClubMan — Enterprise Club Operations" },
      {
        name: "description",
        content:
          "Enterprise club ERP: biometric gates, court bookings, member ledgers, DPDP-compliant PII vault. All in ₹.",
      },
    ],
  }),
  component: ClubLayout,
});

function ClubLayout() {
  return (
    <ClubProvider>
      <ClubShell />
    </ClubProvider>
  );
}

const NAV_TABS: {
  to: "/club" | "/club/calendar" | "/club/admin" | "/club/community" | "/club/profile";
  label: string;
  icon: typeof Home;
  exact?: boolean;
}[] = [
  { to: "/club", label: "Dashboard", icon: Home, exact: true },
  { to: "/club/calendar", label: "Bookings", icon: CalendarDays },
  { to: "/club/admin", label: "Control Hub", icon: Cpu },
  { to: "/club/community", label: "Community", icon: Users },
  { to: "/club/profile", label: "Settings", icon: Settings },
];

function ClubShell() {
  const loc = useLocation();
  const nav = useNavigate();
  const { owner, activeRole, switchRole } = useClub();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const isOnboarding = loc.pathname.startsWith("/club/onboarding");
    const isSimulator = loc.pathname.startsWith("/club/simulator");
    if (!owner && !isOnboarding && !isSimulator) {
      nav({ to: "/club/onboarding" });
    } else if (
      owner &&
      activeRole === "member" &&
      !loc.pathname.startsWith("/club/member") &&
      !isSimulator
    ) {
      toast.warning("Access Restricted", {
        description: "Owner credentials are required to view admin control panels.",
      });
      nav({ to: "/club/member" });
    } else if (
      owner &&
      activeRole === "owner" &&
      loc.pathname.startsWith("/club/member") &&
      !isSimulator
    ) {
      nav({ to: "/club" });
    }
  }, [owner, activeRole, loc.pathname, nav]);

  const isImmersive =
    loc.pathname.startsWith("/club/onboarding") ||
    loc.pathname.startsWith("/club/ai") ||
    loc.pathname.startsWith("/club/member") ||
    loc.pathname.startsWith("/club/simulator");

  const activeItem =
    NAV_TABS.find((n) =>
      n.exact
        ? loc.pathname === n.to
        : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/"),
    ) ?? NAV_TABS[0];

  const primaryMobileNav = NAV_TABS.slice(0, 4);

  return (
    <div className="min-h-dvh bg-background text-foreground lg:flex">
      {/* ─── DESKTOP SIDEBAR ─── */}
      {!isImmersive && owner && (
        <aside className="hidden w-64 shrink-0 bg-sidebar text-sidebar-foreground lg:flex flex-col sticky top-0 h-screen border-r border-sidebar-border">
          <Link to="/" className="px-6 py-5 flex items-center gap-2 border-b border-sidebar-border">
            <img src="/raktix-logo.png" alt="Raktix Logo" className="w-9 h-9 object-contain" />
            <div>
              <div className="font-display font-bold text-base leading-none">RAKTIX</div>
              <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60 mt-1">
                ClubMan ERP
              </div>
            </div>
          </Link>
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {NAV_TABS.map((n) => {
              const active = n.exact
                ? loc.pathname === n.to
                : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/");
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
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
              to="/app"
              className="flex items-center gap-3 rounded-lg bg-primary/15 hover:bg-primary/25 transition p-3 text-sidebar-foreground"
            >
              <ShoppingCart className="w-4 h-4 text-primary" />
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-none">Restaurant POS</div>
                <div className="text-[10px] text-sidebar-foreground/60 mt-1">
                  Open the POS billing workspace
                </div>
              </div>
            </Link>
            <button
              onClick={() => {
                switchRole(null);
                toast.success("Logged out from admin session");
              }}
              className="w-full flex items-center gap-3 rounded-lg bg-sidebar-accent/60 hover:bg-sidebar-accent transition p-3 text-sidebar-foreground text-left"
            >
              <LogOut className="w-4 h-4 text-sidebar-foreground/70" />
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-none">Logout</div>
                <div className="text-[10px] text-sidebar-foreground/60 mt-1">
                  End admin session
                </div>
              </div>
            </button>
          </div>
        </aside>
      )}

      {/* ─── MAIN CONTENT AREA ─── */}
      <div className="flex-1 min-w-0 flex flex-col min-h-dvh">
        {/* ─── MOBILE HEADER ─── */}
        {!isImmersive && owner && (
          <header className="lg:hidden sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border px-4 pt-[env(safe-area-inset-top)]">
            <div className="h-14 flex items-center justify-between gap-3">
              <Link to="/club" className="flex items-center gap-2 min-w-0">
                <img
                  src="/raktix-logo.png"
                  alt="Raktix Logo"
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-display font-bold leading-none truncate">RAKTIX ClubMan</div>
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
        )}

        {/* ─── PAGE CONTENT ─── */}
        <main className={`flex-1 min-w-0 ${!isImmersive && owner ? "pb-24 lg:pb-0" : ""}`}>
          <Outlet />
        </main>

        {/* ─── MOBILE BOTTOM TABS ─── */}
        {!isImmersive && owner && (
          <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t border-border pb-[env(safe-area-inset-bottom)]">
            <div className="grid grid-cols-5 h-16">
              {primaryMobileNav.map((t) => {
                const active = t.exact ? loc.pathname === t.to : loc.pathname.startsWith(t.to);
                const Icon = t.icon;
                return (
                  <Link
                    key={t.to}
                    to={t.to}
                    className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${active ? "text-primary" : "text-muted-foreground"}`}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="max-w-full px-0.5 truncate">{t.label}</span>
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
        )}

        {/* ─── MOBILE MORE SHEET ─── */}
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
                  <div className="font-display font-bold">All ClubMan Options</div>
                  <div className="text-xs text-muted-foreground">
                    Dashboard, bookings, admin, and settings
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
                {NAV_TABS.map((n) => {
                  const active = n.exact
                    ? loc.pathname === n.to
                    : loc.pathname === n.to || loc.pathname.startsWith(n.to + "/");
                  const Icon = n.icon;
                  return (
                    <Link
                      key={n.to}
                      to={n.to}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-sm font-semibold ${active ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground"}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{n.label}</span>
                    </Link>
                  );
                })}
                <Link
                  to="/app"
                  onClick={() => setMenuOpen(false)}
                  className="col-span-2 flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-sm font-semibold"
                >
                  <ShoppingCart className="w-4 h-4 text-primary" />
                  Restaurant POS
                </Link>
                <button
                  onClick={() => {
                    switchRole(null);
                    setMenuOpen(false);
                    toast.success("Logged out from admin session");
                  }}
                  className="col-span-2 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm font-semibold text-destructive"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="col-span-2 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm font-semibold text-primary"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Switch App
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ─── AI CONCIERGE FAB ─── */}
        {!isImmersive && owner && <ConciergeFab />}
      </div>
    </div>
  );
}

function ConciergeFab() {
  return (
    <Link
      to="/club/ai"
      className="fixed bottom-[5.75rem] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-elegant ring-4 ring-primary/20 transition-transform hover:scale-105 lg:bottom-6 lg:right-6"
      aria-label="Open AI assistant"
    >
      <Sparkles className="w-6 h-6" />
    </Link>
  );
}
