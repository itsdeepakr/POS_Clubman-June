import { createFileRoute } from "@tanstack/react-router";
import { Settings as SettingsIcon } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const [name, setName] = useState("RAKTIX Demo Outlet");
  const [gstin, setGstin] = useState("29ABCDE1234F2Z5");
  const [addr, setAddr] = useState("12, MG Road, Bengaluru 560001");
  const [phone, setPhone] = useState("+91 80 4000 1000");
  const [tax, setTax] = useState(5);

  const reset = () => {
    if (confirm("Reset all demo data (orders, menu changes, customers)?")) {
      localStorage.removeItem("raktix-pos-v1");
      location.reload();
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <header className="mb-6">
        <h1 className="text-3xl font-display font-bold flex items-center gap-2"><SettingsIcon className="w-7 h-7 text-primary"/>Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Outlet, tax, and data preferences</p>
      </header>

      <div className="bg-card border border-border rounded-xl p-6 shadow-soft space-y-4">
        <h2 className="font-display font-bold">Outlet Profile</h2>
        <Field label="Outlet Name"><input value={name} onChange={e => setName(e.target.value)} className={cls}/></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="GSTIN"><input value={gstin} onChange={e => setGstin(e.target.value)} className={cls}/></Field>
          <Field label="Phone"><input value={phone} onChange={e => setPhone(e.target.value)} className={cls}/></Field>
        </div>
        <Field label="Address"><input value={addr} onChange={e => setAddr(e.target.value)} className={cls}/></Field>
        <Field label="GST %"><input type="number" value={tax} onChange={e => setTax(+e.target.value)} className={cls}/></Field>
        <button onClick={() => toast.success("Settings saved")} className="px-5 py-2.5 rounded-md bg-primary-gradient text-primary-foreground font-semibold shadow-elegant">Save Changes</button>
      </div>

      <div className="bg-card border border-destructive/30 rounded-xl p-6 shadow-soft mt-6">
        <h2 className="font-display font-bold text-destructive">Danger Zone</h2>
        <p className="text-sm text-muted-foreground mt-1">Resets demo orders, customers, menu changes, and inventory back to seed.</p>
        <button onClick={reset} className="mt-4 px-5 py-2.5 rounded-md bg-destructive text-destructive-foreground font-semibold">Reset Demo Data</button>
      </div>
    </div>
  );
}

const cls = "w-full mt-1 px-3 py-2 rounded-md bg-background border border-input text-sm";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-xs uppercase font-semibold tracking-wider text-muted-foreground">{label}</span>{children}</label>;
}
