/**
 * Club Management mobile shell.
 * Gates behind owner onboarding. Bottom nav: Dashboard, Bookings, Members, Settings.
 */
import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ClubProvider, useClub } from "@/lib/club-store";
import { Home, CalendarDays, Users, Settings, Sparkles, Cpu } from "lucide-react";

export const Route = createFileRoute("/club")({
  head: () => ({
    meta: [
      { title: "Raktix ClubMan — Enterprise Club Operations" },
      { name: "description", content: "Club owner app: manage facility bookings, members, pool, rooms, courts, games. All in ₹." },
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
  const { owner, activeRole } = useClub();

  useEffect(() => {
    const isOnboarding = loc.pathname.startsWith("/club/onboarding");
    const isSimulator = loc.pathname.startsWith("/club/simulator");
    if (!owner && !isOnboarding && !isSimulator) {
      nav({ to: "/club/onboarding" });
    } else if (owner && activeRole === "member" && !loc.pathname.startsWith("/club/member") && !isSimulator) {
      nav({ to: "/club/member" });
    } else if (owner && activeRole === "owner" && loc.pathname.startsWith("/club/member") && !isSimulator) {
      nav({ to: "/club" });
    }
  }, [owner, activeRole, loc.pathname, nav]);

  const isImmersive =
    loc.pathname.startsWith("/club/onboarding") ||
    loc.pathname.startsWith("/club/ai") ||
    loc.pathname.startsWith("/club/member") ||
    loc.pathname.startsWith("/club/simulator");

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background relative lg:my-6 lg:rounded-[2rem] lg:overflow-hidden lg:border lg:border-border lg:shadow-elegant">
        <div className={`flex flex-col min-h-dvh ${isImmersive ? "" : "pb-24"}`}>
          <Outlet />
        </div>
        {!isImmersive && owner && <BottomTabs />}
        {!isImmersive && owner && <ConciergeFab />}
      </div>
    </div>
  );
}

function BottomTabs() {
  const loc = useLocation();
  const tabs: { to: "/club" | "/club/calendar" | "/club/admin" | "/club/community" | "/club/profile"; label: string; icon: typeof Home; exact?: boolean }[] = [
    { to: "/club", label: "Dashboard", icon: Home, exact: true },
    { to: "/club/calendar", label: "Bookings", icon: CalendarDays },
    { to: "/club/admin", label: "Control Hub", icon: Cpu },
    { to: "/club/profile", label: "Settings", icon: Settings },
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
      aria-label="Open AI assistant"
    >
      <Sparkles className="w-6 h-6" />
    </Link>
  );
}
