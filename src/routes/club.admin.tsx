/**
 * Admin redirect — no longer needed, redirects to settings.
 */
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/club/admin")({
  beforeLoad: () => {
    throw redirect({ to: "/club/profile" });
  },
  component: () => null,
});
