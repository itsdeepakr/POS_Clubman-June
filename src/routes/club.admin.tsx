import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useClub } from "@/lib/club-store";
import { inr } from "@/lib/club-data";
import {
  ShieldCheck,
  CreditCard,
  QrCode,
  Smartphone,
  CheckCircle,
  FileCheck,
  Fingerprint,
  Users,
  MessageSquare,
  AlertTriangle,
  Clock,
  Wifi,
  WifiOff,
  Database,
  Bell,
  Check,
  Send,
  Trash2,
  Cpu,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/admin")({
  component: ClubControlHub,
});

// Repurposing /club/admin as the strategic feature Control Hub with unified semantic variables
function ClubControlHub() {
  const { owner } = useClub();
  const [activeTab, setActiveTab] = useState<"finance" | "dpdp" | "whatsapp" | "iot">("finance");

  if (!owner) return null;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Immersive Glassmorphic Header */}
      <header className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 border-b border-border bg-card/90 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary-gradient flex items-center justify-center shadow-md">
              <Cpu className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg tracking-tight text-foreground">
                Raktix ClubMan
              </h1>
              <p className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">
                Strategic Control Hub
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted border border-border text-[10px] font-bold text-muted-foreground">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span>DPDP 2026 SECURE</span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="grid grid-cols-4 gap-1 mt-4 p-1 rounded-xl bg-muted border border-input">
          {[
            { id: "finance", label: "Billing", icon: CreditCard },
            { id: "dpdp", label: "DPDP 2026", icon: ShieldCheck },
            { id: "whatsapp", label: "WhatsApp", icon: MessageSquare },
            { id: "iot", label: "IoT Edge", icon: QrCode },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold transition-all ${
                  active
                    ? "bg-card text-primary shadow-sm border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Interactive Workspaces */}
      <main className="flex-1 p-4 space-y-4 pb-28">
        {activeTab === "finance" && <FinanceWorkspace />}
        {activeTab === "dpdp" && <DpdpWorkspace />}
        {activeTab === "whatsapp" && <WhatsappWorkspace />}
        {activeTab === "iot" && <IotWorkspace />}
      </main>
    </div>
  );
}

// -------------------------------------------------------------
// 1. FINANCIAL & COMPLIANCE WORKSPACE (UPI AUTOPAY 2.0 & GST)
// -------------------------------------------------------------
function FinanceWorkspace() {
  const [totalInvoice, setTotalInvoice] = useState<number>(4500);
  const [sacCode, setSacCode] = useState<string>("999723");
  const [autopayFlow, setAutopayFlow] = useState<"intent" | "collect" | "qr">("intent");
  const [mandateStatus, setMandateStatus] = useState<"idle" | "triggered" | "banking" | "active">(
    "idle",
  );
  const [mandateCeiling, setMandateCeiling] = useState<number>(10000);
  const [erpSyncLogs, setErpSyncLogs] = useState<string[]>([
    "System booted. Awaiting transaction...",
  ]);

  // GST rate map based on blueprint
  const GST_MAP: Record<string, { label: string; rate: number; rule: string }> = {
    "999723": {
      label: "Gym & Fitness Memberships",
      rate: 0.18,
      rule: "Clubs claim capital ITC; consumer claims blocked under Sec 17(5)(b).",
    },
    "999599": {
      label: "Social & Recreational Club Dues",
      rate: 0.18,
      rule: "Subject to 18% GST once aggregate club turnover exceeds threshold.",
    },
    "9997": {
      label: "Specialized Salon & Spas",
      rate: 0.05,
      rule: "Concessional 5% rate for localized wellness/spa operations.",
    },
    "9995": {
      label: "Recreational Sports Coaching",
      rate: 0.18,
      rule: "Exemptions only exist for certified direct national tournament services.",
    },
    "9506": {
      label: "Gym Equipment Assets (HSN)",
      rate: 0.28,
      rule: "Capital purchase; club claims full ITC to offset output liabilities.",
    },
  };

  const selectedCategory = GST_MAP[sacCode] || {
    label: "Custom",
    rate: 0.18,
    rule: "Standard rate applies.",
  };

  // Tax Calculations
  const basePrice = totalInvoice / (1 + selectedCategory.rate);
  const gstAmount = totalInvoice - basePrice;

  // NPCI Limit warnings
  const npciLimitWarning = totalInvoice > 25000;

  const addLog = (msg: string) => {
    setErpSyncLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 8)]);
  };

  const handleStartAutoPay = () => {
    setMandateStatus("triggered");
    addLog(`Initiating UPI AutoPay 2.0 ${autopayFlow.toUpperCase()} Flow...`);

    setTimeout(() => {
      setMandateStatus("banking");
      addLog("Native intent launched. Requesting biometric AFA verification...");
    }, 1200);
  };

  const handleAuthorizeMandate = () => {
    setMandateStatus("active");
    addLog(`AutoPay Mandate active! Ref: UAM-${Math.floor(100000 + Math.random() * 900000)}`);
    toast.success("UPI AutoPay Mandate successfully established!");

    setTimeout(() => {
      addLog(
        `[ERP Sync] Invoice generated. Base: ${inr(Math.round(basePrice))}, GST: ${inr(Math.round(gstAmount))}`,
      );
      addLog(`[Tally API] Ledger entry pushed successfully. SAC ${sacCode}`);
    }, 1000);
  };

  return (
    <div className="space-y-4">
      {/* Section Title */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          <h2 className="font-display font-bold text-sm text-foreground">
            Unified Financial Engine
          </h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Unified checkout combines age-gating, DPDP Act notices, and NPCI-compliant UPI AutoPay 2.0
          mandates in one flow.
        </p>
      </div>

      {/* Interactive GST & SAC Calculator */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
          <span>GST / SAC Calculator & ERP Sync</span>
          <span className="text-[10px] text-primary capitalize font-medium">
            Automatic Calculations
          </span>
        </h3>

        <div className="space-y-2">
          <div>
            <label className="text-[10px] text-muted-foreground font-bold uppercase">
              Total Invoice Price (₹)
            </label>
            <input
              type="number"
              value={totalInvoice}
              onChange={(e) => setTotalInvoice(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-input text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
            />
          </div>

          <div>
            <label className="text-[10px] text-muted-foreground font-bold uppercase">
              Service Category (SAC/HSN)
            </label>
            <select
              value={sacCode}
              onChange={(e) => setSacCode(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-input text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
            >
              {Object.entries(GST_MAP).map(([code, value]) => (
                <option key={code} value={code}>
                  {code} — {value.label} ({value.rate * 100}%)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* GST Output Cards */}
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="p-3 rounded-xl bg-background border border-border">
            <span className="text-[9px] text-muted-foreground font-bold uppercase block">
              Base Price
            </span>
            <span className="text-sm font-extrabold text-foreground">
              {inr(Math.round(basePrice))}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-background border border-border">
            <span className="text-[9px] text-muted-foreground font-bold uppercase block">
              GST ({selectedCategory.rate * 100}%)
            </span>
            <span className="text-sm font-extrabold text-primary">
              {inr(Math.round(gstAmount))}
            </span>
          </div>
        </div>

        {/* Compliance info banner */}
        <div className="p-2.5 rounded-xl bg-background border border-border flex items-start gap-2">
          <FileCheck className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[10px] font-bold text-foreground uppercase">Input Tax Credit Rule</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
              {selectedCategory.rule}
            </p>
          </div>
        </div>
      </div>

      {/* UPI AutoPay 2.0 Sandbox Flows */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          UPI AutoPay 2.0 Mandate Flows
        </h3>

        {/* Integration flow selector */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-background border border-border">
          {[
            { id: "intent", label: "Intent Flow", desc: "In-App Subscription" },
            { id: "collect", label: "Collect Flow", desc: "VPA Handoff" },
            { id: "qr", label: "QR Flow", desc: "Physical Desks" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setAutopayFlow(f.id as any);
                setMandateStatus("idle");
              }}
              className={`p-2 rounded-lg text-center transition-all ${
                autopayFlow === f.id
                  ? "bg-card text-foreground border border-border shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="text-[10px] font-bold">{f.label}</div>
              <div className="text-[8px] text-muted-foreground mt-0.5">{f.desc}</div>
            </button>
          ))}
        </div>

        {/* Dynamic Sandbox Display */}
        <div className="p-4 rounded-2xl bg-background border border-border flex flex-col items-center justify-center space-y-3 text-center min-h-[160px] relative overflow-hidden">
          {mandateStatus === "idle" && (
            <>
              <Smartphone className="w-10 h-10 text-muted-foreground animate-bounce" />
              <div>
                <p className="text-xs font-bold text-foreground">
                  Interactive Payment Mandate Simulator
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Test AutoPay checkout using mock mandate limits
                </p>
              </div>
              <button
                onClick={handleStartAutoPay}
                className="w-full py-2.5 rounded-xl bg-primary-gradient text-xs font-extrabold text-primary-foreground shadow-elegant active:scale-95 transition"
              >
                Set Mandate & Pay {inr(totalInvoice)}
              </button>
            </>
          )}

          {mandateStatus === "triggered" && (
            <div className="space-y-2 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-xs font-bold text-foreground">Launching banking interface...</p>
              <p className="text-[9px] text-muted-foreground">
                Retrieving mandate token for {inr(totalInvoice)}
              </p>
            </div>
          )}

          {mandateStatus === "banking" && (
            <div className="p-3 bg-card border border-border rounded-xl space-y-3 w-full animate-fadeIn max-w-[280px]">
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-md bg-emerald-600 flex items-center justify-center text-[10px] font-black text-white">
                  BHIM
                </div>
                <span className="text-xs font-black tracking-wider text-foreground uppercase">
                  UPI Mandate Authorization
                </span>
              </div>
              <div className="text-center pt-1 border-t border-b border-border py-2">
                <span className="text-[10px] text-muted-foreground block uppercase font-bold">
                  Mandate Target
                </span>
                <span className="text-sm font-extrabold text-foreground">
                  RAKTIX CLUBMAN ENTERPRISE
                </span>
                <span className="text-xs font-bold text-primary block mt-1">
                  Amount: {inr(totalInvoice)} (Monthly)
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={handleAuthorizeMandate}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <Fingerprint className="w-4 h-4" /> Approve with Biometrics
                </button>
                <button
                  onClick={() => setMandateStatus("idle")}
                  className="w-full py-2 rounded-lg bg-muted text-xs text-muted-foreground font-bold"
                >
                  Cancel Mandate
                </button>
              </div>
            </div>
          )}

          {mandateStatus === "active" && (
            <>
              <CheckCircle className="w-12 h-12 text-emerald-600 animate-scaleIn" />
              <div>
                <p className="text-xs font-bold text-emerald-600">
                  AutoPay Mandate Setup Verified!
                </p>
                <p className="text-[9px] text-muted-foreground mt-0.5">
                  Calculated & pushed with SAC code {sacCode}
                </p>
              </div>
              <button
                onClick={() => setMandateStatus("idle")}
                className="px-4 py-1.5 rounded-lg bg-card border border-border text-[10px] font-bold text-foreground"
              >
                Reset Flow
              </button>
            </>
          )}
        </div>

        {/* NPCI limit info */}
        {npciLimitWarning ? (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 text-xs flex gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>High-Value Transaction Alert (NPCI Rule)</strong>: Dues exceed ₹25,000.
              Mandate requires a one-time AFA verification step. Dues up to ₹25,000 process
              touchless without PIN.
            </p>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs flex gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Touchless AutoPay Active (NPCI Rule)</strong>: Invoice amount is under
              ₹25,000. Dues will debit seamlessly. 24-hour pre-debit WhatsApp notices will execute
              automatically.
            </p>
          </div>
        )}

        {/* Mandate tuning controls */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-background border border-border">
            <span className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">
              Pre-Debit Notice SLA
            </span>
            <span className="font-semibold text-foreground">24-hour automated WhatsApp alert</span>
          </div>
          <div className="p-2.5 rounded-xl bg-background border border-border">
            <span className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">
              Max Variable Ceiling
            </span>
            <input
              type="number"
              value={mandateCeiling}
              onChange={(e) => setMandateCeiling(Math.max(0, Number(e.target.value)))}
              className="w-full bg-card border border-border rounded px-1.5 py-0.5 text-xs text-foreground focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Real-time Tally/Zoho/SAP API Sync Logs */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Live Tally / SAP Sync Console
          </h3>
          <span className="text-[8px] bg-background text-muted-foreground px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
            REST API Websocket
          </span>
        </div>
        <div className="bg-background border border-border rounded-xl p-3 font-mono text-[9px] text-muted-foreground space-y-1 overflow-y-auto max-h-[140px] leading-tight">
          {erpSyncLogs.map((log, idx) => (
            <div
              key={idx}
              className={
                log.includes("error")
                  ? "text-rose-600"
                  : log.includes("Sync")
                    ? "text-primary font-bold"
                    : ""
              }
            >
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 2. DPDP ACT 2026 COMPLIANCE WORKSPACE (PERSONAL DATA RULES)
// -------------------------------------------------------------
function DpdpWorkspace() {
  const [hasOptedIn, setHasOptedIn] = useState({
    basic: true,
    marketing: false,
    guest: false,
    biometric: true,
    under18: false,
  });
  const [consentLogs, setConsentLogs] = useState<
    Array<{ time: string; user: string; event: string; status: string }>
  >(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("raktix-consent-logs");
      if (raw) return JSON.parse(raw);
    }
    return [
      {
        time: "2026-05-28 10:14:22",
        user: "m-12234",
        event: "Standard Consent Notice served (Rule 3)",
        status: "Granted",
      },
      {
        time: "2026-05-28 10:14:25",
        user: "m-12234",
        event: "Biometric validation enclave key generated",
        status: "Signed",
      },
    ];
  });
  const [isBiometricEnclaveActive, setIsBiometricEnclaveActive] = useState(true);
  const [showBreachAlert, setShowBreachAlert] = useState(false);
  const [complaintTicket, setComplaintTicket] = useState({ name: "", issue: "" });
  const [complaintLog, setComplaintLog] = useState<
    Array<{ id: string; name: string; issue: string; date: string; status: string }>
  >(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("raktix-grievances");
      if (raw) return JSON.parse(raw);
    }
    return [
      {
        id: "TKT-302",
        name: "Anand Sen",
        issue: "Request to view access audit log",
        date: "2026-05-27",
        status: "Processing",
      },
      {
        id: "TKT-301",
        name: "Rina Shah",
        issue: "DPDP Erasure Request (Inactive member)",
        date: "2026-05-25",
        status: "Resolved (Deleted)",
      },
    ];
  });

  const addConsentLog = (event: string, status: string) => {
    setConsentLogs((prev) => {
      const updated = [
        {
          time: new Date().toISOString().replace("T", " ").substring(0, 19),
          user: "m-OWNER",
          event,
          status,
        },
        ...prev,
      ];
      localStorage.setItem("raktix-consent-logs", JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleOpt = (field: keyof typeof hasOptedIn) => {
    const updated = !hasOptedIn[field];
    setHasOptedIn((prev) => ({ ...prev, [field]: updated }));

    addConsentLog(
      `Unbundled granular opt-in change: [${field}] toggle`,
      updated ? "Granted (Consent)" : "Withdrawn (Opt-out)",
    );
  };

  const handleDownloadCSV = () => {
    toast.success("Profile Data CSV generated successfully!");
    addLogDPDP("Export command initiated: Data Principal Right to Access summary.");
  };

  const handleTriggerBreachSimulator = () => {
    setShowBreachAlert(true);
    toast.warning("Simulating data anomaly! Personal Data Breach Protocol activated.");
    addLogDPDP("Breach detected! Initiating DPDP Act Section 12 response: Reporting to board...");
  };

  const addLogDPDP = (msg: string) => {
    addConsentLog(msg, "System Action");
  };

  const handleAddTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTicket.name || !complaintTicket.issue) return;

    const newTkt = {
      id: `TKT-${Math.floor(303 + Math.random() * 100)}`,
      name: complaintTicket.name,
      issue: complaintTicket.issue,
      date: new Date().toISOString().slice(0, 10),
      status: "Open (7-day SLA active)",
    };

    setComplaintLog((prev) => {
      const updated = [newTkt, ...prev];
      localStorage.setItem("raktix-grievances", JSON.stringify(updated));
      return updated;
    });
    setComplaintTicket({ name: "", issue: "" });
    toast.success("Grievance registered. Designated DPO notified.");
  };

  return (
    <div className="space-y-4">
      {/* Section Title */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <h2 className="font-display font-bold text-sm text-foreground">
            DPDP Act 2026 Compliance
          </h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The first full year of active enforcement for the Digital Personal Data Protection (DPDP)
          Act in India. Protect sensitive member files locally on Android enclaves.
        </p>
      </div>

      {/* Rule 3 stand-alone consent notice simulator */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
          <span>Granular Opt-Ins (Rule 3 Notice)</span>
          <span className="text-[9px] text-primary uppercase font-bold">
            DPDP Rule 3 Standalone
          </span>
        </h3>

        <div className="p-3 rounded-xl bg-background border border-border space-y-3">
          <p className="text-[10px] text-muted-foreground leading-normal">
            <strong>Privacy Notice:</strong> We collect KYC Aadhaar, fingerprint signatures, and
            club room ledger logs solely for physical facility entry and mandatory GST calculations.
            You may withdraw consent at any time.
          </p>

          <div className="space-y-2 pt-2 border-t border-border">
            {[
              {
                id: "basic",
                label: "Mandatory Facility Access Check-In (Aadhaar & QR)",
                mandatory: true,
              },
              {
                id: "biometric",
                label: "Biometric Fingerprint Validation (Keystore Enclave)",
                mandatory: false,
              },
              {
                id: "guest",
                label: "Share Guest Ledgers with Meta/WhatsApp API Hub",
                mandatory: false,
              },
              {
                id: "marketing",
                label: "Receive Promotional Upgrades & Event Offers",
                mandatory: false,
              },
              {
                id: "under18",
                label: "Data Principal is under 18 years of age (Age Gate)",
                mandatory: false,
              },
            ].map((check) => (
              <label
                key={check.id}
                className="flex items-start gap-2.5 text-[10px] text-foreground cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={hasOptedIn[check.id as keyof typeof hasOptedIn]}
                  onChange={() => !check.mandatory && handleToggleOpt(check.id as any)}
                  disabled={check.mandatory}
                  className="mt-0.5 accent-primary rounded cursor-pointer animate-scaleIn"
                />
                <span className="leading-tight">
                  {check.label}{" "}
                  {check.mandatory && <span className="text-rose-600 font-bold">(Mandatory)</span>}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Age Gate warning */}
        {hasOptedIn.under18 && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 text-xs flex gap-2 animate-fadeIn">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <div>
              <strong className="block uppercase tracking-wider text-[10px] mb-0.5">
                Parental Consent Mandatory
              </strong>
              Parental or guardian verification forms must be completed. Targeted behavioral ads,
              user profiling, and third-party scripts have been automatically disabled for this
              profile.
            </div>
          </div>
        )}
      </div>

      {/* Local storage & biometric Keystore status */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Biometric & Room Storage Security
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="p-3 rounded-xl bg-background border border-border flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase">
              <Database className="w-3.5 h-3.5 text-primary" />
              <span>Encrypted DB (SQLCipher)</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-emerald-600 text-xs font-bold">
              <Check className="w-4 h-4" /> 256-bit AES Active
            </div>
          </div>

          <div className="p-3 rounded-xl bg-background border border-border flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase">
              <Fingerprint className="w-3.5 h-3.5 text-primary" />
              <span>BiometricPrompt API</span>
            </div>
            <button
              onClick={() => {
                setIsBiometricEnclaveActive(!isBiometricEnclaveActive);
                toast(
                  isBiometricEnclaveActive
                    ? "Secure enclave local verification disabled"
                    : "Secure enclave local verification active",
                );
              }}
              className={`mt-2 px-2.5 py-1 rounded text-xs font-bold self-start transition-all ${
                isBiometricEnclaveActive
                  ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-600 border border-rose-500/20"
              }`}
            >
              {isBiometricEnclaveActive ? "LOCAL ENCLAVE ONLY" : "CLOUD VERIFICATION"}
            </button>
          </div>
        </div>
      </div>

      {/* Data Principal Rights Portal */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Data Principal Self-Service Rights
        </h3>
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Members are data principals and can request, inspect, or delete records.
        </p>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={handleDownloadCSV}
            className="p-2.5 rounded-xl bg-background border border-border text-center hover:border-primary active:scale-95 transition"
          >
            <Smartphone className="w-4 h-4 mx-auto text-muted-foreground" />
            <span className="text-[9px] font-bold text-foreground block mt-1">Right to Access</span>
          </button>

          <button
            onClick={() => {
              toast.info("Grievance nomination requested. Fill DPO Nominee form.");
            }}
            className="p-2.5 rounded-xl bg-background border border-border text-center hover:border-primary active:scale-95 transition"
          >
            <Users className="w-4 h-4 mx-auto text-muted-foreground" />
            <span className="text-[9px] font-bold text-foreground block mt-1">Set Nominee</span>
          </button>

          <button
            onClick={() => {
              toast.error("Profile scheduled for erasure.");
              addLogDPDP("Erasure Command: Data principal Profile flagged for deletion.");
            }}
            className="p-2.5 rounded-xl bg-background border border-border text-center hover:border-rose-400 active:scale-95 transition"
          >
            <Trash2 className="w-4 h-4 mx-auto text-rose-600" />
            <span className="text-[9px] font-bold text-rose-600 block mt-1">Right to Erasure</span>
          </button>
        </div>
      </div>

      {/* Verifiable, Consent Logs */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Verifiable Consent Audit Logs
        </h3>
        <div className="bg-background border border-border rounded-xl p-3 font-mono text-[9px] text-muted-foreground space-y-2 overflow-y-auto max-h-[140px] leading-relaxed">
          {consentLogs.map((log, idx) => (
            <div key={idx} className="border-b border-border pb-1.5 last:border-0 last:pb-0">
              <div className="flex justify-between font-bold text-foreground mb-0.5">
                <span>{log.time}</span>
                <span
                  className={
                    log.status === "Withdrawn (Opt-out)"
                      ? "text-rose-600 font-extrabold"
                      : "text-emerald-600 font-extrabold"
                  }
                >
                  {log.status}
                </span>
              </div>
              <p className="text-muted-foreground">{log.event}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data Breach Protocol & Grievance Ticketing */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Breach Protocol & Grievance Desk
          </h3>
          <button
            onClick={handleTriggerBreachSimulator}
            className="px-2 py-1 bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded text-[9px] font-bold active:scale-95 transition"
          >
            SIMULATE BREACH
          </button>
        </div>

        {showBreachAlert && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 text-[10px] space-y-2 animate-fadeIn">
            <div className="flex items-center gap-1.5 font-bold uppercase text-[9px] tracking-wider text-rose-700">
              <AlertTriangle className="w-4 h-4 text-rose-700" /> Incident Response Protocol Active
            </div>
            <p>
              Simulated breach detected. Standard DPDP Section 12 SLA timer is running. You must
              report details of all affected data principals to the Data Protection Board of India
              inside 72 Hours.
            </p>
            <div className="flex items-center gap-1 font-mono font-bold text-xs text-foreground">
              <Clock className="w-4 h-4 text-rose-700" /> 72 Hours remaining (72-hr limit)
            </div>
          </div>
        )}

        {/* Grievance officer form */}
        <form
          onSubmit={handleAddTicket}
          className="p-3 rounded-xl bg-background border border-border space-y-2"
        >
          <span className="text-[10px] text-muted-foreground font-bold uppercase block">
            Designated DPO Grievance Desk
          </span>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Member Name"
              value={complaintTicket.name}
              onChange={(e) => setComplaintTicket({ ...complaintTicket, name: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs text-foreground focus:outline-none"
            />
            <input
              type="text"
              placeholder="Grievance / Issue"
              value={complaintTicket.issue}
              onChange={(e) => setComplaintTicket({ ...complaintTicket, issue: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs text-foreground focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-muted hover:bg-background text-[10px] font-bold text-foreground border border-input"
          >
            Register Complaint (7-Day Resolution SLA)
          </button>
        </form>

        {/* Complaint log list */}
        <div className="space-y-1.5 mt-2">
          {complaintLog.map((ticket) => (
            <div
              key={ticket.id}
              className="p-2.5 rounded-xl bg-background border border-border flex items-center justify-between text-[10px]"
            >
              <div>
                <span className="font-bold text-foreground block">
                  {ticket.name} ({ticket.id})
                </span>
                <span className="text-muted-foreground">
                  {ticket.issue} · {ticket.date}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full font-bold text-[8px] uppercase tracking-wider ${
                  ticket.status.includes("Resolved")
                    ? "bg-emerald-500/10 text-emerald-700"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {ticket.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. CONVERSATIONAL HUB WORKSPACE (META WHATSAPP cloud API & FLOWS)
// -------------------------------------------------------------
function WhatsappWorkspace() {
  const [selectedTemplate, setSelectedTemplate] = useState<"utility" | "auth" | "marketing">(
    "utility",
  );
  const [deliveryLagToggle, setDeliveryLagToggle] = useState(false);
  const [isSmsTriggered, setIsSmsTriggered] = useState(false);
  const [activeFlowScreen, setActiveFlowScreen] = useState<
    "welcome" | "guest" | "court" | "success"
  >("welcome");
  const [flowInputs, setFlowInputs] = useState({
    guestName: "",
    guestAadhaar: "",
    courtTime: "17:00 - 18:00",
  });

  const templates = {
    utility: {
      name: "member_dues_reminder",
      category: "Utility Template",
      cost: "₹0.30 per conversation",
      body: "Hello {{1}}, your monthly dues of {{2}} are pending. Pay instantly via UPI: {{3}}",
      placeholders: ["Rajesh Kumar", "₹2,500", "upi://pay?pa=raktix@ybl..."],
    },
    auth: {
      name: "otp_verification_secure",
      category: "Authentication Template",
      cost: "₹0.12 per conversation",
      body: "Security Alert: {{1}} is your one-time code to authorize the UPI mandate. Valid for 5m. DO NOT share.",
      placeholders: ["493202"],
    },
    marketing: {
      name: "summer_tennis_camp",
      category: "Marketing Template",
      cost: "₹0.78 per conversation",
      body: "Exciting news {{1}}! 🎾 Raktix ClubMan is launching a Summer Pro Camp. Book a slot within WhatsApp: {{2}}",
      placeholders: ["Priya Sharma", "Click here"],
    },
  };

  const handleTestWhatsAppSend = () => {
    toast.success("WhatsApp mandate triggered via Business Cloud API!");
    setIsSmsTriggered(false);

    if (deliveryLagToggle) {
      toast.info("WhatsApp delivery timeout triggered! Routing fallback SMS gateway...");
      setTimeout(() => {
        setIsSmsTriggered(true);
        toast.success("Fallback SMS successfully routed & delivered!");
      }, 1500);
    }
  };

  const handleRegisterGuestFlow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flowInputs.guestName || !flowInputs.guestAadhaar) {
      toast.error("Please enter guest details & Aadhaar");
      return;
    }
    setActiveFlowScreen("success");
    toast.success("WhatsApp Flow transaction complete!");
  };

  return (
    <div className="space-y-4">
      {/* Section Title */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          <h2 className="font-display font-bold text-sm text-foreground">
            Meta WhatsApp Cloud Automation
          </h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Clubs in India bypass email with direct 3-category Meta templates. Deploy interactive
          forms (WhatsApp Flows) to boost client checkouts.
        </p>
      </div>

      {/* Meta Message Template Configurator */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Meta-Compliant Templates
        </h3>

        {/* Category chooser */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-background border border-border">
          {(["utility", "auth", "marketing"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTemplate(t)}
              className={`py-1.5 rounded-lg text-center font-bold text-[10px] capitalize transition-all ${
                selectedTemplate === t
                  ? "bg-card text-foreground border border-border shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Template card details */}
        <div className="p-3 bg-background border border-border rounded-xl space-y-2.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-bold font-mono text-foreground">
              {templates[selectedTemplate].name}
            </span>
            <span className="text-primary font-bold uppercase text-[9px]">
              {templates[selectedTemplate].category}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-card border border-border text-[10px] text-muted-foreground font-medium leading-relaxed italic">
            "{templates[selectedTemplate].body}"
          </div>

          <div className="flex items-center justify-between text-[9px] text-muted-foreground border-t border-border pt-2">
            <span>
              Meta Rating: <span className="text-emerald-600 font-extrabold">HIGH QUALITY</span>
            </span>
            <span className="font-semibold text-foreground">
              {templates[selectedTemplate].cost}
            </span>
          </div>
        </div>

        {/* Fallback settings */}
        <div className="p-3 rounded-xl bg-background border border-border space-y-2">
          <span className="text-[10px] text-muted-foreground font-bold uppercase block">
            SMS Fallback Pipeline
          </span>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">
              Programmatic 30-sec failure reroute
            </span>
            <button
              onClick={() => setDeliveryLagToggle(!deliveryLagToggle)}
              className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${
                deliveryLagToggle
                  ? "bg-amber-500/10 text-amber-700 border border-amber-500/20"
                  : "bg-card text-muted-foreground border border-border"
              }`}
            >
              {deliveryLagToggle ? "WHATSAPP OFFLINE" : "WHATSAPP DEVIATION"}
            </button>
          </div>
        </div>

        <button
          onClick={handleTestWhatsAppSend}
          className="w-full py-2.5 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant flex items-center justify-center gap-1.5 active:scale-95 transition"
        >
          <Send className="w-3.5 h-3.5" /> Dispatch Test Meta Notification
        </button>

        {isSmsTriggered && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 text-xs flex items-center gap-2 animate-fadeIn">
            <Bell className="w-4 h-4 shrink-0 text-amber-900" />
            <span>Fallback SMS delivered: "Security Alert OTP is 493202..."</span>
          </div>
        )}
      </div>

      {/* WhatsApp Flows phone simulator */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          WhatsApp Flows Simulator
        </h3>
        <p className="text-[10px] text-muted-foreground leading-normal">
          Interactive client forms within chat window - users do not leave the app.
        </p>

        {/* Mock phone casing */}
        <div className="mx-auto max-w-[280px] rounded-3xl bg-background border-[5px] border-border overflow-hidden shadow-2xl relative min-h-[360px] flex flex-col font-sans">
          {/* Status bar */}
          <div className="h-6 bg-card px-3 flex items-center justify-between text-[8px] text-muted-foreground font-bold border-b border-border">
            <span>WhatsApp Flow</span>
            <span>12:20 PM</span>
          </div>

          {/* Chat box body */}
          <div className="flex-1 p-3 bg-card/60 space-y-3 text-[10px]">
            {/* Header bubble */}
            <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-background border border-border self-start max-w-[85%]">
              <img
                src="/raktix-logo.png"
                alt="Raktix Logo"
                className="w-6 h-6 object-contain rounded-full bg-primary-gradient"
              />
              <div>
                <span className="font-bold text-foreground block">Raktix ClubMan Bot</span>
                <span className="text-[8px] text-emerald-600">Verified Business</span>
              </div>
            </div>

            {/* Simulated flow steps */}
            {activeFlowScreen === "welcome" && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2.5 animate-fadeIn">
                <p className="text-foreground font-bold text-[10px]">Bookings & Guest Desk</p>
                <p className="text-muted-foreground text-[9px]">
                  Welcome to the digital guest kiosk. Choose a task within chat:
                </p>
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveFlowScreen("guest")}
                    className="w-full py-1.5 rounded-lg bg-emerald-600 text-emerald-50 hover:bg-emerald-700 font-bold text-[9px]"
                  >
                    Quick Guest Registration Form
                  </button>
                  <button
                    onClick={() => setActiveFlowScreen("court")}
                    className="w-full py-1.5 rounded-lg bg-background text-foreground font-bold text-[9px] border border-border"
                  >
                    Reserve Badminton Court
                  </button>
                </div>
              </div>
            )}

            {activeFlowScreen === "guest" && (
              <form
                onSubmit={handleRegisterGuestFlow}
                className="p-3 bg-background border border-border rounded-xl space-y-2 animate-fadeIn"
              >
                <span className="text-[9px] text-muted-foreground font-extrabold uppercase block">
                  Guest KYC Registration
                </span>
                <div className="space-y-1.5">
                  <input
                    type="text"
                    placeholder="Guest Full Name"
                    value={flowInputs.guestName}
                    onChange={(e) => setFlowInputs({ ...flowInputs, guestName: e.target.value })}
                    className="w-full px-2 py-1 rounded bg-card border border-border text-[9px] text-foreground focus:outline-none"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Aadhaar ID (KYC Match)"
                    value={flowInputs.guestAadhaar}
                    onChange={(e) => setFlowInputs({ ...flowInputs, guestAadhaar: e.target.value })}
                    className="w-full px-2 py-1 rounded bg-card border border-border text-[9px] text-foreground focus:outline-none"
                    required
                  />
                </div>
                <div className="flex gap-1 pt-1.5">
                  <button
                    type="submit"
                    className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded"
                  >
                    Verify & Register
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFlowScreen("welcome")}
                    className="px-2 py-1 bg-card text-muted-foreground rounded"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}

            {activeFlowScreen === "court" && (
              <div className="p-3 bg-background border border-border rounded-xl space-y-2 animate-fadeIn">
                <span className="text-[9px] text-muted-foreground font-extrabold uppercase block">
                  Badminton Court Reservation
                </span>
                <div className="space-y-1">
                  <label className="text-[8px] text-muted-foreground uppercase font-bold">
                    Select Time Slot
                  </label>
                  <select
                    value={flowInputs.courtTime}
                    onChange={(e) => setFlowInputs({ ...flowInputs, courtTime: e.target.value })}
                    className="w-full px-2 py-1 rounded bg-card border border-border text-[9px] text-foreground"
                  >
                    <option value="17:00 - 18:00">05:00 PM - 06:00 PM</option>
                    <option value="18:00 - 19:00">06:00 PM - 07:00 PM</option>
                    <option value="19:00 - 20:00">07:00 PM - 08:00 PM</option>
                  </select>
                </div>
                <div className="flex gap-1 pt-1.5">
                  <button
                    onClick={() => setActiveFlowScreen("success")}
                    className="flex-1 py-1 bg-success hover:bg-success/90 text-success-foreground font-bold rounded"
                  >
                    Confirm Court Slots
                  </button>
                  <button
                    onClick={() => setActiveFlowScreen("welcome")}
                    className="px-2 py-1 bg-card text-muted-foreground rounded"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}

            {activeFlowScreen === "success" && (
              <div className="p-3 bg-background border border-border rounded-xl flex flex-col items-center justify-center text-center space-y-2.5 animate-fadeIn min-h-[160px]">
                <CheckCircle className="w-9 h-9 text-success" />
                <div>
                  <span className="font-extrabold text-foreground block text-[10px]">
                    Flow Submitted
                  </span>
                  <span className="text-[8px] text-muted-foreground mt-0.5">
                    Secure ticket token: {Math.floor(100000 + Math.random() * 900000)}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setActiveFlowScreen("welcome");
                    setFlowInputs({ guestName: "", guestAadhaar: "", courtTime: "17:00 - 18:00" });
                  }}
                  className="px-3 py-1 bg-card border border-border rounded font-bold text-[8px] text-foreground"
                >
                  Reload Form
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 4. IoT SECURITY & LOCAL-FIRST ACCESS CONTROL WORKSPACE
// -------------------------------------------------------------
function IotWorkspace() {
  const [offlineMode, setOfflineMode] = useState(false);
  const [dbQueueCount, setDbQueueCount] = useState(0);
  const [qrToken, setQrToken] = useState<string>("ROT-X-49202");
  const [qrTimer, setQrTimer] = useState(15);
  const [gateCheckInFlow, setGateCheckInFlow] = useState<
    "idle" | "scan" | "ble" | "match" | "authorized" | "denied"
  >("idle");
  const [selectedGateReader, setSelectedGateReader] = useState<"spintly" | "versionx" | "vyrox">(
    "spintly",
  );
  const [dependentDpmApproval, setDependentDpmApproval] = useState<
    Array<{
      id: string;
      dependentName: string;
      primaryName: string;
      relationship: string;
      status: string;
    }>
  >([
    {
      id: "DPM-92",
      dependentName: "Samir Kumar",
      primaryName: "Rajesh Kumar",
      relationship: "Son",
      status: "Awaiting Verification",
    },
    {
      id: "DPM-91",
      dependentName: "Kiran Shah",
      primaryName: "Amit Shah",
      relationship: "Spouse",
      status: "Verified & Active",
    },
  ]);

  // Dynamic QR code rotater
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (qrTimer > 0) {
      interval = setInterval(() => setQrTimer((prev) => prev - 1), 1000);
    } else {
      setQrTimer(15);
      setQrToken(`ROT-X-${Math.floor(10000 + Math.random() * 90000)}`);
      toast.info("Dynamic QR code rotated!");
    }
    return () => clearInterval(interval);
  }, [qrTimer]);

  const handleSimulateLocalOfflineAction = () => {
    setOfflineMode(!offlineMode);
    if (!offlineMode) {
      toast.warning(
        "Club App offline-first mode active. Real-time checks routing to SQLCipher cache.",
      );
    } else {
      toast.success("Online-sync restored. WorkManager running SQLite queue integration...");
      if (dbQueueCount > 0) {
        setTimeout(() => {
          setDbQueueCount(0);
          toast.success("Local changes fully synchronized with cloud database!");
        }, 1200);
      }
    }
  };

  const handleRegisterLocalAction = () => {
    if (offlineMode) {
      setDbQueueCount((prev) => prev + 1);
      toast.info("Offline write registered in RxDB queue!");
    } else {
      toast.success("Change written directly to database!");
    }
  };

  const handleGateHandshake = () => {
    setGateCheckInFlow("scan");
    toast.info(`Scanning dynamic token at ${selectedGateReader.toUpperCase()} Reader...`);

    setTimeout(() => {
      setGateCheckInFlow("ble");
      toast.info("BLE pairing complete. Verifying Aadhaar KYC match & DPM signature...");
    }, 1200);

    setTimeout(() => {
      setGateCheckInFlow("match");
    }, 2400);
  };

  const handleApproveAccess = () => {
    setGateCheckInFlow("authorized");
    toast.success("Gate check-in approved! Turnstile boom barrier unlocked.");
  };

  const handleRejectAccess = () => {
    setGateCheckInFlow("denied");
    toast.error("Access Denied! Alert sent to reception console.");
  };

  const handleApproveDependent = (id: string) => {
    setDependentDpmApproval((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "Verified & Active" } : d)),
    );
    toast.success("Dependent DPM quota signed and cryptographically verified!");
  };

  return (
    <div className="space-y-4">
      {/* Section Title */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-primary" />
          <h2 className="font-display font-bold text-sm text-foreground">
            Local-First IoT Access Control
          </h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Solve the "basement problem" (low signal zones) with a high-performance offline
          local-first SQLite DB.
        </p>
      </div>

      {/* Local first DB status and basement problem */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
          <span>SQLite Room / RxDB Cache</span>
          <span className="text-[9px] text-primary uppercase font-bold">Offline-First Engine</span>
        </h3>

        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <button
            onClick={handleSimulateLocalOfflineAction}
            className={`p-3 rounded-xl border transition-all ${
              offlineMode
                ? "bg-amber-600/10 text-amber-600 border-amber-500/30"
                : "bg-background border-border text-foreground"
            }`}
          >
            {offlineMode ? (
              <div className="flex flex-col items-center gap-1.5">
                <WifiOff className="w-5 h-5 animate-pulse" />
                <span className="font-bold">Offline Mode Active</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <Wifi className="w-5 h-5 text-success" />
                <span className="font-bold">Connected (Sync Active)</span>
              </div>
            )}
          </button>

          <div className="p-3 rounded-xl bg-background border border-border flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">
              SQLite Queue
            </span>
            <span className="text-lg font-black text-foreground">
              {dbQueueCount} changes pending
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleRegisterLocalAction}
            className="flex-1 py-2 rounded-xl bg-muted hover:bg-background border border-input text-xs font-bold text-foreground transition-all"
          >
            Create Mock Offline Edit
          </button>
        </div>
      </div>

      {/* Dynamic 15s rotating QR code */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Preventing Screenshot Fraud
        </h3>
        <p className="text-[10px] text-muted-foreground leading-normal">
          Dynamic encrypted QR code rotates every 15 seconds to prevent static card sharing at
          gates.
        </p>

        <div className="p-4 bg-background border border-border rounded-2xl flex flex-col items-center justify-center space-y-3 text-center">
          <div className="relative p-3 bg-white rounded-2xl animate-pulse">
            {/* Draw simulated vector QR code using SVG */}
            <svg width="140" height="140" viewBox="0 0 100 100" className="text-black">
              <rect width="100" height="100" fill="white" />
              <rect x="5" y="5" width="25" height="25" fill="black" />
              <rect x="8" y="8" width="19" height="19" fill="white" />
              <rect x="11" y="11" width="13" height="13" fill="black" />
              <rect x="70" y="5" width="25" height="25" fill="black" />
              <rect x="73" y="8" width="19" height="19" fill="white" />
              <rect x="76" y="11" width="13" height="13" fill="black" />
              <rect x="5" y="70" width="25" height="25" fill="black" />
              <rect x="8" y="73" width="19" height="19" fill="white" />
              <rect x="11" y="76" width="13" height="13" fill="black" />
              {/* Fake random QR pixel grid */}
              <rect x="35" y="10" width="8" height="8" fill="black" />
              <rect x="50" y="15" width="12" height="6" fill="black" />
              <rect x="40" y="30" width="14" height="8" fill="black" />
              <rect x="15" y="45" width="8" height="16" fill="black" />
              <rect x="35" y="50" width="18" height="18" fill="black" />
              <rect x="65" y="40" width="10" height="12" fill="black" />
              <rect x="80" y="45" width="12" height="12" fill="black" />
              <rect x="65" y="70" width="14" height="6" fill="black" />
              <rect x="80" y="75" width="8" height="15" fill="black" />
            </svg>
          </div>

          <div className="space-y-1">
            <span className="font-mono text-xs text-foreground block font-bold">{qrToken}</span>
            <div className="flex items-center gap-1 justify-center text-[10px] text-muted-foreground font-bold">
              <Clock className="w-3.5 h-3.5 text-primary" /> Token rotates in {qrTimer}s
            </div>
          </div>
        </div>
      </div>

      {/* BLE Gate Readers & DPM Match Desk */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          IoT BLE Check-In Terminal
        </h3>

        {/* Gate chooser */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-background border border-border">
          {[
            { id: "spintly", label: "Spintly BLE" },
            { id: "versionx", label: "VersionX" },
            { id: "vyrox", label: "VYROX Face" },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedGateReader(r.id as any)}
              className={`py-1 rounded text-[9px] font-bold transition-all ${
                selectedGateReader === r.id
                  ? "bg-card text-foreground border border-border shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Check-in visual terminal */}
        <div className="p-4 rounded-xl bg-background border border-border flex flex-col items-center justify-center text-center space-y-3 min-h-[160px] animate-fadeIn">
          {gateCheckInFlow === "idle" && (
            <>
              <Smartphone className="w-9 h-9 text-muted-foreground animate-bounce" />
              <div>
                <span className="font-bold text-foreground block text-[10px]">
                  Approach Turnstile Entrance
                </span>
                <span className="text-[8px] text-muted-foreground block mt-0.5">
                  BLE handshake pairing range: 2m
                </span>
              </div>
              <button
                onClick={handleGateHandshake}
                className="px-4 py-2 rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-elegant active:scale-95 transition"
              >
                Scan Token / Approach Gate
              </button>
            </>
          )}

          {gateCheckInFlow === "scan" && (
            <div className="space-y-2">
              <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
              <span className="text-[10px] text-foreground font-bold block">
                Reading Rotating Token...
              </span>
            </div>
          )}

          {gateCheckInFlow === "ble" && (
            <div className="space-y-2">
              <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
              <span className="text-[10px] text-foreground font-bold block">
                BLE Handshake in progress...
              </span>
              <span className="text-[8px] text-muted-foreground block">
                Negotiating keys via secure Keystore enclave
              </span>
            </div>
          )}

          {gateCheckInFlow === "match" && (
            <div className="p-3 bg-card border border-border rounded-xl space-y-3 w-full animate-fadeIn max-w-[280px] text-left">
              <span className="text-[9px] text-muted-foreground font-bold uppercase block text-center border-b border-border pb-1.5">
                KYC Match Verification
              </span>
              <div className="flex gap-3">
                <div className="w-14 h-14 rounded-xl bg-primary-gradient flex items-center justify-center text-xl shrink-0 font-extrabold text-white shadow-md">
                  RK
                </div>
                <div className="text-[10px] leading-tight space-y-1">
                  <span className="font-extrabold text-foreground block">Rajesh Kumar (m1)</span>
                  <span className="text-muted-foreground block">Regular Dues: Paid</span>
                  <span className="text-muted-foreground block">Dependent: Samir Kumar</span>
                  <span className="px-1.5 py-0.5 rounded bg-green-500/10 text-success font-bold text-[8px] inline-block uppercase mt-0.5">
                    AADHAAR SECURE
                  </span>
                </div>
              </div>
              <div className="flex gap-1.5 border-t border-border pt-2.5">
                <button
                  onClick={handleApproveAccess}
                  className="flex-1 py-1.5 bg-success hover:bg-success/90 text-success-foreground font-bold text-[10px] rounded-lg"
                >
                  Approve Entry
                </button>
                <button
                  onClick={handleRejectAccess}
                  className="flex-1 py-1.5 bg-muted hover:bg-background text-foreground border border-input font-bold text-[9px] rounded-lg"
                >
                  Flag Fraud
                </button>
              </div>
            </div>
          )}

          {gateCheckInFlow === "authorized" && (
            <>
              <CheckCircle className="w-10 h-10 text-success animate-scaleIn" />
              <div>
                <span className="font-extrabold text-success block text-[10px]">
                  Access Authorized
                </span>
                <span className="text-[8px] text-muted-foreground block mt-0.5">
                  Boom barrier gate unlocked. Spintly BLE command success.
                </span>
              </div>
              <button
                onClick={() => setGateCheckInFlow("idle")}
                className="px-3 py-1 bg-card border border-border rounded text-[9px] text-foreground font-bold"
              >
                Reset Gate Kiosk
              </button>
            </>
          )}

          {gateCheckInFlow === "denied" && (
            <>
              <AlertTriangle className="w-10 h-10 text-destructive animate-scaleIn" />
              <div>
                <span className="font-extrabold text-destructive block text-[10px]">
                  Entry Rejected
                </span>
                <span className="text-[8px] text-muted-foreground block mt-0.5">
                  Security alerts dispatched. KYCs mismatched.
                </span>
              </div>
              <button
                onClick={() => setGateCheckInFlow("idle")}
                className="px-3 py-1 bg-card border border-border rounded text-[9px] text-foreground font-bold"
              >
                Reset Gate Kiosk
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dependent (DPM) quotas security check */}
      <div className="p-4 rounded-2xl bg-card border border-border space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Dependent Quotas Security (DPM)
        </h3>
        <p className="text-[10px] text-muted-foreground leading-normal">
          DPM accounts require primary owner's cryptographic biometrics confirmation to completely
          stop entry pass fraud.
        </p>

        <div className="space-y-2">
          {dependentDpmApproval.map((dpm) => (
            <div
              key={dpm.id}
              className="p-3 rounded-xl bg-background border border-border flex items-center justify-between text-[10px] gap-3"
            >
              <div>
                <span className="font-bold text-foreground block">{dpm.dependentName}</span>
                <span className="text-muted-foreground">
                  Primary: {dpm.primaryName} ({dpm.relationship})
                </span>
              </div>
              <div>
                {dpm.status === "Awaiting Verification" ? (
                  <button
                    onClick={() => handleApproveDependent(dpm.id)}
                    className="px-2.5 py-1.5 bg-primary text-[10px] font-bold text-primary-foreground rounded-lg active:scale-95 transition"
                  >
                    Confirm Sign-off
                  </button>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-success/20 text-success font-bold text-[10px] uppercase tracking-wider">
                    {dpm.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
