/**
 * Club Management mobile shell.
 *
 * - Wraps all `/club/*` routes with a native mobile app shell, bottom tab bar,
 *   and a floating AI Concierge button.
 * - Gates the experience behind a one-time member onboarding wizard.
 * - The wizard, admin geofence setup, and AI screen render full-bleed
 *   (no tab bar) for an immersive flow.
 */
import { createFileRoute, Link, Outlet, useLocation, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { ClubProvider, useClub } from "@/lib/club-store";
import { Home, Calendar, MessageSquare, User, Sparkles } from "lucide-react";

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
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background relative lg:my-6 lg:rounded-[2rem] lg:overflow-hidden lg:border lg:border-border lg:shadow-elegant">
        <div className={`flex flex-col min-h-dvh ${isImmersive ? "" : "pb-24"}`}>
          <Outlet />
        </div>

        {!isImmersive && member && <BottomTabs />}
        {!isImmersive && member && <ConciergeFab />}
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
    <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:absolute">
      <div className="mx-auto grid h-16 max-w-md grid-cols-4">
        {tabs.map((t) => {
          const active = t.exact ? loc.pathname === t.to : loc.pathname.startsWith(t.to);
          const Icon = t.icon;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${active ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="w-5 h-5" />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function ConciergeFab() {
  return (
    <Link
      to="/club/ai"
      className="fixed bottom-[5.75rem] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-elegant ring-4 ring-primary/20 transition-transform hover:scale-105 lg:absolute"
      aria-label="Open AI concierge"
    >
      <Sparkles className="w-6 h-6" />
    </Link>
  );
}

// Re-export so child routes can access via `redirect` if needed
export { redirect };
