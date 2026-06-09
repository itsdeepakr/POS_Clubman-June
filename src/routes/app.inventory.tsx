import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useRaktix, inr } from "@/lib/raktix-store";
import { Boxes, AlertTriangle, Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/inventory")({
  component: Inventory,
});

function Inventory() {
  const { inventory, restock } = useRaktix();
  const [restockId, setRestockId] = useState<string | null>(null);
  const [qty, setQty] = useState(0);
  const totalValue = inventory.reduce((s, i) => s + i.stock * i.costPerUnit, 0);
  const low = inventory.filter((i) => i.stock <= i.reorder);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1400px]">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <Boxes className="w-7 h-7 text-primary" />
            Inventory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Stock value: <b>{inr(Math.round(totalValue))}</b> · {low.length} low
          </p>
        </div>
      </header>

      {low.length > 0 && (
        <div className="bg-destructive/5 border border-destructive/30 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-destructive">Reorder needed</div>
            <div className="text-sm text-muted-foreground mt-1">
              {low.map((i) => i.name).join(", ")}
            </div>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-x-auto shadow-soft">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3">Item</th>
              <th className="text-right px-4 py-3">Stock</th>
              <th className="text-right px-4 py-3">Reorder At</th>
              <th className="text-right px-4 py-3">Cost / Unit</th>
              <th className="text-right px-4 py-3">Value</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((i) => {
              const lowItem = i.stock <= i.reorder;
              return (
                <tr key={i.id} className="border-t border-border hover:bg-muted/30">
                  <td className="px-4 py-3 font-semibold">{i.name}</td>
                  <td
                    className={`px-4 py-3 text-right font-display font-bold ${lowItem ? "text-destructive" : ""}`}
                  >
                    {i.stock} {i.unit}
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">
                    {i.reorder} {i.unit}
                  </td>
                  <td className="px-4 py-3 text-right">{inr(i.costPerUnit)}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {inr(Math.round(i.stock * i.costPerUnit))}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => {
                        setRestockId(i.id);
                        setQty(0);
                      }}
                      className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Restock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {restockId && (
        <div
          className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4"
          onClick={() => setRestockId(null)}
        >
          <div
            className="bg-card rounded-2xl shadow-elegant w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display font-bold text-lg mb-2">
              Restock {inventory.find((i) => i.id === restockId)?.name}
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Add quantity received from supplier (in{" "}
              {inventory.find((i) => i.id === restockId)?.unit}).
            </p>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(+e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-background border border-input text-sm"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setRestockId(null)}
                className="flex-1 py-2.5 rounded-md bg-muted font-semibold text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (qty > 0) {
                    restock(restockId, qty);
                    toast.success("Stock updated");
                  }
                  setRestockId(null);
                }}
                className="flex-1 py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold text-sm"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
