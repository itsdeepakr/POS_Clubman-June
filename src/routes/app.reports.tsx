import { createFileRoute } from "@tanstack/react-router";
import { useRaktix, orderTotals, inr } from "@/lib/raktix-store";
import { BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export const Route = createFileRoute("/app/reports")({
  component: Reports,
});

function Reports() {
  const { orders, menu } = useRaktix();
  const paid = orders.filter((o) => o.status === "paid");
  const totalRev = paid.reduce((s, o) => s + orderTotals(o, menu).total, 0);
  const avgBill = paid.length ? Math.round(totalRev / paid.length) : 0;

  // last 7 days revenue
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    const next = d.getTime() + 86400000;
    const rev = paid
      .filter((o) => (o.paidAt ?? 0) >= d.getTime() && (o.paidAt ?? 0) < next)
      .reduce((s, o) => s + orderTotals(o, menu).total, 0);
    return { day: d.toLocaleDateString("en-IN", { weekday: "short" }), revenue: rev };
  });

  // payment mix
  const mix = ["Cash", "UPI", "Card"].map((m) => ({
    name: m,
    value: paid
      .filter((o) => o.paymentMethod === m)
      .reduce((s, o) => s + orderTotals(o, menu).total, 0),
  }));

  // category sales
  const catSales: Record<string, number> = {};
  paid.forEach((o) =>
    o.items.forEach((it) => {
      const m = menu.find((x) => x.id === it.itemId);
      if (!m) return;
      catSales[m.category] = (catSales[m.category] || 0) + m.price * it.qty;
    }),
  );
  const catData = Object.entries(catSales).map(([category, value]) => ({ category, value }));

  const colors = [
    "oklch(0.55 0.22 25)",
    "oklch(0.78 0.16 65)",
    "oklch(0.62 0.15 145)",
    "oklch(0.55 0.18 270)",
    "oklch(0.65 0.18 200)",
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1400px] space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-primary" />
          Reports & Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-1">All-time financial overview</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat label="Total Revenue" value={inr(totalRev)} />
        <Stat label="Bills Settled" value={paid.length} />
        <Stat label="Avg Bill" value={inr(avgBill)} />
        <Stat
          label="Items Sold"
          value={paid.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-soft">
          <h2 className="font-display font-bold mb-4">Revenue · Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={days}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.012 60)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid oklch(0.9 0.012 60)" }}
                formatter={(v) => inr(Number(v))}
              />
              <Bar dataKey="revenue" fill="oklch(0.55 0.22 25)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-soft">
          <h2 className="font-display font-bold mb-4">Payment Mix</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={mix}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
              >
                {mix.map((_, i) => (
                  <Cell key={i} fill={colors[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => inr(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-soft">
        <h2 className="font-display font-bold mb-4">Sales by Category</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={catData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.012 60)" />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis type="category" dataKey="category" tick={{ fontSize: 12 }} width={110} />
            <Tooltip formatter={(v) => inr(Number(v))} />
            <Bar dataKey="value" fill="oklch(0.78 0.16 65)" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-soft">
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        {label}
      </p>
      <p className="font-display text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
