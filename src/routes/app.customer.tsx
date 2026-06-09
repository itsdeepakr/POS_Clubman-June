import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useRaktix, inr, orderTotals } from "@/lib/raktix-store";
import { CATEGORIES, TABLES, type Category } from "@/lib/raktix-data";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  QrCode,
  Check,
  ShieldCheck,
  Clock,
  ChefHat,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/customer")({
  head: () => ({
    meta: [
      { title: "Raktix POS — Customer Self-Order" },
      {
        name: "description",
        content: "Self-service dining portal: scan QR, place order, waiter verification.",
      },
    ],
  }),
  component: CustomerPortal,
});

function CustomerPortal() {
  const {
    menu,
    cart,
    addToCart,
    setCartQty,
    setCartTable,
    clearCart,
    placeKOT,
    orders,
    advanceKDS,
  } = useRaktix();
  const [selectedTable, setSelectedTable] = useState("T4");
  const [activeStep, setActiveStep] = useState<"scan" | "menu">("scan");
  const [category, setCategory] = useState<Category | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [waiterPin, setWaiterPin] = useState("");
  const [activeCustomerOrderId, setActiveCustomerOrderId] = useState<string | null>(null);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return menu.filter(
      (m) =>
        m.available &&
        (category === "All" || m.category === category) &&
        (!vegOnly || m.veg) &&
        (searchQuery === "" || m.name.toLowerCase().includes(searchQuery.toLowerCase())),
    );
  }, [menu, category, searchQuery, vegOnly]);

  const totals = orderTotals({ items: cart.items }, menu);
  const activeOrder = orders.find((o) => o.id === activeCustomerOrderId);

  const startSelfOrder = (table: string) => {
    setCartTable(table);
    setSelectedTable(table);
    setActiveStep("menu");
    toast.success(`Table QR Verified!`, {
      description: `Dining session active on Table ${table}.`,
    });
  };

  const handlePlaceOrder = () => {
    if (cart.items.length === 0) {
      toast.error("Your cart is empty. Add items from the menu first!");
      return;
    }
    // Place order in "open" state representing pending waiter verification
    const id = placeKOT("open");
    if (id) {
      setActiveCustomerOrderId(id);
      toast.success("Order Placed Successfully!", {
        description: "Your order is placed. Waiting for waiter verification.",
      });
    }
  };

  const handleWaiterVerify = () => {
    if (!waiterPin || waiterPin.length < 4) {
      toast.error("Please enter a valid 4-digit Captain PIN");
      return;
    }
    if (activeCustomerOrderId && activeOrder) {
      // Transition order status: open → kitchen (waiter verified, sent to kitchen)
      // advanceKDS handles: kitchen → ready, ready → served
      // For "open" orders, we need to first move them to "kitchen" status
      if (activeOrder.status === "open") {
        advanceKDS(activeCustomerOrderId); // open → kitchen (handled in store)
      }
      setWaiterPin("");
      toast.success("Order Verified by Captain Rahul!", {
        description: "Sent directly to KDS. Kitchen has started cooking!",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans select-none pb-24">
      {/* Immersive Client Header */}
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-border bg-card/90 backdrop-blur sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/raktix-logo.png"
            alt="Raktix Logo"
            className="w-9 h-9 object-contain shrink-0"
          />
          <div>
            <h1 className="font-display font-extrabold text-sm tracking-tight text-foreground">
              Raktix Self-Order
            </h1>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider block">
              Scan · Order · Dine
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-xl bg-muted border border-border text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
          {activeStep === "menu" ? `Table ${selectedTable}` : "Scan Stand"}
        </span>
      </header>

      {/* STEP 1: SCAN VIRTUAL TABLE QR */}
      {activeStep === "scan" && (
        <main className="flex-1 flex flex-col justify-center items-center px-6 py-12 space-y-8 animate-fadeIn max-w-sm mx-auto w-full">
          <div className="p-6 bg-card border border-border rounded-3xl text-center space-y-4 shadow-elegant w-full">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 grid place-items-center">
              <QrCode className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-foreground">Scan dining Table QR</h2>
              <p className="text-xs text-muted-foreground">
                Select your dining table number to scan and browse the live digital menu.
              </p>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground">
                Select Table
              </label>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-muted border border-input text-xs font-bold text-foreground focus:outline-none"
              >
                {TABLES.map((t) => (
                  <option key={t} value={t}>
                    Table {t}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => startSelfOrder(selectedTable)}
              className="w-full py-3 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant active:scale-95 transition"
            >
              Verify QR & Browse Menu
            </button>
          </div>
        </main>
      )}

      {/* STEP 2: DIGITAL MENU & CHECKOUT */}
      {activeStep === "menu" && (
        <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-5xl mx-auto w-full">
          {/* Menu Catalog */}
          <div className="flex-1 space-y-4">
            {/* Search and Veg Toggles */}
            <div className="p-3.5 bg-card border border-border rounded-2xl flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dining selections..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted border border-input text-xs focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-between gap-3 shrink-0">
                <div className="flex gap-1 overflow-x-auto no-scrollbar max-w-[200px]">
                  {["All", ...CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat as any)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase transition ${
                        category === cat
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-muted-foreground bg-muted px-2.5 py-1.5 rounded-full cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vegOnly}
                    onChange={(e) => setVegOnly(e.target.checked)}
                    className="accent-success"
                  />
                  <span>Veg</span>
                </label>
              </div>
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredItems.map((m) => {
                const inCart = cart.items.find((x) => x.itemId === m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      addToCart(m.id);
                      toast(`${m.emoji} ${m.name} added to cart`);
                    }}
                    className="bg-card border border-border rounded-2xl p-3 text-left hover:border-primary/50 transition relative active:scale-95"
                  >
                    {inCart && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-extrabold grid place-items-center">
                        {inCart.qty}
                      </span>
                    )}
                    <div className="flex justify-between items-start">
                      <span className="text-2xl">{m.emoji}</span>
                      <span
                        className={`w-2 h-2 rounded-full ${m.veg ? "bg-success" : "bg-destructive"}`}
                      />
                    </div>
                    <h3 className="font-bold text-xs text-foreground mt-2.5 truncate">{m.name}</h3>
                    <div className="flex justify-between items-center mt-1">
                      <span className="font-extrabold text-primary text-xs">{inr(m.price)}</span>
                      <Plus className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checkout & Verification Desk */}
          <div className="w-full lg:w-[360px] shrink-0 space-y-4">
            {/* Active Order Verification Desk */}
            {activeOrder && (
              <div className="p-4 bg-card border border-border rounded-2xl space-y-3.5 shadow-elegant">
                <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-wider block pb-2 border-b border-border">
                  Order Verification Kiosk
                </span>

                {activeOrder.status === "open" ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-warning/10 border border-warning/30 rounded-xl flex items-center gap-2 text-xs">
                      <Clock className="w-4 h-4 text-warning shrink-0 animate-spin" />
                      <div>
                        <span className="font-bold block text-foreground">
                          Pending Verification
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Order #{activeOrder.id.slice(-5).toUpperCase()} needs Captain Rahul check.
                        </span>
                      </div>
                    </div>

                    {/* Captain verification popup */}
                    <div className="p-3 bg-muted border border-border rounded-xl space-y-2">
                      <label className="text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground block">
                        Simulate Captain PIN
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          maxLength={4}
                          value={waiterPin}
                          onChange={(e) => setWaiterPin(e.target.value.replace(/\D/g, ""))}
                          placeholder="Enter PIN (e.g. 1234)"
                          className="flex-1 px-3 py-2 bg-background border border-input rounded-lg text-xs font-bold text-foreground focus:outline-none"
                        />
                        <button
                          onClick={handleWaiterVerify}
                          className="px-4 py-2 bg-success text-success-foreground text-xs font-bold rounded-lg"
                        >
                          Verify Order
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-success/10 border border-success/30 rounded-xl flex items-center gap-2.5 text-xs animate-scaleIn">
                    <ChefHat className="w-7 h-7 text-success shrink-0" />
                    <div>
                      <span className="font-bold block text-foreground">Cooking Started!</span>
                      <span className="text-[10px] text-muted-foreground">
                        Verified & routed to kitchen. Order state: {activeOrder.status}.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Shopping Cart and Totals */}
            <div className="p-4 bg-card border border-border rounded-2xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-wider block pb-1 border-b border-border">
                Your Selections
              </span>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {cart.items.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    Your cart is empty. Select menu items to place order.
                  </p>
                )}
                {cart.items.map((it) => {
                  const m = menu.find((x) => x.id === it.itemId)!;
                  return (
                    <div
                      key={it.itemId}
                      className="flex justify-between items-center text-xs p-1.5 bg-muted/40 rounded-lg"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <span className="font-bold block truncate">
                          {m.emoji} {m.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {inr(m.price)} each
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => setCartQty(it.itemId, it.qty - 1)}
                          className="w-6 h-6 bg-background border border-input rounded flex items-center justify-center font-bold"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-bold text-[11px]">{it.qty}</span>
                        <button
                          onClick={() => setCartQty(it.itemId, it.qty + 1)}
                          className="w-6 h-6 bg-background border border-input rounded flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {cart.items.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>{inr(totals.sub)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>GST (5%)</span>
                      <span>{inr(totals.tax)}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-border pt-1 text-primary">
                      <span>Total</span>
                      <span>{inr(totals.total)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={clearCart}
                      className="flex-1 py-2 bg-muted text-foreground text-xs font-bold rounded-lg active:scale-95 transition"
                    >
                      Clear
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      className="flex-[2] py-2 bg-primary-gradient text-primary-foreground text-xs font-bold rounded-lg shadow-elegant active:scale-95 transition"
                    >
                      Place Self-Order
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
