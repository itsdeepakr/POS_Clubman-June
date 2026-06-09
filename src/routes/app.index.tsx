import { createFileRoute, Link } from "@tanstack/react-router";
import { useRaktix, orderTotals, inr } from "@/lib/raktix-store";
import { TrendingUp, ShoppingBag, Users, AlertTriangle, ArrowUpRight, ChefHat } from "lucide-react";

export const Route = createFileRoute("/app/")({
  component: Dashboard,
});

function Dashboard() {
  const { orders, menu, inventory, customers } = useRaktix();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const paidToday = orders.filter((o) => o.status === "paid" && (o.paidAt ?? 0) >= today.getTime());
  const revenueToday = paidToday.reduce((s, o) => s + orderTotals(o, menu).total, 0);
  const allRev = orders
    .filter((o) => o.status === "paid")
    .reduce((s, o) => s + orderTotals(o, menu).total, 0);
  const live = orders.filter((o) => o.status === "kitchen" || o.status === "ready").length;
  const lowStock = inventory.filter((i) => i.stock <= i.reorder);

  const pendingCustomerOrders = orders.filter((o) => o.status === "open");

  const stats = [
    {
      label: "Revenue Today",
      value: inr(revenueToday),
      sub: `${paidToday.length} bills`,
      icon: TrendingUp,
      accent: "text-success",
    },
    {
      label: "Live Orders",
      value: live,
      sub: "in kitchen + ready",
      icon: ChefHat,
      accent: "text-primary",
    },
    {
      label: "Total Customers",
      value: customers.length,
      sub: `${customers.filter((c) => c.tier === "Gold").length} Gold tier`,
      icon: Users,
      accent: "text-accent",
    },
    {
      label: "Low Stock Alerts",
      value: lowStock.length,
      sub: lowStock.length ? "needs reorder" : "all healthy",
      icon: AlertTriangle,
      accent: lowStock.length ? "text-destructive" : "text-success",
    },
  ];

  // top items
  const itemSales: Record<string, number> = {};
  orders
    .filter((o) => o.status === "paid")
    .forEach((o) =>
      o.items.forEach((it) => {
        itemSales[it.itemId] = (itemSales[it.itemId] || 0) + it.qty;
      }),
    );
  const top = Object.entries(itemSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 space-y-6 lg:space-y-8 max-w-[1400px]">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">Welcome back to RAKTIX</p>
          <h1 className="text-3xl font-display font-bold mt-1">Operations Dashboard</h1>
        </div>
        <Link
          to="/app/pos"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant hover:opacity-95 transition"
        >
          New Order <ArrowUpRight className="w-4 h-4" />
        </Link>
      </header>

      {pendingCustomerOrders.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-pulse">
          <div>
            <span className="text-[10px] text-warning-foreground font-extrabold uppercase tracking-wider block">
              Waiter Verification Desk
            </span>
            <div className="text-sm font-bold text-foreground mt-0.5">
              {pendingCustomerOrders.length} self-order(s) waiting for Captain verification.
            </div>
          </div>
          <Link
            to="/app/customer"
            className="px-3.5 py-1.5 bg-warning text-warning-foreground rounded-lg text-xs font-bold shrink-0 self-start sm:self-auto hover:opacity-90 transition"
          >
            Verify Orders
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {s.label}
              </p>
              <s.icon className={`w-5 h-5 ${s.accent}`} />
            </div>
            <div className="mt-3 text-3xl font-display font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-soft">
          <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            Recent Bills
          </h2>
          <div className="divide-y divide-border">
            {orders
              .filter((o) => o.status === "paid")
              .slice(0, 6)
              .map((o) => {
                const t = orderTotals(o, menu);
                return (
                  <div key={o.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">
                        {o.table} · {o.type}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {o.items.length} items · {o.paymentMethod}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-bold">{inr(t.total)}</div>
                      <div className="text-[10px] text-muted-foreground uppercase">
                        {new Date(o.paidAt!).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            {orders.filter((o) => o.status === "paid").length === 0 && (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No bills yet — head to POS to create one.
              </p>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-soft">
          <h2 className="font-display text-lg font-bold mb-4">Top Sellers</h2>
          <div className="space-y-3">
            {top.length === 0 && <p className="text-sm text-muted-foreground">No data yet.</p>}
            {top.map(([id, qty], i) => {
              const m = menu.find((x) => x.id === id);
              if (!m) return null;
              const max = top[0][1];
              return (
                <div key={id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {i + 1}. {m.emoji} {m.name}
                    </span>
                    <span className="font-display font-semibold">{qty}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-primary-gradient"
                      style={{ width: `${(qty / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 pt-4 border-t border-border">
            <div className="text-xs uppercase font-semibold tracking-wider text-muted-foreground mb-1">
              Total Revenue (all-time)
            </div>
            <div className="font-display text-2xl font-bold">{inr(allRev)}</div>
          </div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-destructive/5 border border-destructive/30 rounded-xl p-5">
          <div className="flex items-center gap-2 font-semibold text-destructive mb-2">
            <AlertTriangle className="w-4 h-4" />
            Low Stock Alerts
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((i) => (
              <span
                key={i.id}
                className="text-xs bg-card border border-border rounded-full px-3 py-1"
              >
                {i.name}:{" "}
                <b>
                  {i.stock}
                  {i.unit}
                </b>{" "}
                (reorder at {i.reorder})
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
