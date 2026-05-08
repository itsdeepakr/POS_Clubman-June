import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useRaktix, orderTotals, inr } from "@/lib/raktix-store";
import { CATEGORIES, TABLES, type Category } from "@/lib/raktix-data";
import { Search, Plus, Minus, Trash2, Receipt, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/pos")({
  component: POS,
});

function POS() {
  const { menu, cart, addToCart, setCartQty, setCartTable, setCartType, clearCart, placeKOT, orders, payOrder } = useRaktix();
  const [cat, setCat] = useState<Category | "All">("All");
  const [q, setQ] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [billingOrderId, setBillingOrderId] = useState<string | null>(null);

  const filtered = useMemo(() => menu.filter(m =>
    m.available
    && (cat === "All" || m.category === cat)
    && (!vegOnly || m.veg)
    && (q === "" || m.name.toLowerCase().includes(q.toLowerCase()))
  ), [menu, cat, q, vegOnly]);

  const totals = orderTotals({ items: cart.items }, menu);

  const placeOrder = () => {
    const id = placeKOT();
    if (!id) { toast.error("Add items to the cart first"); return; }
    toast.success("KOT sent to kitchen", { description: `Order ${id.slice(-5).toUpperCase()} → ${cart.table}` });
  };

  const billing = orders.find(o => o.id === billingOrderId);
  const billingTotals = billing ? orderTotals(billing, menu) : null;

  return (
    <div className="flex h-screen">
      {/* Left: menu */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-6 border-b border-border bg-card/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-display font-bold">POS Billing</h1>
              <p className="text-xs text-muted-foreground">3-click ordering · Tap items to add</p>
            </div>
            <div className="relative w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search menu…"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"/>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(["All", ...CATEGORIES] as const).map(c => (
              <button key={c} onClick={() => setCat(c as Category | "All")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${cat === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/70"}`}>
                {c}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} className="accent-success"/> Veg only
            </label>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map(m => (
              <button key={m.id} onClick={() => addToCart(m.id)}
                className="group bg-card border border-border rounded-xl p-4 text-left hover:border-primary hover:shadow-elegant transition-all">
                <div className="flex items-start justify-between">
                  <div className="text-3xl">{m.emoji}</div>
                  <span className={`w-3 h-3 rounded-sm border-2 ${m.veg ? "border-success" : "border-destructive"}`}>
                    <span className={`block w-full h-full rounded-full ${m.veg ? "bg-success" : "bg-destructive"} scale-50 m-auto`}/>
                  </span>
                </div>
                <div className="mt-3 font-semibold text-sm leading-tight">{m.name}</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-display font-bold text-primary">{inr(m.price)}</span>
                  <Plus className="w-4 h-4 text-muted-foreground group-hover:text-primary"/>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <p className="col-span-full text-center text-muted-foreground py-12">No items match.</p>}
          </div>
        </div>
      </div>

      {/* Right: cart */}
      <aside className="w-[400px] shrink-0 border-l border-border bg-card flex flex-col">
        <div className="p-5 border-b border-border space-y-3">
          <div className="flex items-center gap-2">
            {(["Dine-in", "Takeaway", "Delivery"] as const).map(t => (
              <button key={t} onClick={() => setCartType(t)}
                className={`flex-1 py-2 rounded-md text-xs font-semibold ${cart.type === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {t}
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Table</label>
            <select value={cart.table} onChange={(e) => setCartTable(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-md bg-background border border-input text-sm">
              {(cart.type === "Dine-in" ? TABLES : ["TA", "TD"]).map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          {cart.items.length === 0 && <p className="text-sm text-muted-foreground text-center py-12">Cart is empty.<br/>Tap menu items to add.</p>}
          {cart.items.map(it => {
            const m = menu.find(x => x.id === it.itemId)!;
            return (
              <div key={it.itemId} className="flex items-center gap-2 bg-muted/40 rounded-md p-2">
                <span className="text-xl">{m.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{inr(m.price)} × {it.qty} = <b>{inr(m.price * it.qty)}</b></div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setCartQty(it.itemId, it.qty - 1)} className="w-7 h-7 grid place-items-center rounded bg-background border border-border"><Minus className="w-3 h-3"/></button>
                  <span className="w-6 text-center text-sm font-semibold">{it.qty}</span>
                  <button onClick={() => setCartQty(it.itemId, it.qty + 1)} className="w-7 h-7 grid place-items-center rounded bg-background border border-border"><Plus className="w-3 h-3"/></button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-5 border-t border-border space-y-3">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{inr(totals.sub)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>GST (5%)</span><span>{inr(totals.tax)}</span></div>
            <div className="flex justify-between font-display font-bold text-lg pt-1 border-t border-border"><span>Total</span><span>{inr(totals.total)}</span></div>
          </div>
          <div className="flex gap-2">
            <button onClick={clearCart} className="flex-1 py-2.5 rounded-md bg-muted text-muted-foreground text-sm font-semibold hover:bg-muted/70 flex items-center justify-center gap-1"><Trash2 className="w-4 h-4"/>Clear</button>
            <button onClick={placeOrder} className="flex-[2] py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant flex items-center justify-center gap-2"><Receipt className="w-4 h-4"/>Send to Kitchen</button>
          </div>
        </div>
      </aside>

      {/* Active orders strip + bill modal */}
      <ActiveOrders onBill={(id) => setBillingOrderId(id)} />

      {billing && billingTotals && (
        <div className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4" onClick={() => setBillingOrderId(null)}>
          <div className="bg-card rounded-2xl shadow-elegant max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <h3 className="font-display font-bold text-lg">Bill — {billing.table}</h3>
                <p className="text-xs text-muted-foreground">{billing.type} · #{billing.id.slice(-6).toUpperCase()}</p>
              </div>
              <button onClick={() => setBillingOrderId(null)} className="p-1 rounded hover:bg-muted"><X className="w-4 h-4"/></button>
            </div>
            <div className="p-5 space-y-1 max-h-72 overflow-y-auto">
              {billing.items.map(it => {
                const m = menu.find(x => x.id === it.itemId)!;
                return <div key={it.itemId} className="flex justify-between text-sm py-1"><span>{m.emoji} {m.name} × {it.qty}</span><span className="font-medium">{inr(m.price * it.qty)}</span></div>;
              })}
            </div>
            <div className="px-5 pb-3 pt-3 border-t border-border space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{inr(billingTotals.sub)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>GST 5%</span><span>{inr(billingTotals.tax)}</span></div>
              <div className="flex justify-between font-display font-bold text-lg pt-1"><span>Total</span><span>{inr(billingTotals.total)}</span></div>
            </div>
            <div className="p-5 border-t border-border grid grid-cols-3 gap-2">
              {(["Cash", "UPI", "Card"] as const).map(m => (
                <button key={m} onClick={() => { payOrder(billing.id, m); toast.success(`Paid via ${m}`, { description: `Bill ${inr(billingTotals.total)} settled.` }); setBillingOrderId(null); }}
                  className="py-3 rounded-md bg-primary-gradient text-primary-foreground font-semibold text-sm">
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActiveOrders({ onBill }: { onBill: (id: string) => void }) {
  const { orders, menu } = useRaktix();
  const live = orders.filter(o => o.status === "kitchen" || o.status === "ready" || o.status === "served");
  if (live.length === 0) return null;
  return (
    <div className="fixed bottom-0 left-64 right-[400px] bg-sidebar text-sidebar-foreground border-t border-sidebar-border p-3 overflow-x-auto">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-sidebar-foreground/70 px-2 shrink-0">Active</span>
        {live.map(o => {
          const t = orderTotals(o, menu);
          const colors: Record<string, string> = { kitchen: "bg-warning text-warning-foreground", ready: "bg-success text-success-foreground", served: "bg-accent text-accent-foreground" };
          return (
            <button key={o.id} onClick={() => onBill(o.id)} className="shrink-0 bg-sidebar-accent rounded-md px-3 py-2 text-left hover:bg-sidebar-accent/80">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm">{o.table}</span>
                <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${colors[o.status]}`}>{o.status}</span>
              </div>
              <div className="text-[10px] text-sidebar-foreground/60">{o.items.length} items · {inr(t.total)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
