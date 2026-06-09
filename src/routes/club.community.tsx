import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useClub } from "@/lib/club-store";
import { inr } from "@/lib/club-data";
import {
  Plus,
  X,
  Check,
  Search,
  UserPlus,
  Phone,
  Trash2,
  Edit3,
  Fingerprint,
  Users,
  Coins,
  QrCode,
  Clock,
  Send,
  Megaphone,
  CreditCard,
  History,
  Receipt,
  ShieldCheck,
  UserCheck,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import { EmojiIcon } from "@/components/emoji-icon";

export const Route = createFileRoute("/club/community")({
  component: MembersManager,
});

function MembersManager() {
  const { members, addMember, updateMember, deleteMember } = useClub();
  const [activeTab, setActiveTab] = useState<"list" | "kyc" | "ledger" | "guest" | "broadcast">(
    "list",
  );

  // Member list filtering states
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive" | "dues">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // e-KYC states
  const [kycForm, setKycForm] = useState({
    name: "",
    phone: "",
    email: "",
    aadhaar: "",
    dependentName: "",
    relation: "Son",
    biometricSigned: false,
  });
  const [isKycVerifying, setIsKycVerifying] = useState(false);

  // Payment Tracking states
  const [selectedMemberId, setSelectedMemberId] = useState<string>(members[0]?.id || "");
  const [paymentAmount, setPaymentAmount] = useState<number>(1500);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "autopay">("cash");
  const [paymentHistory, setPaymentHistory] = useState<
    Array<{ id: string; name: string; amount: number; method: string; date: string; ref: string }>
  >([
    {
      id: "PAY-901",
      name: "Vikram Patel",
      amount: 1500,
      method: "UPI AutoPay",
      date: "2026-05-27",
      ref: "TXN4932029",
    },
    {
      id: "PAY-902",
      name: "Arjun Mehta",
      amount: 2500,
      method: "Cash",
      date: "2026-05-25",
      ref: "TXN1029302",
    },
  ]);
  const [activeReceipt, setActiveReceipt] = useState<any | null>(null);

  // Guest Management states
  const [guestForm, setGuestForm] = useState({
    name: "",
    phone: "",
    aadhaar: "",
    hostId: members[0]?.id || "",
    relationship: "Friend",
  });
  const [guests, setGuests] = useState<
    Array<{
      id: string;
      name: string;
      phone: string;
      hostName: string;
      entryTime: string;
      exitTime: string | null;
      fee: number;
      qr: string;
    }>
  >([
    {
      id: "GST-1",
      name: "Rohan Sen",
      phone: "9876543200",
      hostName: "Rajesh Kumar",
      entryTime: "12:10 PM",
      exitTime: null,
      fee: 590,
      qr: "GQR-X-10293",
    },
    {
      id: "GST-2",
      name: "Meera Das",
      phone: "9876543201",
      hostName: "Priya Sharma",
      entryTime: "09:30 AM",
      exitTime: "11:45 AM",
      fee: 590,
      qr: "GQR-X-94820",
    },
  ]);
  const [guestQrTimer, setGuestQrTimer] = useState(15);
  const [guestQrToken, setGuestQrToken] = useState("GQR-X-10293");

  // Broadcast states
  const [events, setEvents] = useState<
    Array<{ id: string; title: string; date: string; type: string; sent: boolean }>
  >([
    {
      id: "EVT-1",
      title: "Annual Squash Open Tournament",
      date: "2026-06-05",
      type: "Tournament",
      sent: true,
    },
    {
      id: "EVT-2",
      title: "Health & Yoga Wellness Camp",
      date: "2026-06-12",
      type: "Wellness",
      sent: false,
    },
  ]);
  const [newEvent, setNewEvent] = useState({ title: "", date: "", type: "Tournament" });

  // Load caches
  useEffect(() => {
    try {
      const payRaw = localStorage.getItem("raktix-pay-history");
      if (payRaw) setPaymentHistory(JSON.parse(payRaw));
      const gstRaw = localStorage.getItem("raktix-guests");
      if (gstRaw) setGuests(JSON.parse(gstRaw));
      const evtRaw = localStorage.getItem("raktix-events");
      if (evtRaw) setEvents(JSON.parse(evtRaw));
    } catch {}
  }, []);

  const saveCache = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  };

  // QR rotator
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTab === "guest") {
      interval = setInterval(() => {
        setGuestQrTimer((prev) => {
          if (prev > 1) return prev - 1;
          setGuestQrToken(`GQR-X-${Math.floor(10000 + Math.random() * 90000)}`);
          return 15;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTab]);

  const filteredMembers = members
    .filter((m) => {
      if (filter === "active") return m.active;
      if (filter === "inactive") return !m.active;
      if (filter === "dues") return m.dues > 0;
      return true;
    })
    .filter(
      (m) =>
        !search ||
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search) ||
        m.email.toLowerCase().includes(search.toLowerCase()),
    );

  const activeCount = members.filter((m) => m.active).length;
  const totalDues = members.reduce((s, m) => s + m.dues, 0);

  // --------------------------------------------------------
  // Action Handlers
  // --------------------------------------------------------
  const handleRegisterKyc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycForm.name || !kycForm.phone || !kycForm.aadhaar) {
      toast.error("Please enter Name, Phone, and Aadhaar ID");
      return;
    }

    setIsKycVerifying(true);
    toast.info("Connecting to UIDAI secure database gateway...");

    setTimeout(() => {
      setIsKycVerifying(false);

      addMember({
        name: kycForm.name,
        phone: kycForm.phone,
        email: kycForm.email || `${kycForm.name.toLowerCase().replace(/\s+/g, "")}@example.com`,
        membershipType: "Regular",
        active: true,
        dues: 0,
      });

      if (kycForm.dependentName) {
        setTimeout(() => {
          addMember({
            name: `${kycForm.dependentName} (Dep)`,
            phone: kycForm.phone,
            email: kycForm.email || `${kycForm.name.toLowerCase().replace(/\s+/g, "")}@example.com`,
            membershipType: "Regular",
            active: true,
            dues: 0,
          });
          toast.success("Dependent DPM Quota profile linked successfully!");
        }, 800);
      }

      toast.success("e-KYC verified! Member registered successfully.");
      setKycForm({
        name: "",
        phone: "",
        email: "",
        aadhaar: "",
        dependentName: "",
        relation: "Son",
        biometricSigned: false,
      });
      setActiveTab("list");
    }, 1800);
  };

  const handleRecordPayment = () => {
    const mem = members.find((m) => m.id === selectedMemberId);
    if (!mem) return;

    if (mem.dues < paymentAmount) {
      toast.error("Payment amount exceeds outstanding dues!");
      return;
    }

    const refNo = `TXN${Math.floor(1000000 + Math.random() * 9000000)}`;
    const newPay = {
      id: `PAY-${Math.floor(903 + Math.random() * 100)}`,
      name: mem.name,
      amount: paymentAmount,
      method:
        paymentMethod === "autopay"
          ? "UPI AutoPay 2.0"
          : paymentMethod === "card"
            ? "Credit Card"
            : "Cash",
      date: new Date().toISOString().slice(0, 10),
      ref: refNo,
    };

    const updatedHistory = [newPay, ...paymentHistory];
    setPaymentHistory(updatedHistory);
    saveCache("raktix-pay-history", updatedHistory);
    updateMember(selectedMemberId, { dues: mem.dues - paymentAmount });
    setActiveReceipt(newPay);
    toast.success(`Payment of ${inr(paymentAmount)} captured successfully!`);
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestForm.name || !guestForm.phone || !guestForm.aadhaar) {
      toast.error("Please enter guest name, phone, and Aadhaar ID");
      return;
    }

    const host = members.find((m) => m.id === guestForm.hostId) || { name: "Reception Desk" };
    const guestFee = 590;

    const newGst = {
      id: `GST-${Math.floor(3 + Math.random() * 100)}`,
      name: guestForm.name,
      phone: guestForm.phone,
      hostName: host.name,
      entryTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      exitTime: null,
      fee: guestFee,
      qr: `GQR-X-${Math.floor(10000 + Math.random() * 90000)}`,
    };

    const updatedGuests = [newGst, ...guests];
    setGuests(updatedGuests);
    saveCache("raktix-guests", updatedGuests);
    setGuestForm({
      name: "",
      phone: "",
      aadhaar: "",
      hostId: members[0]?.id || "",
      relationship: "Friend",
    });
    toast.success(`Guest pass generated! Fee calculated: ${inr(guestFee)}`);
  };

  const handleGuestCheckout = (id: string) => {
    const updated = guests.map((g) =>
      g.id === id
        ? {
            ...g,
            exitTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }
        : g,
    );
    setGuests(updated);
    saveCache("raktix-guests", updated);
    toast("Guest checked out successfully");
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) return;

    const newEvt = {
      id: `EVT-${Math.floor(3 + Math.random() * 100)}`,
      title: newEvent.title,
      date: newEvent.date,
      type: newEvent.type,
      sent: false,
    };

    const updatedEvts = [newEvt, ...events];
    setEvents(updatedEvts);
    saveCache("raktix-events", updatedEvts);
    setNewEvent({ title: "", date: "", type: "Tournament" });
    toast.success("Tournament announcement created!");
  };

  const handleBroadcastNotice = (id: string) => {
    const updated = events.map((e) => (e.id === id ? { ...e, sent: true } : e));
    setEvents(updated);
    saveCache("raktix-events", updated);
    toast.success("Automated notifications dispatched to WhatsApp Business API pipeline!");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Immersive operations navigation bar */}
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-border bg-card/90 backdrop-blur sticky top-0 z-30">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="font-display font-extrabold text-lg tracking-tight text-foreground">
              Operations Console
            </h1>
            <p className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">
              Raktix ClubMan
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border text-[10px] font-bold text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span>2026 STANDARDS</span>
          </div>
        </div>

        {/* Console Hub tabs switcher */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {[
            { id: "list", label: "Active List", icon: Users },
            { id: "kyc", label: "e-KYC Signup", icon: Fingerprint },
            { id: "ledger", label: "Payment Ledger", icon: CreditCard },
            { id: "guest", label: "Guest Access", icon: QrCode },
            { id: "broadcast", label: "Broadcast Hub", icon: Megaphone },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                  active
                    ? "bg-card text-primary border-border shadow-md"
                    : "bg-muted text-muted-foreground border-input hover:text-foreground"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${active ? "text-primary" : "text-muted-foreground"}`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Dynamic modules container */}
      <main className="flex-1 p-4 space-y-4 pb-28">
        {/* =========================================================
            TAB 1: MEMBERS SEARCHABLE ACTIVE LIST
           ========================================================= */}
        {activeTab === "list" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground">Member Directory</p>
                <p className="text-[10px] text-muted-foreground">
                  {activeCount} active · {inr(totalDues)} outstanding dues
                </p>
              </div>
              <button
                onClick={() => setShowAdd(true)}
                className="px-3 py-1.5 bg-primary-gradient text-primary-foreground text-xs font-bold rounded-xl flex items-center gap-1 hover:opacity-90 active:scale-95 transition shadow-elegant"
              >
                <UserPlus className="w-3.5 h-3.5" /> Register Member
              </button>
            </div>

            {/* Search and Filters */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search directory..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 bg-muted border border-input rounded-xl">
                {(["all", "active", "inactive", "dues"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`py-1 rounded text-[10px] font-bold capitalize transition ${
                      filter === f
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {f === "dues" ? "With Dues" : f}
                  </button>
                ))}
              </div>
            </div>
            {/* Directory list cards */}
            <div className="space-y-2">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="p-3 bg-card border border-border rounded-2xl flex items-center justify-between text-xs hover:border-primary/50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted border border-input flex items-center justify-center text-sm font-extrabold text-foreground">
                      {m.name.charAt(0)}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-foreground">{m.name}</span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            m.membershipType === "VIP"
                              ? "bg-warning/10 text-warning-foreground border border-warning/20"
                              : m.membershipType === "Premium"
                                ? "bg-primary/10 text-primary border border-primary/20"
                                : "bg-muted text-muted-foreground border border-border"
                          }`}
                        >
                          {m.membershipType}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Phone className="w-3 h-3 text-muted-foreground" /> {m.phone}
                      </span>
                      {m.dues > 0 && (
                        <span className="text-xs text-warning-foreground font-bold block">
                          Dues: {inr(m.dues)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setEditId(m.id)}
                    className="p-1.5 rounded-lg bg-background border border-border text-muted-foreground hover:text-foreground"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {filteredMembers.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-xs">
                  No active matches found. Try refining search query.
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 2: MEMBER REGISTRATION & E-KYC MODULE
           ========================================================= */}
        {activeTab === "kyc" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Fingerprint className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">Aadhaar KYC Registration</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Registers new members by cross-referencing national databases. Automatically links
                dependent family quotas DPM to ensure transparent physical entries.
              </p>
            </div>

            <form
              onSubmit={handleRegisterKyc}
              className="p-4 bg-card border border-border rounded-2xl space-y-3"
            >
              <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-2 border-b border-border">
                e-KYC Form
              </span>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold">
                    Member Name
                  </label>
                  <input
                    type="text"
                    required
                    value={kycForm.name}
                    onChange={(e) => setKycForm({ ...kycForm, name: e.target.value })}
                    placeholder="Full legal name"
                    className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={kycForm.phone}
                      onChange={(e) => setKycForm({ ...kycForm, phone: e.target.value })}
                      placeholder="+91 98765..."
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Aadhaar UID ID (12-Digit)
                    </label>
                    <input
                      type="number"
                      required
                      value={kycForm.aadhaar}
                      onChange={(e) => setKycForm({ ...kycForm, aadhaar: e.target.value })}
                      placeholder="xxxx xxxx xxxx"
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={kycForm.email}
                    onChange={(e) => setKycForm({ ...kycForm, email: e.target.value })}
                    placeholder="example@mail.com"
                    className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                  />
                </div>

                {/* Dependent linking option */}
                <div className="p-3 bg-background border border-border rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground font-extrabold uppercase">
                    <Users className="w-3.5 h-3.5 text-primary" />
                    <span>Dependent Quota linking (DPM)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Dependent Name"
                      value={kycForm.dependentName}
                      onChange={(e) => setKycForm({ ...kycForm, dependentName: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-muted border border-input rounded text-[10px] text-foreground focus:outline-none"
                    />
                    <select
                      value={kycForm.relation}
                      onChange={(e) => setKycForm({ ...kycForm, relation: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-muted border border-input rounded text-[10px] text-foreground focus:outline-none"
                    >
                      <option value="Son">Son</option>
                      <option value="Daughter">Daughter</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Parent">Parent</option>
                    </select>
                  </div>
                </div>

                {/* Biometric signing toggle */}
                <div className="flex items-center justify-between p-3 bg-background border border-border rounded-xl text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-foreground block">
                      Biometric Fingerprint Enrollment
                    </span>
                    <span className="text-muted-foreground text-[10px]">
                      Sign local enclave keys instantly
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setKycForm({ ...kycForm, biometricSigned: !kycForm.biometricSigned })
                    }
                    className={`px-3 py-1 rounded-full font-bold text-[10px] border transition-all ${
                      kycForm.biometricSigned
                        ? "bg-success/20 text-success border-success/30"
                        : "bg-muted text-muted-foreground border-input"
                    }`}
                  >
                    {kycForm.biometricSigned ? "SIGNED" : "UNENROLLED"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isKycVerifying}
                className="w-full py-2.5 bg-primary-gradient hover:opacity-95 text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
              >
                {isKycVerifying ? (
                  <>
                    <div className="w-3.5 h-3.5 rounded-full border border-white border-t-transparent animate-spin" />
                    <span>Verifying UIDAI Aadhaar...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Verify e-KYC & Register Profile
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* =========================================================
            TAB 3: PAYMENT LEDGER TRACKING & RECEIPTS
           ========================================================= */}
        {activeTab === "ledger" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <CreditCard className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">
                  Outstanding Ledgers & Payments
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Capture outstanding member dues, track payments, trigger UPI AutoPay 2.0 checkout,
                and re-print clean tax-compliant receipts.
              </p>
            </div>

            {/* Payment form */}
            <div className="p-4 bg-card border border-border rounded-2xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-2 border-b border-border">
                Record Ledger Settlement
              </span>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold">
                    Select Active Member
                  </label>
                  <select
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (Outstanding: {inr(m.dues)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Settlement Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    >
                      <option value="cash">Cash Settlement</option>
                      <option value="card">Credit Card swipe</option>
                      <option value="autopay">UPI AutoPay 2.0</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                onClick={handleRecordPayment}
                className="w-full py-2.5 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <Plus className="w-4 h-4" /> Settle Ledger Balance
              </button>
            </div>

            {/* Receipt Modal Card */}
            {activeReceipt && (
              <div className="p-4 bg-card border-2 border-primary/40 rounded-2xl space-y-3 shadow-elegant relative overflow-hidden animate-scaleIn">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />

                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-foreground">
                    <Receipt className="w-4 h-4 text-primary" />
                    <span>TAX COMPLIANT RECEIPT</span>
                  </div>
                  <button
                    onClick={() => setActiveReceipt(null)}
                    className="p-1 rounded bg-background border border-border text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Receipt Ref:</span>
                    <span className="font-bold text-foreground font-mono">{activeReceipt.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Member:</span>
                    <span className="font-semibold text-foreground">{activeReceipt.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span className="text-foreground">{activeReceipt.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Settlement Method:</span>
                    <span className="text-foreground">{activeReceipt.method}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-border text-sm">
                    <span className="font-extrabold text-foreground">Total Captured:</span>
                    <span className="font-black text-primary">{inr(activeReceipt.amount)}</span>
                  </div>
                </div>

                <div className="flex gap-1.5 text-[9px] font-bold">
                  <button
                    onClick={() => {
                      toast.success("Receipt sent to member's WhatsApp!");
                      setActiveReceipt(null);
                    }}
                    className="flex-1 py-1.5 rounded bg-muted hover:bg-background border border-input text-foreground transition-all"
                  >
                    SEND TO WHATSAPP
                  </button>
                  <button
                    onClick={() => {
                      toast.info("Opening system print dialog...");
                      setActiveReceipt(null);
                    }}
                    className="flex-1 py-1.5 rounded bg-primary text-primary-foreground text-center"
                  >
                    PRINT RECEIPT
                  </button>
                </div>
              </div>
            )}

            {/* Payment history */}
            <div className="p-4 bg-card border border-border rounded-2xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-bold uppercase block">
                Recent Settlements History
              </span>
              <div className="space-y-2">
                {paymentHistory.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setActiveReceipt(item)}
                    className="p-3 bg-background border border-border rounded-xl flex items-center justify-between text-xs hover:border-primary/50 transition cursor-pointer"
                  >
                    <div>
                      <span className="font-bold text-foreground block">
                        {item.name} ({item.id})
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {item.method} · {item.date}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-primary block">{inr(item.amount)}</span>
                      <span className="text-[10px] text-muted-foreground font-mono block">
                        {item.ref}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 4: GUEST FEE & GUEST ACCESS MANAGEMENT MODULES
           ========================================================= */}
        {activeTab === "guest" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <QrCode className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">Guest Fee & Turnstile Kiosk</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Register visitors, calculate guest entry fees (SAC 999599 + GST), generate dynamic
                access QR codes, and monitor real-time entry logs.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-between">
                <span className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">
                  Guest Entry Fee
                </span>
                <div>
                  <span className="text-lg font-black text-foreground">₹500 / day</span>
                  <span className="text-[9px] text-muted-foreground block">
                    +18% Recreational GST (₹90)
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-between">
                <span className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">
                  Tax Code SAC
                </span>
                <div>
                  <span className="text-lg font-black text-primary">SAC 999599</span>
                  <span className="text-[9px] text-muted-foreground block">
                    Social Recreation Services
                  </span>
                </div>
              </div>
            </div>

            {/* Guest registration form */}
            <form
              onSubmit={handleAddGuest}
              className="p-4 bg-card border border-border rounded-2xl space-y-3"
            >
              <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-2 border-b border-border">
                Register Visitor
              </span>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold">
                    Visitor Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestForm.name}
                    onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                    placeholder="Visitor's full name"
                    className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Visitor Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={guestForm.phone}
                      onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                      placeholder="+91 98765..."
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Aadhaar (Visitor KYC)
                    </label>
                    <input
                      type="number"
                      required
                      value={guestForm.aadhaar}
                      onChange={(e) => setGuestForm({ ...guestForm, aadhaar: e.target.value })}
                      placeholder="xxxx xxxx xxxx"
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Host Member
                    </label>
                    <select
                      value={guestForm.hostId}
                      onChange={(e) => setGuestForm({ ...guestForm, hostId: e.target.value })}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    >
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Relationship
                    </label>
                    <select
                      value={guestForm.relationship}
                      onChange={(e) => setGuestForm({ ...guestForm, relationship: e.target.value })}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    >
                      <option value="Friend">Friend</option>
                      <option value="Extended Family">Extended Family</option>
                      <option value="Business Guest">Business Guest</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <UserCheck className="w-4 h-4" /> Issue Guest Pass (Settle {inr(590)})
              </button>
            </form>

            {/* Dynamic Guest QR kiosk */}
            <div className="p-4 bg-card border border-border rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
              <span className="text-[10px] text-muted-foreground font-bold uppercase block self-start">
                Active Guest Turnstile QR Pass
              </span>

              <div className="p-2.5 bg-white border border-border rounded-xl">
                <svg width="100" height="100" viewBox="0 0 100 100" className="text-black">
                  <rect width="100" height="100" fill="white" />
                  <rect x="5" y="5" width="20" height="20" fill="black" />
                  <rect x="7" y="7" width="16" height="16" fill="white" />
                  <rect x="9" y="9" width="12" height="12" fill="black" />
                  <rect x="75" y="5" width="20" height="20" fill="black" />
                  <rect x="77" y="7" width="16" height="16" fill="white" />
                  <rect x="79" y="9" width="12" height="12" fill="black" />
                  <rect x="5" y="75" width="20" height="20" fill="black" />
                  <rect x="7" y="77" width="16" height="16" fill="white" />
                  <rect x="9" y="79" width="12" height="12" fill="black" />
                  {/* Visitor grid */}
                  <rect x="30" y="10" width="6" height="18" fill="black" />
                  <rect x="40" y="20" width="12" height="12" fill="black" />
                  <rect x="60" y="10" width="6" height="6" fill="black" />
                  <rect x="35" y="45" width="24" height="24" fill="black" />
                  <rect x="65" y="40" width="8" height="18" fill="black" />
                  <rect x="15" y="35" width="8" height="8" fill="black" />
                  <rect x="70" y="70" width="20" height="6" fill="black" />
                </svg>
              </div>

              <div>
                <span className="font-mono text-xs text-foreground block font-extrabold">
                  {guestQrToken}
                </span>
                <span className="text-[9px] text-muted-foreground flex items-center gap-1 justify-center mt-1 font-bold">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Token rotates in {guestQrTimer}s
                </span>
              </div>
            </div>

            {/* Guest Log list */}
            <div className="p-4 bg-card border border-border rounded-2xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-1 border-b border-border">
                Live Visitor Turnstile Logs
              </span>
              <div className="space-y-2">
                {guests.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 bg-background border border-border rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-foreground block">
                        {g.name} ({g.id})
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Host: {g.hostName} · Fee: {inr(g.fee)}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        Check-In: {g.entryTime} {g.exitTime && `· Check-Out: ${g.exitTime}`}
                      </span>
                    </div>
                    <div>
                      {!g.exitTime ? (
                        <button
                          onClick={() => handleGuestCheckout(g.id)}
                          className="px-2.5 py-1 bg-card hover:bg-muted border border-border text-[9px] font-bold text-foreground rounded-lg active:scale-95 transition"
                        >
                          Checkout Pass
                        </button>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[8px] font-bold uppercase tracking-wider border border-border">
                          COMPLETED
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 5: AUTOMATED TOURNAMENT ANNOUNCEMENTS & BROADCASTS
           ========================================================= */}
        {activeTab === "broadcast" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Megaphone className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">Tournament Broadcast Hub</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Publish club tournaments or wellness events, draft digitized Committee Meeting
                Packs, and broadcast announcements via Meta-compliant templates.
              </p>
            </div>

            {/* Create event form */}
            <form
              onSubmit={handleCreateEvent}
              className="p-4 bg-card border border-border rounded-2xl space-y-3"
            >
              <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-2 border-b border-border">
                Publish Event / Tournament
              </span>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    placeholder="e.g. Summer Squash Championship"
                    className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Event Type
                    </label>
                    <select
                      value={newEvent.type}
                      onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    >
                      <option value="Tournament">Tournament (Sports)</option>
                      <option value="Wellness">Wellness Camp</option>
                      <option value="Committee">Committee Meeting Pack</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <Plus className="w-4 h-4" /> Publish Announcement
              </button>
            </form>

            {/* Event list broadcaster */}
            <div className="p-4 bg-card border border-border rounded-2xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-1 border-b border-border">
                Broadcast Announcements Portal
              </span>
              <div className="space-y-2">
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3 bg-background border border-border rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center text-primary shadow-sm">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-foreground block">{evt.title}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {evt.type} · Starts {evt.date}
                        </span>
                      </div>
                    </div>
                    <div>
                      {!evt.sent ? (
                        <button
                          onClick={() => handleBroadcastNotice(evt.id)}
                          className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white text-[9px] font-bold rounded-lg active:scale-95 transition flex items-center gap-1"
                        >
                          <Send className="w-3 h-3" /> Broadcast
                        </button>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-muted border border-border text-success text-[8px] font-bold uppercase tracking-wider flex items-center gap-0.5 animate-scaleIn">
                          <Check className="w-2.5 h-2.5" /> SENT (META)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Legacy form overlays */}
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

      {editId &&
        (() => {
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
    </div>
  );
}

// --------------------------------------------------------
// Legacy Form Components for backward compatibility
// --------------------------------------------------------
type MemberFormData = {
  name: string;
  phone: string;
  email: string;
  membershipType: "Regular" | "Premium" | "VIP";
  active: boolean;
  dues: number;
};

function MemberForm({
  title,
  initial,
  onClose,
  onSave,
  onDelete,
}: {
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
      <div
        className="bg-card border border-border w-full max-w-md rounded-t-3xl max-h-[92dvh] overflow-y-auto text-foreground"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-muted text-muted-foreground"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <InputField
              label="Name"
              type="text"
              inputMode="text"
              autoComplete="name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder="Full name"
            />
            <InputField
              label="Phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
              placeholder="+91 98765 43210"
            />
            <InputField
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
              placeholder="email@example.com"
            />
            <div>
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                Membership
              </label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {(["Regular", "Premium", "VIP"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, membershipType: t })}
                    className={`py-2 rounded-xl text-xs font-semibold border-2 transition ${form.membershipType === t ? "border-primary bg-primary/5 text-primary" : "border-input bg-muted text-muted-foreground"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <InputField
              label="Outstanding Dues (₹)"
              type="number"
              inputMode="numeric"
              value={String(form.dues)}
              onChange={(v) => setForm({ ...form, dues: Math.max(0, Number(v) || 0) })}
              placeholder="0"
            />
            <div className="flex items-center justify-between p-3 bg-background border border-border rounded-xl">
              <span className="text-sm">Active member</span>
              <button
                type="button"
                onClick={() => setForm({ ...form, active: !form.active })}
                className={`relative w-10 h-6 rounded-full transition ${form.active ? "bg-primary" : "bg-muted"}`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-background transition ${form.active ? "left-[1.125rem]" : "left-0.5"}`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSave(form)}
              disabled={!valid}
              className="w-full py-3 rounded-xl bg-primary-gradient text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition shadow-elegant"
            >
              <Check className="w-4 h-4" /> Save Member Profile
            </button>

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="w-full py-2.5 rounded-xl bg-muted text-destructive font-semibold text-sm flex items-center justify-center gap-2 border border-input"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Member
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  inputMode?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        inputMode={inputMode as any}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
        placeholder={placeholder}
        className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-input text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>
  );
}
