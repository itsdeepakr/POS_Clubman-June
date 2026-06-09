import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useRaktix, orderTotals, inr } from "@/lib/raktix-store";
import { CATEGORIES, TABLES, type Category } from "@/lib/raktix-data";
import { Search, Plus, Minus, Trash2, Receipt, X, ShoppingCart, ChevronUp } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/pos")({
  component: POS,
});

function POS() {
  const {
    menu,
    cart,
    addToCart,
    setCartQty,
    setCartTable,
    setCartType,
    clearCart,
    placeKOT,
    orders,
    payOrder,
  } = useRaktix();
  const [cat, setCat] = useState<Category | "All">("All");
  const [q, setQ] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [billingOrderId, setBillingOrderId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  // Context linking via LocalStorage
  const customerIdParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("customerId")
      : null;

  const linkedMember = useMemo(() => {
    if (!customerIdParam) return null;
    try {
      const raw = localStorage.getItem("raktix-club-v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.members)) {
          return parsed.members.find((m: any) => m.id === customerIdParam) || null;
        }
      }
    } catch (e) {
      console.warn("Failed to parse club localStorage state", e);
    }
    return null;
  }, [customerIdParam, orders]);

  const handleChargeToLedger = (orderId: string, totalAmount: number) => {
    if (!customerIdParam) return;
    try {
      const raw = localStorage.getItem("raktix-club-v2");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.members)) {
          const idx = parsed.members.findIndex((m: any) => m.id === customerIdParam);
          if (idx !== -1) {
            const member = parsed.members[idx];
            const currentDues = member.dues || 0;
            const projected = currentDues + totalAmount;
            if (projected > 25000) {
              toast.error("Credit Ceiling Exceeded!", {
                description: `Member outstanding (₹${currentDues}) + Restaurant order (₹${totalAmount}) exceeds ₹25,000 credit ceiling.`,
              });
              return;
            }
            parsed.members[idx] = { ...member, dues: projected };
            localStorage.setItem("raktix-club-v2", JSON.stringify(parsed));
            payOrder(orderId, "Charge to Ledger");
            toast.success("Charged to Member Ledger!", {
              description: `₹${totalAmount} posted to ${member.name}'s account dues.`,
            });
            setBillingOrderId(null);
          }
        }
      }
    } catch (e) {
      toast.error("Failed to post dues to member ledger");
    }
  };

  const filtered = useMemo(
    () =>
      menu.filter(
        (m) =>
          m.available &&
          (cat === "All" || m.category === cat) &&
          (!vegOnly || m.veg) &&
          (q === "" || m.name.toLowerCase().includes(q.toLowerCase())),
      ),
    [menu, cat, q, vegOnly],
  );

  const totals = orderTotals({ items: cart.items }, menu);

  const placeOrder = () => {
    const id = placeKOT();
    if (!id) {
      toast.error("Add items to the cart first");
      return;
    }
    toast.success("KOT sent to kitchen", {
      description: `Order ${id.slice(-5).toUpperCase()} → ${cart.table}`,
    });
    setCartOpen(false);
  };

  const billing = orders.find((o) => o.id === billingOrderId);
  const billingTotals = billing ? orderTotals(billing, menu) : null;

  return (
    <div className="flex flex-col h-[calc(100dvh-3.5rem-4rem)] lg:h-screen lg:flex-row">
      {/* Left: menu */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {linkedMember && (
          <div className="bg-primary/10 border-b border-primary/20 px-4 py-2.5 text-xs flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-muted-foreground">Linked Member Billing:</span>
              <span className="font-semibold text-primary">{linkedMember.name}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary">
                {linkedMember.membershipType}
              </span>
            </div>
            <div className="text-muted-foreground flex gap-3 font-medium">
              <span>
                Ledger: <span className="font-bold text-foreground">₹{linkedMember.dues || 0}</span>
              </span>
              <span>
                Available Credit:{" "}
                <span className="font-bold text-foreground">
                  ₹{25000 - (linkedMember.dues || 0)}
                </span>
              </span>
            </div>
          </div>
        )}
        <div className="p-3 sm:p-6 border-b border-border bg-card/50 shrink-0">
          <div className="flex items-center gap-3 sm:flex-row sm:justify-between mb-3">
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-display font-bold leading-tight">
                POS Billing
              </h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Tap items to add</p>
            </div>
            <div className="relative w-full max-w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search menu…"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCat(c as Category | "All")}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 ${cat === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                {c}
              </button>
            ))}
            <label className="shrink-0 sm:ml-auto flex items-center gap-2 text-xs font-medium cursor-pointer rounded-full bg-muted px-3 py-1.5">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="accent-success"
              />{" "}
              Veg
            </label>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {filtered.map((m) => {
              const inCart = cart.items.find((x) => x.itemId === m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    addToCart(m.id);
                    toast(`${m.emoji} ${m.name} added`, { duration: 1200 });
                  }}
                  className="group bg-card border border-border rounded-xl p-3 sm:p-4 text-left hover:border-primary active:scale-[0.97] transition-all relative"
                >
                  {inCart && (
                    <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold grid place-items-center">
                      {inCart.qty}
                    </span>
                  )}
                  <div className="flex items-start justify-between">
                    <div className="text-2xl sm:text-3xl">{m.emoji}</div>
                    <span
                      className={`w-2.5 h-2.5 rounded-sm border-2 ${m.veg ? "border-success" : "border-destructive"}`}
                    />
                  </div>
                  <div className="mt-2 font-semibold text-xs sm:text-sm leading-tight line-clamp-2">
                    {m.name}
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-display font-bold text-xs sm:text-sm text-primary">
                      {inr(m.price)}
                    </span>
                    <Plus className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-12">
                No items match.
              </p>
            )}
          </div>
          {/* spacer for fixed cart bar + active orders on mobile */}
          <div className="h-36 lg:hidden" />
        </div>
      </div>

      {/* Desktop sidebar cart */}
      <aside className="hidden lg:flex w-[400px] shrink-0 border-l border-border bg-card flex-col">
        <div className="p-5 border-b border-border space-y-3">
          <div className="flex items-center gap-2">
            {(["Dine-in", "Takeaway", "Delivery"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setCartType(t)}
                className={`flex-1 py-2 rounded-md text-xs font-semibold ${cart.type === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Table
            </label>
            <select
              value={cart.table}
              onChange={(e) => setCartTable(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-md bg-background border border-input text-sm"
            >
              {(cart.type === "Dine-in" ? TABLES : ["TA", "TD"]).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          {cart.items.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-12">
              Cart is empty.
              <br />
              Tap menu items to add.
            </p>
          )}
          {cart.items.map((it) => {
            const m = menu.find((x) => x.id === it.itemId)!;
            return (
              <div key={it.itemId} className="flex items-center gap-2 bg-muted/40 rounded-md p-2">
                <span className="text-xl">{m.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{m.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {inr(m.price)} × {it.qty} = <b>{inr(m.price * it.qty)}</b>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCartQty(it.itemId, it.qty - 1)}
                    className="w-7 h-7 grid place-items-center rounded bg-background border border-border"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    value={it.qty}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val) && val >= 0) setCartQty(it.itemId, val);
                    }}
                    className="w-8 text-center text-sm font-semibold bg-transparent border-0 focus:outline-none focus:ring-0 p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
                    onClick={() => setCartQty(it.itemId, it.qty + 1)}
                    className="w-7 h-7 grid place-items-center rounded bg-background border border-border"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-5 border-t border-border space-y-3">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{inr(totals.sub)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>GST (5%)</span>
              <span>{inr(totals.tax)}</span>
            </div>
            <div className="flex justify-between font-display font-bold text-lg pt-1 border-t border-border">
              <span>Total</span>
              <span>{inr(totals.total)}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={clearCart}
              className="flex-1 py-2.5 rounded-md bg-muted text-muted-foreground text-sm font-semibold hover:bg-muted/70 flex items-center justify-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
            <button
              onClick={placeOrder}
              className="flex-[2] py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant flex items-center justify-center gap-2"
            >
              <Receipt className="w-4 h-4" />
              Send to Kitchen
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile: Fixed cart summary bar (always visible) */}
      <div className="lg:hidden fixed bottom-16 inset-x-0 z-30 bg-card border-t border-border shadow-elegant">
        <ActiveOrdersStrip onBill={(id) => setBillingOrderId(id)} />
        <button
          onClick={() => setCartOpen(true)}
          className="w-full flex items-center gap-3 px-4 py-3 active:bg-muted/50 transition"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 text-primary" />
            {cart.items.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold grid place-items-center">
                {cart.items.reduce((s, i) => s + i.qty, 0)}
              </span>
            )}
          </div>
          <div className="flex-1 text-left min-w-0">
            {cart.items.length > 0 ? (
              <>
                <div className="text-sm font-semibold">
                  {cart.items.length} item{cart.items.length > 1 ? "s" : ""} ·{" "}
                  <span className="text-primary">{inr(totals.total)}</span>
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {cart.type} · {cart.table}
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">Cart is empty — tap menu items</div>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-primary">
            View Cart <ChevronUp className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>

      {/* Mobile: Cart bottom sheet */}
      {cartOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] bg-card rounded-t-2xl shadow-elegant flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-display font-bold text-lg">Your Cart</h2>
                <p className="text-xs text-muted-foreground">
                  {cart.items.length} items · {cart.type} · {cart.table}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="w-9 h-9 rounded-lg bg-muted grid place-items-center"
                aria-label="Close cart"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-border flex gap-2 shrink-0">
              <div className="flex items-center gap-1.5 flex-1">
                {(["Dine-in", "Takeaway", "Delivery"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setCartType(t)}
                    className={`flex-1 py-2 rounded-md text-[11px] font-semibold transition active:scale-95 ${cart.type === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <select
                value={cart.table}
                onChange={(e) => setCartTable(e.target.value)}
                className="px-2 py-2 rounded-md bg-background border border-input text-xs font-semibold w-16"
              >
                {(cart.type === "Dine-in" ? TABLES : ["TA", "TD"]).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-0">
              {cart.items.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Cart is empty.
                  <br />
                  Tap menu items to add.
                </p>
              )}
              {cart.items.map((it) => {
                const m = menu.find((x) => x.id === it.itemId)!;
                return (
                  <div
                    key={it.itemId}
                    className="flex items-center gap-3 bg-muted/40 rounded-xl p-3"
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{m.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {inr(m.price)} × {it.qty} ={" "}
                        <b className="text-foreground">{inr(m.price * it.qty)}</b>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setCartQty(it.itemId, it.qty - 1)}
                        className="w-8 h-8 grid place-items-center rounded-lg bg-background border border-border active:scale-90 transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        value={it.qty}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val) && val >= 0) setCartQty(it.itemId, val);
                        }}
                        className="w-10 text-center text-sm font-bold bg-transparent border-0 focus:outline-none focus:ring-0 p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        onClick={() => setCartQty(it.itemId, it.qty + 1)}
                        className="w-8 h-8 grid place-items-center rounded-lg bg-background border border-border active:scale-90 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-border space-y-3 shrink-0">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{inr(totals.sub)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>GST (5%)</span>
                  <span>{inr(totals.tax)}</span>
                </div>
                <div className="flex justify-between font-display font-bold text-lg pt-1 border-t border-border">
                  <span>Total</span>
                  <span>{inr(totals.total)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    clearCart();
                    setCartOpen(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-muted text-muted-foreground text-sm font-semibold active:scale-95 transition flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </button>
                <button
                  onClick={placeOrder}
                  className="flex-[2] py-3 rounded-xl bg-primary-gradient text-primary-foreground font-semibold shadow-elegant active:scale-[0.97] transition flex items-center justify-center gap-2"
                >
                  <Receipt className="w-4 h-4" />
                  Send to Kitchen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop active orders strip */}
      <div className="hidden lg:block">
        <ActiveOrdersDesktop onBill={(id) => setBillingOrderId(id)} />
      </div>

      {/* Billing modal */}
      {billing && billingTotals && (
        <div
          className="fixed inset-0 bg-black/60 grid place-items-end sm:place-items-center z-50 p-0 sm:p-4"
          onClick={() => setBillingOrderId(null)}
        >
          <div
            className="bg-card rounded-t-2xl sm:rounded-2xl shadow-elegant max-w-md w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <h3 className="font-display font-bold text-lg">Bill — {billing.table}</h3>
                <p className="text-xs text-muted-foreground">
                  {billing.type} · #{billing.id.slice(-6).toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setBillingOrderId(null)}
                className="p-2 rounded-lg hover:bg-muted"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-1 max-h-[38vh] sm:max-h-72 overflow-y-auto">
              {billing.items.map((it) => {
                const m = menu.find((x) => x.id === it.itemId)!;
                return (
                  <div key={it.itemId} className="flex justify-between text-sm py-1.5">
                    <span>
                      {m.emoji} {m.name} × {it.qty}
                    </span>
                    <span className="font-medium">{inr(m.price * it.qty)}</span>
                  </div>
                );
              })}
            </div>
            <div className="px-5 pb-3 pt-3 border-t border-border space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{inr(billingTotals.sub)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST 5%</span>
                <span>{inr(billingTotals.tax)}</span>
              </div>
              <div className="flex justify-between font-display font-bold text-lg pt-1">
                <span>Total</span>
                <span>{inr(billingTotals.total)}</span>
              </div>
            </div>
            <div className="p-5 border-t border-border grid grid-cols-3 gap-2">
              {(["Cash", "UPI", "Card"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    payOrder(billing.id, m);
                    toast.success(`Paid via ${m}`, {
                      description: `Bill ${inr(billingTotals.total)} settled.`,
                    });
                    setBillingOrderId(null);
                  }}
                  className="py-3.5 rounded-xl bg-primary-gradient text-primary-foreground font-semibold text-sm active:scale-95 transition"
                >
                  {m}
                </button>
              ))}
            </div>

            {linkedMember && (
              <div className="px-5 py-4 bg-primary/5 border-t border-border text-xs flex justify-between items-center animate-fadeIn">
                <div className="min-w-0 flex-1 pr-3">
                  <span className="font-bold text-foreground block truncate">
                    Linked Member: {linkedMember.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground block mt-0.5">
                    Dues Ledger: {inr(linkedMember.dues || 0)} / Max ₹25,000
                  </span>
                </div>
                <button
                  onClick={() => handleChargeToLedger(billing.id, billingTotals.total)}
                  className="py-2.5 px-3.5 rounded-xl bg-primary text-primary-foreground font-bold active:scale-[0.96] transition shadow-soft text-[11px]"
                >
                  Charge to Ledger
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ActiveOrdersStrip({ onBill }: { onBill: (id: string) => void }) {
  const { orders, menu } = useRaktix();
  const live = orders.filter(
    (o) => o.status === "kitchen" || o.status === "ready" || o.status === "served",
  );
  if (live.length === 0) return null;
  return (
    <div className="px-3 py-2 overflow-x-auto border-b border-border no-scrollbar">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1 shrink-0">
          Active
        </span>
        {live.map((o) => {
          const t = orderTotals(o, menu);
          const colors: Record<string, string> = {
            kitchen: "bg-warning/20 text-warning-foreground border-warning/40",
            ready: "bg-success/20 text-success-foreground border-success/40",
            served: "bg-accent/20 text-accent-foreground border-accent/40",
          };
          return (
            <button
              key={o.id}
              onClick={() => onBill(o.id)}
              className={`shrink-0 rounded-lg border px-3 py-2 min-h-[44px] text-left active:scale-95 transition ${colors[o.status]}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-xs">{o.table}</span>
                <span className="text-[9px] uppercase font-bold">{o.status}</span>
              </div>
              <div className="text-[10px] opacity-70">
                {o.items.length} items · {inr(t.total)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ActiveOrdersDesktop({ onBill }: { onBill: (id: string) => void }) {
  const { orders, menu } = useRaktix();
  const live = orders.filter(
    (o) => o.status === "kitchen" || o.status === "ready" || o.status === "served",
  );
  if (live.length === 0) return null;
  return (
    <div className="fixed bottom-0 left-64 right-[400px] bg-sidebar text-sidebar-foreground border-t border-sidebar-border p-3 overflow-x-auto">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-sidebar-foreground/70 px-2 shrink-0">
          Active
        </span>
        {live.map((o) => {
          const t = orderTotals(o, menu);
          const colors: Record<string, string> = {
            kitchen: "bg-warning text-warning-foreground",
            ready: "bg-success text-success-foreground",
            served: "bg-accent text-accent-foreground",
          };
          return (
            <button
              key={o.id}
              onClick={() => onBill(o.id)}
              className="shrink-0 bg-sidebar-accent rounded-md px-3 py-2 text-left hover:bg-sidebar-accent/80"
            >
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm">{o.table}</span>
                <span
                  className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${colors[o.status]}`}
                >
                  {o.status}
                </span>
              </div>
              <div className="text-[10px] text-sidebar-foreground/60">
                {o.items.length} items · {inr(t.total)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
