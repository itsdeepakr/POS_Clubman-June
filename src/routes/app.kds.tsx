import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useRaktix, inr, orderTotals } from "@/lib/raktix-store";
import { CheckCircle2, Clock, ChefHat } from "lucide-react";

export const Route = createFileRoute("/app/kds")({
  component: KDS,
});

function KDS() {
  const { orders, menu, advanceKDS } = useRaktix();
  const [, force] = useState(0);
  useEffect(() => {
    const t = setInterval(() => force((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);
  const live = orders.filter((o) => o.status === "kitchen" || o.status === "ready");

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <ChefHat className="w-7 h-7 text-primary" />
            Kitchen Display
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Live order board · Tap card to advance status
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-warning" />
            Cooking
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-success" />
            Ready
          </span>
        </div>
      </header>

      {live.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <ChefHat className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p>No live tickets. Send orders from POS to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {live.map((o) => {
            const ageMin = Math.floor((Date.now() - o.createdAt) / 60000);
            const urgent = ageMin >= 10;
            const ready = o.status === "ready";
            const t = orderTotals(o, menu);
            return (
              <div
                key={o.id}
                className={`rounded-xl border-2 p-4 bg-card transition ${ready ? "border-success" : urgent ? "border-destructive animate-pulse" : "border-warning"}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-display text-xl font-bold">{o.table}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {o.type} · #{o.id.slice(-5).toUpperCase()}
                    </div>
                  </div>
                  <div
                    className={`text-xs font-bold px-2 py-1 rounded ${urgent && !ready ? "bg-destructive/15 text-destructive" : ready ? "bg-success/15 text-success" : "bg-warning/15 text-warning"} flex items-center gap-1`}
                  >
                    <Clock className="w-3 h-3" />
                    {ageMin}m
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {o.items.map((it) => {
                    const m = menu.find((x) => x.id === it.itemId)!;
                    return (
                      <li key={it.itemId} className="flex items-center justify-between text-sm">
                        <span className="truncate">
                          {m.emoji} {m.name}
                        </span>
                        <span className="font-display font-bold text-primary">×{it.qty}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span>{inr(t.total)}</span>
                  <button
                    onClick={() => advanceKDS(o.id)}
                    className={`px-3 py-1.5 rounded-md font-bold text-xs flex items-center gap-1 ${ready ? "bg-success text-success-foreground" : "bg-primary text-primary-foreground"}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {ready ? "Mark Served" : "Mark Ready"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
