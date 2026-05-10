/**
 * Club Management mobile shell.
 *
 * - Wraps all `/club/*` routes with a phone-style frame, bottom tab bar,
 *   and a floating AI Concierge button.
 * - Gates the experience behind a one-time member onboarding wizard.
 * - The wizard, admin geofence setup, and AI screen render full-bleed
 *   (no tab bar) for an immersive flow.
 */
import { createFileRoute, Link, Outlet, useLocation, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { ClubProvider, useClub } from "@/lib/club-store";
import { Home, Calendar, MessageSquare, User, Sparkles, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/club")({
  head: () => ({
    meta: [
      { title: "Raktix Club — Memberships, Events & Community" },
      { name: "description", content: "Mobile-first club app: auto check-in, events, payments, community forum, gamification, and AI concierge." },
      { property: "og:title", content: "Raktix Club — Memberships, Events & Community" },
      { property: "og:description", content: "AI-powered club management. Geo check-in, smart QR pass, RSVPs, forums, gamification, F&B ordering." },
    ],
  }),
  component: ClubLayout,
});

function ClubLayout() {
  return (
    <ClubProvider>
      <Phone />
    </ClubProvider>
  );
}

function Phone() {
  const loc = useLocation();
  const nav = useNavigate();
  const { member } = useClub();

  // Onboarding gate — no member, force the wizard (except admin route).
  useEffect(() => {
    const isOnboarding = loc.pathname.startsWith("/club/onboarding");
    const isAdmin = loc.pathname.startsWith("/club/admin");
    if (!member && !isOnboarding && !isAdmin) {
      nav({ to: "/club/onboarding" });
    }
  }, [member, loc.pathname, nav]);

  const isImmersive =
    loc.pathname.startsWith("/club/onboarding") ||
    loc.pathname.startsWith("/club/ai") ||
    loc.pathname.startsWith("/club/admin");

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Phone frame for desktop preview; full-bleed on actual mobile */}
      <div className="mx-auto max-w-md min-h-screen bg-background relative shadow-elegant md:my-6 md:rounded-[2.5rem] md:overflow-hidden md:min-h-[820px] md:border md:border-border">
        <div className={`flex flex-col min-h-screen md:min-h-[820px] ${isImmersive ? "" : "pb-20"}`}>
          <Outlet />
        </div>

        {!isImmersive && member && <BottomTabs />}
        {!isImmersive && member && <ConciergeFab />}
      </div>

      {/* Desktop-only helper rail */}
      <div className="hidden md:block fixed left-6 top-6 text-xs text-muted-foreground space-y-2 max-w-[220px]">
        <div className="font-display font-bold text-foreground">RAKTIX Club</div>
        <p>Mobile-first preview. Resize the window or use the device toggle to see the responsive layout.</p>
        <Link to="/club/admin" className="inline-flex items-center gap-1 text-primary hover:underline">
          <ShieldCheck className="w-3 h-3" /> Admin geofence setup
        </Link>
        <div className="block">
          <Link to="/" className="text-muted-foreground hover:text-foreground">← Back to landing</Link>
        </div>
      </div>
    </div>
  );
}

function BottomTabs() {
  const loc = useLocation();
  const tabs: { to: "/club" | "/club/calendar" | "/club/community" | "/club/profile"; label: string; icon: typeof Home; exact?: boolean }[] = [
    { to: "/club", label: "Home", icon: Home, exact: true },
    { to: "/club/calendar", label: "Calendar", icon: Calendar },
    { to: "/club/community", label: "Community", icon: MessageSquare },
    { to: "/club/profile", label: "Profile", icon: User },
  ];
  return (
    <nav className="absolute bottom-0 inset-x-0 bg-card/95 backdrop-blur border-t border-border z-30">
      <div className="grid grid-cols-4">
        {tabs.map((t) => {
          const active = t.exact ? loc.pathname === t.to : loc.pathname.startsWith(t.to);
          const Icon = t.icon;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`flex flex-col items-center justify-center py-3 text-[11px] font-medium transition-colors ${active ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="w-5 h-5" />
              <span className="mt-0.5">{t.label}</span>
            </Link>
          );
        })}
      </div>
      {/* iOS home-bar safe area mock */}
      <div className="h-1.5 mx-auto w-32 rounded-full bg-foreground/20 my-1" />
    </nav>
  );
}

function ConciergeFab() {
  return (
    <Link
      to="/club/ai"
      className="absolute bottom-24 right-4 z-40 w-14 h-14 rounded-full grid place-items-center bg-primary text-primary-foreground shadow-elegant ring-4 ring-primary/20 hover:scale-105 transition-transform"
      aria-label="Open AI concierge"
    >
      <Sparkles className="w-6 h-6" />
    </Link>
  );
}

// Re-export so child routes can access via `redirect` if needed
export { redirect };
