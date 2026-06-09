import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useRaktix, inr } from "@/lib/raktix-store";
import { CATEGORIES, type Category, type MenuItem } from "@/lib/raktix-data";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/menu")({
  component: MenuPage,
});

function MenuPage() {
  const { menu, toggleAvailability, upsertMenu, deleteMenu } = useRaktix();
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1400px]">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Menu Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {menu.length} items · {menu.filter((m) => m.available).length} available
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant"
        >
          <Plus className="w-4 h-4" />
          New Item
        </button>
      </header>

      {CATEGORIES.map((cat) => {
        const items = menu.filter((m) => m.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} className="mb-8">
            <h2 className="font-display text-lg font-bold mb-3 text-foreground/80">
              {cat}{" "}
              <span className="text-muted-foreground text-sm font-sans">({items.length})</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((m) => (
                <div
                  key={m.id}
                  className={`bg-card border border-border rounded-xl p-4 ${!m.available ? "opacity-60" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-3xl">{m.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3 h-3 rounded-sm border-2 shrink-0 ${m.veg ? "border-success" : "border-destructive"}`}
                        />
                        <h3 className="font-semibold truncate">{m.name}</h3>
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="font-display font-bold text-primary">{inr(m.price)}</span>
                        <span className="text-xs text-muted-foreground">cost {inr(m.cost)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={m.available}
                        onChange={() => toggleAvailability(m.id)}
                        className="accent-primary"
                      />
                      Available
                    </label>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditing(m)}
                        className="p-1.5 rounded hover:bg-muted"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(m)}
                        className="p-1.5 rounded hover:bg-destructive/10 text-destructive"
                        aria-label={`Delete ${m.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {(editing || showNew) && (
        <ItemEditor
          initial={editing}
          onClose={() => {
            setEditing(null);
            setShowNew(false);
          }}
          onSave={(m) => {
            upsertMenu(m);
            toast.success(editing ? "Item updated" : "Item added");
            setEditing(null);
            setShowNew(false);
          }}
        />
      )}
      {deleteTarget && (
        <ConfirmSheet
          title={`Delete ${deleteTarget.name}?`}
          body="This removes the item from the menu for this demo outlet."
          confirm="Delete item"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            deleteMenu(deleteTarget.id);
            toast.success("Item deleted");
            setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}

function ItemEditor({
  initial,
  onClose,
  onSave,
}: {
  initial: MenuItem | null;
  onClose: () => void;
  onSave: (m: MenuItem) => void;
}) {
  const [m, setM] = useState<MenuItem>(
    initial ?? {
      id: "m-" + Date.now(),
      name: "",
      category: "Mains",
      price: 0,
      cost: 0,
      veg: true,
      available: true,
      emoji: "🍽️",
    },
  );
  return (
    <div
      className="fixed inset-0 bg-black/60 grid place-items-end sm:place-items-center z-50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-t-2xl sm:rounded-2xl shadow-elegant w-full max-w-md max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-display font-bold">{initial ? "Edit Item" : "New Menu Item"}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-muted">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <Field label="Name">
            <input
              value={m.name}
              onChange={(e) => setM({ ...m, name: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Category">
              <select
                value={m.category}
                onChange={(e) => setM({ ...m, category: e.target.value as Category })}
                className={inputCls}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Emoji">
              <input
                value={m.emoji}
                onChange={(e) => setM({ ...m, emoji: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Price (₹)">
              <input
                type="number"
                value={m.price}
                onChange={(e) => setM({ ...m, price: +e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Cost (₹)">
              <input
                type="number"
                value={m.cost}
                onChange={(e) => setM({ ...m, cost: +e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={m.veg}
              onChange={(e) => setM({ ...m, veg: e.target.checked })}
            />
            Vegetarian
          </label>
        </div>
        <div className="p-5 border-t border-border flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-md bg-muted text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (!m.name) return;
              onSave(m);
            }}
            className="flex-1 py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmSheet({
  title,
  body,
  confirm,
  onCancel,
  onConfirm,
}: {
  title: string;
  body: string;
  confirm: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/60 grid place-items-end sm:place-items-center z-50 p-0 sm:p-4"
      onClick={onCancel}
    >
      <div
        className="bg-card rounded-t-2xl sm:rounded-2xl shadow-elegant w-full max-w-sm p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display font-bold text-lg">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{body}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button onClick={onCancel} className="py-2.5 rounded-md bg-muted text-sm font-semibold">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="py-2.5 rounded-md bg-destructive text-destructive-foreground text-sm font-semibold"
          >
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full px-3 py-2 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
