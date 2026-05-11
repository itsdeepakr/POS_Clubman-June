/**
 * Members Manager — view, add, edit, delete members.
 * Shows membership type, dues, active status.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClub } from "@/lib/club-store";
import { inr, relTime } from "@/lib/club-data";
import { Plus, X, Check, Search, UserPlus, Phone, Mail, Trash2, Edit3 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/community")({
  component: MembersManager,
});

function MembersManager() {
  const { members, addMember, updateMember, deleteMember } = useClub();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive" | "dues">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const filtered = members
    .filter((m) => {
      if (filter === "active") return m.active;
      if (filter === "inactive") return !m.active;
      if (filter === "dues") return m.dues > 0;
      return true;
    })
    .filter((m) => !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.phone.includes(search) || m.email.toLowerCase().includes(search.toLowerCase()));

  const activeCount = members.filter((m) => m.active).length;
  const totalDues = members.reduce((s, m) => s + m.dues, 0);

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Members</h1>
            <p className="text-xs text-muted-foreground">{activeCount} active · {inr(totalDues)} dues</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="bg-primary text-primary-foreground rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
          >
            <UserPlus className="w-3.5 h-3.5"/> Add
          </button>
        </div>
        <div className="mt-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground"/>
          <input
            type="text" inputMode="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
            placeholder="Search name, phone, email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {(["all", "active", "inactive", "dues"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition ${filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {f === "dues" ? "With Dues" : f}
            </button>
          ))}
        </div>
      </header>

      <div className="px-4 pb-4 space-y-2">
        {filtered.map((m) => (
          <div key={m.id} className={`bg-card border rounded-xl p-3 ${!m.active ? "opacity-60 border-border" : "border-border"}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted grid place-items-center text-lg font-bold shrink-0">
                {m.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm truncate">{m.name}</span>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                    m.membershipType === "VIP" ? "bg-amber-100 text-amber-700" :
                    m.membershipType === "Premium" ? "bg-blue-100 text-blue-700" :
                    "bg-muted text-muted-foreground"
                  }`}>{m.membershipType}</span>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <span className="flex items-center gap-0.5"><Phone className="w-2.5 h-2.5"/>{m.phone}</span>
                </div>
                {m.dues > 0 && <div className="text-xs text-amber-600 font-semibold mt-0.5">Dues: {inr(m.dues)}</div>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => setEditId(m.id)}
                  className="p-2 rounded-lg hover:bg-muted active:bg-muted"
                  aria-label="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5 text-muted-foreground"/>
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground text-sm py-16">No members found</p>
        )}
      </div>

      {showAdd && (
        <MemberForm
          title="Add Member"
          onClose={() => setShowAdd(false)}
          onSave={(m) => {
            addMember(m);
            setShowAdd(false);
            toast.success("Member added!");
          }}
        />
      )}

      {editId && (() => {
        const mem = members.find((m) => m.id === editId);
        if (!mem) return null;
        return (
          <MemberForm
            title="Edit Member"
            initial={mem}
            onClose={() => setEditId(null)}
            onSave={(m) => {
              updateMember(editId, m);
              setEditId(null);
              toast.success("Member updated!");
            }}
            onDelete={() => {
              deleteMember(editId);
              setEditId(null);
              toast("Member removed");
            }}
          />
        );
      })()}
    </>
  );
}

type MemberFormData = {
  name: string;
  phone: string;
  email: string;
  membershipType: "Regular" | "Premium" | "VIP";
  active: boolean;
  dues: number;
};

function MemberForm({ title, initial, onClose, onSave, onDelete }: {
  title: string;
  initial?: MemberFormData;
  onClose: () => void;
  onSave: (m: MemberFormData) => void;
  onDelete?: () => void;
}) {
  const [form, setForm] = useState<MemberFormData>({
    name: initial?.name ?? "",
    phone: initial?.phone ?? "",
    email: initial?.email ?? "",
    membershipType: initial?.membershipType ?? "Regular",
    active: initial?.active ?? true,
    dues: initial?.dues ?? 0,
  });

  const valid = form.name.trim().length >= 2 && form.phone.trim().length >= 5;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={onClose}>
      <div className="bg-background w-full max-w-md rounded-t-3xl max-h-[92dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg">{title}</h3>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted" aria-label="Close"><X className="w-4 h-4"/></button>
          </div>

          <div className="space-y-3">
            <InputField
              label="Name" type="text" inputMode="text" autoComplete="name"
              value={form.name} onChange={(v) => setForm({ ...form, name: v })}
              placeholder="Full name"
            />
            <InputField
              label="Phone" type="tel" inputMode="tel" autoComplete="tel"
              value={form.phone} onChange={(v) => setForm({ ...form, phone: v })}
              placeholder="+91 98765 43210"
            />
            <InputField
              label="Email" type="email" inputMode="email" autoComplete="email"
              value={form.email} onChange={(v) => setForm({ ...form, email: v })}
              placeholder="email@example.com"
            />
            <div>
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Membership</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {(["Regular", "Premium", "VIP"] as const).map((t) => (
                  <button
                    key={t} type="button"
                    onClick={() => setForm({ ...form, membershipType: t })}
                    className={`py-2 rounded-xl text-xs font-semibold border-2 transition ${form.membershipType === t ? "border-primary bg-primary/5 text-primary" : "border-border"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <InputField
              label="Outstanding Dues (₹)" type="number" inputMode="numeric"
              value={String(form.dues)} onChange={(v) => setForm({ ...form, dues: Math.max(0, Number(v) || 0) })}
              placeholder="0"
            />
            <div className="flex items-center justify-between p-3 bg-card border border-border rounded-xl">
              <span className="text-sm">Active member</span>
              <button type="button" onClick={() => setForm({ ...form, active: !form.active })}
                className={`relative w-10 h-6 rounded-full transition ${form.active ? "bg-primary" : "bg-muted-foreground/30"}`}>
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-background transition ${form.active ? "left-[1.125rem]" : "left-0.5"}`}/>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSave(form)}
              disabled={!valid}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition"
            >
              <Check className="w-4 h-4"/> Save
            </button>

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="w-full py-2.5 rounded-xl bg-muted text-red-500 font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5"/> Remove Member
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text", inputMode, autoComplete }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string;
  type?: string; inputMode?: string; autoComplete?: string;
}) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">{label}</label>
      <input
        type={type}
        inputMode={inputMode as any}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
        placeholder={placeholder}
        className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
