import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useRaktix, inr } from "@/lib/raktix-store";
import { Users, Plus, Phone, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/crm")({
  component: CRM,
});

function CRM() {
  const { customers, addCustomer } = useRaktix();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const tierColor = {
    Gold: "bg-accent text-accent-foreground",
    Silver: "bg-muted text-foreground",
    Bronze: "bg-secondary text-secondary-foreground",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1400px]">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" />
            Customer CRM
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {customers.length} customers · {customers.filter((c) => c.tier === "Gold").length}{" "}
            gold-tier
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers.map((c) => (
          <div key={c.id} className="bg-card border border-border rounded-xl p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-gradient grid place-items-center text-primary-foreground font-display font-bold text-lg">
                  {c.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{c.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {c.phone}
                  </p>
                </div>
              </div>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${tierColor[c.tier]}`}
              >
                {c.tier}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border">
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">
                  Visits
                </div>
                <div className="font-display font-bold">{c.visits}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">
                  Spend
                </div>
                <div className="font-display font-bold">{inr(c.spend)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider">
                  Points
                </div>
                <div className="font-display font-bold text-primary">{c.points}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-card rounded-2xl shadow-elegant w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-display font-bold">New Customer</h3>
              <button onClick={() => setOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-md bg-background border border-input text-sm"
                />
              </div>
              <div>
                <label className="text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  Phone
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-md bg-background border border-input text-sm"
                />
              </div>
            </div>
            <div className="p-5 border-t border-border">
              <button
                onClick={() => {
                  if (!name || !phone) {
                    toast.error("Name and phone required");
                    return;
                  }
                  addCustomer({ name, phone });
                  toast.success("Customer added");
                  setOpen(false);
                  setName("");
                  setPhone("");
                }}
                className="w-full py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold"
              >
                Add Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
