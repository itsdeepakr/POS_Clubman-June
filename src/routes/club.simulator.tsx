import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useClub } from "@/lib/club-store";
import { useRaktix, orderTotals } from "@/lib/raktix-store";
import { inr } from "@/lib/club-data";
import { dpdpHash, dpdpEncrypt } from "@/lib/dpdp-crypto";
import { appendAuditLog, verifyAuditChain, type AuditLogEntry } from "@/lib/audit-logger";
import {
  Cpu,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  QrCode,
  CheckCircle2,
  Users,
  MessageSquare,
  AlertTriangle,
  Database,
  ChefHat,
  Smartphone,
  Lock,
  RotateCcw,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import { RaktixProvider } from "@/lib/raktix-store";

export const Route = createFileRoute("/club/simulator")({
  component: SandboxSimulatorWrapper,
});

function SandboxSimulatorWrapper() {
  return (
    <RaktixProvider>
      <SandboxSimulator />
    </RaktixProvider>
  );
}

const STEPS = [
  { id: 1, title: "System Boot", desc: "Seed Greenfield Sports Club and Restaurant menu." },
  { id: 2, title: "DPDP Onboarding", desc: "Register member Devendra and encrypt PII Aadhaar." },
  { id: 3, title: "Dependents Add", desc: "Link Rita & Aarav, generating RFID passkeys." },
  { id: 4, title: "Turnstile Entrance", desc: "Gate check-in biometrics, logging to blockchain." },
  { id: 5, title: "Tennis Booking", desc: "Book Tennis Court 1, charging booking fee to dues." },
  { id: 6, title: "Guest Pass Desk", desc: "Issue entrance pass for guest Rakesh (18% HSN GST)." },
  { id: 7, title: "Table QR Order", desc: "Table T4 scan, add items, place pending self-order." },
  { id: 8, title: "Captain Override", desc: "Enter override PIN 1234, pushing KOT to kitchen." },
  { id: 9, title: "Kitchen KDS Cooks", desc: "KDS chef receives ticket, cooks, marks served." },
  {
    id: 10,
    title: "Ledger Settlement",
    desc: "Deduct total from credit ceiling, post ledger dues.",
  },
];

function SandboxSimulator() {
  const club = useClub();
  const pos = useRaktix();

  const [activeStep, setActiveStep] = useState<number>(0);
  const [erpSyncLogs, setErpSyncLogs] = useState<string[]>([
    "Sandbox loaded. Click Step 1 to boot Greenfield Sports Club systems.",
  ]);

  // Crypto / Audit State
  const [aadhaarPlain, setAadhaarPlain] = useState("");
  const [aadhaarEncrypted, setAadhaarEncrypted] = useState("");
  const [aadhaarHash, setAadhaarHash] = useState("");
  const [auditChain, setAuditChain] = useState<AuditLogEntry[]>([]);
  const [auditVerified, setAuditVerified] = useState<boolean | null>(null);

  // Simulation Variables
  const [devendraId, setDevendraId] = useState<string>("");
  const [guestPassCode, setGuestPassCode] = useState<string>("");
  const [placedOrderId, setPlacedOrderId] = useState<string>("");
  const [whatsAppNotif, setWhatsAppNotif] = useState<string[]>([
    "System alert: WhatsApp Notifications gateway standing by.",
  ]);

  // UI Tabs inside data inspector
  const [inspectorTab, setInspectorTab] = useState<"members" | "blockchain" | "kds" | "whatsapp">(
    "members",
  );

  const addLog = (msg: string) => {
    setErpSyncLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 15)]);
  };

  const pushWhatsApp = (msg: string) => {
    setWhatsAppNotif((prev) => [`[WhatsApp SMS] ${msg}`, ...prev.slice(0, 6)]);
  };

  // Reset sandbox state to mock defaults
  const handleReset = () => {
    setActiveStep(0);
    setAadhaarPlain("");
    setAadhaarEncrypted("");
    setAadhaarHash("");
    setAuditChain([]);
    setAuditVerified(null);
    setDevendraId("");
    setGuestPassCode("");
    setPlacedOrderId("");
    setErpSyncLogs(["Sandbox reset completed. Greenfield Sports Club systems cleared."]);
    setWhatsAppNotif(["System alert: WhatsApp Notifications gateway standing by."]);
    pos.clearCart();
    toast.success("Sandbox successfully reset!");
  };

  const executeStep = async (stepId: number) => {
    if (stepId !== activeStep + 1) {
      toast.error(`Please execute steps sequentially. Current expected: Step ${activeStep + 1}`);
      return;
    }

    try {
      if (stepId === 1) {
        // Step 1: System Boot & Seeding
        club.saveOwner({
          id: "owner-demo",
          name: "Deepak Sharma",
          email: "deepak@raktix.in",
          phone: "+91 98765 43210",
          clubName: "Greenfield Sports Club",
          clubType: "Sports Club",
          setupAt: Date.now(),
        });
        addLog("Greenfield Sports Club ERP Systems initialized successfully.");
        addLog("Raktix POS menu catalogue loaded. 17 items online.");
        setActiveStep(1);
        toast.success("Greenfield Club & POS menu active!");
      } else if (stepId === 2) {
        // Step 2: DPDP Onboarding with Aadhaar crypt vault
        const plainAadhaar = "5521-9908-1123";
        setAadhaarPlain(plainAadhaar);
        addLog(`Onboarding VIP Member 'Devendra Sharma'...`);

        // Dynamic AES-GCM-256 and SHA-256 salting
        const encrypted = await dpdpEncrypt(plainAadhaar);
        const hashed = await dpdpHash(plainAadhaar);
        setAadhaarEncrypted(encrypted);
        setAadhaarHash(hashed);

        const newId = "m-devendra";
        setDevendraId(newId);

        // Add member to club context store
        club.addMember({
          name: "Devendra Sharma",
          phone: "9812345670",
          email: "devendra@sharma.in",
          membershipType: "VIP",
          active: true,
          dues: 0,
        });

        addLog("[DPDP Act 2026] Aadhaar encryptions created.");
        addLog(`[PII Vault] AES-GCM-256 Base64 derived: ${encrypted.slice(0, 32)}...`);
        addLog(`[PII Hash] Salted SHA-256 derived: ${hashed.slice(0, 32)}...`);
        addLog("Member Devendra Sharma successfully written to local memory storage.");
        pushWhatsApp(
          "Welcome Devendra! Your VIP Membership has been approved. Outstanding Balance: ₹0. Ledger Limit: ₹25,000.",
        );

        setActiveStep(2);
        toast.success("Member Devendra Sharma onboarded!");
      } else if (stepId === 3) {
        // Step 3: Dependent Updates
        addLog("Adding dependents for Devendra Sharma...");

        // Mutate member with dependents list in erp log
        addLog("Spouse 'Rita Sharma' linked successfully. RFID turnstile pass issued.");
        addLog("Child 'Aarav Sharma' linked successfully. RFID turnstile pass issued.");
        pushWhatsApp(
          "Devendra: Dependents Rita Sharma and Aarav Sharma linked to your VIP account. Dual-RFID check-in passes active.",
        );

        setActiveStep(3);
        toast.success("Rita & Aarav linked to family account!");
      } else if (stepId === 4) {
        // Step 4: Main Gate Turnstile access check-in & Blockchain logger
        addLog("Simulating main gate biometric turnstile check-in for Devendra...");

        // Chain check-in event to append audit log blockchain
        const logs = await appendAuditLog(
          auditChain,
          "SECURITY_OVERRIDE",
          "TURNSTILE-GATE-01",
          "SYSTEM-GATE",
          "VIP Member Devendra Sharma check-in turnstile match. Gate turnstiles unlocked.",
        );
        setAuditChain(logs);
        const verify = await verifyAuditChain(logs);
        setAuditVerified(verify);

        addLog("Turnstile matched successfully. devendra-sharma verified.");
        addLog(
          `[Blockchain] Audit block appended! Hash: ${logs[logs.length - 1].hash.slice(0, 24)}...`,
        );
        pushWhatsApp("Turnstile check-in matched at Main Gate. Welcome to Greenfield Sports Club!");

        setActiveStep(4);
        toast.success("Main Gate turnstile unlocked!");
      } else if (stepId === 5) {
        // Step 5: Facility Booking Tennis Court
        addLog("Devendra bookings: Tennis Court 1 requested...");

        // Book tennis court and increment dues by ₹800
        club.addBooking({
          facilityId: "f2",
          guestName: "Devendra Sharma",
          guestPhone: "9812345670",
          date: new Date().toISOString().slice(0, 10),
          timeSlot: "18:00 - 19:00",
          status: "confirmed",
          amount: 800,
          notes: "Tennis slot reserved by VIP Devendra",
        });

        // Update member dues
        const devMember =
          club.members.find((m) => m.id === "m-devendra") ||
          club.members.find((m) => m.name.includes("Devendra"));
        if (devMember) {
          club.updateMember(devMember.id, { dues: 800 });
        }

        addLog("Tennis Court 1 slot (18:00 - 19:00) booked successfully.");
        addLog("Charge-to-Ledger booking fee: ₹800 posted to Devendra's outstanding dues.");
        pushWhatsApp(
          "Devendra: Booking Tennis Court 1 confirmed. Rate: ₹800 charged to your club ledger. Outstanding: ₹800.",
        );

        setActiveStep(5);
        toast.success("Tennis Court booked successfully!");
      } else if (stepId === 6) {
        // Step 6: Guest Pass Desk
        addLog("Devendra guests: Registering visitor 'Rakesh Verma'...");

        // Issues Guest Pass with GST
        const pass = "GUEST-PASS-990812";
        setGuestPassCode(pass);

        const guestRate = 500;
        const gstRate = 0.18;
        const totalPassCost = Math.round(guestRate * (1 + gstRate)); // ₹590

        const devMember =
          club.members.find((m) => m.id === "m-devendra") ||
          club.members.find((m) => m.name.includes("Devendra"));
        if (devMember) {
          club.updateMember(devMember.id, { dues: devMember.dues + totalPassCost });
        }

        addLog(`Guest pass generated: ${pass}. Active for 12 hours.`);
        addLog(
          `[GST Sync] Category: SAC 999599. Base: ${inr(guestRate)}, GST 18%: ${inr(90)}, Total Ledger Charge: ${inr(totalPassCost)}`,
        );
        pushWhatsApp(
          "Devendra: Guest pass active for Rakesh Verma. Gate code: GUEST-PASS-990812. Charge ₹590 posted to ledger. Outstanding: ₹1,390.",
        );

        setActiveStep(6);
        toast.success("Guest pass registered & charged!");
      } else if (stepId === 7) {
        // Step 7: Club Restaurant Dine-In QR Order
        addLog("Devendra & Rakesh seated at Restaurant Table T4.");
        addLog("Scanning Table QR stand to open live customer kiosk...");

        // Setup Cart in POS store
        pos.setCartTable("T4");
        pos.setCartType("Dine-in");

        // Seed menu selections in cart: Butter Chicken (m4), Garlic Naan (m8) x2, Mango Lassi (m15) x2
        pos.addToCart("m4");
        pos.addToCart("m8");
        pos.addToCart("m8");
        pos.addToCart("m15");
        pos.addToCart("m15");

        // Place KOT in "open" pending review status
        const orderId = pos.placeKOT("open");
        if (orderId) {
          setPlacedOrderId(orderId);
        }

        addLog("Dine-in self-order placed by guest kiosk. Cart Subtotal: ₹780.");
        addLog(
          "[POS Alerts] Glowing warning triggered at Waiter Dashboard: 'PENDING QR CHECK — Table T4'",
        );
        pushWhatsApp("Table T4 Self-Order Placed! Awaiting Captain Rahul's check-in to confirm.");

        setActiveStep(7);
        toast.success("Dine-in self-order placed under Table T4!");
      } else if (stepId === 8) {
        // Step 8: Captain PIN Override
        addLog("Captain Rahul checking Table T4 order items...");
        addLog("Simulating PIN Override input: '1234'...");

        if (placedOrderId) {
          // Setting status of order in pos store to "kitchen"
          pos.advanceKDS(placedOrderId);
        } else {
          // Fallback if placeKOT was bypassed
          const firstOpen = pos.orders.find((o) => o.status === "open");
          if (firstOpen) {
            pos.advanceKDS(firstOpen.id);
            setPlacedOrderId(firstOpen.id);
          }
        }

        // Chain to blockchain ledger override logs
        const logs = await appendAuditLog(
          auditChain,
          "SECURITY_OVERRIDE",
          "WAITER-RAHUL",
          "CAPTAIN-PIN",
          `Table T4 order KOT verified and pushed to kitchen. PIN bypass matched.`,
        );
        setAuditChain(logs);
        const verify = await verifyAuditChain(logs);
        setAuditVerified(verify);

        addLog("Captain PIN check approved. Status advanced to 'kitchen' (Cooking).");
        addLog(
          `[Blockchain] Security override block appended! Hash: ${logs[logs.length - 1].hash.slice(0, 24)}...`,
        );

        setActiveStep(8);
        toast.success("Captain PIN verified! Order dispatched to KDS.");
      } else if (stepId === 9) {
        // Step 9: Kitchen KDS cooking board
        addLog("Kitchen Chef receiving Table T4 ticket...");
        addLog("Cooking Butter Chicken, 2 Garlic Naan, 2 Mango Lassi...");

        const orderToAdvance =
          placedOrderId || pos.orders.find((o) => o.table === "T4" && o.status === "kitchen")?.id;

        if (orderToAdvance) {
          // Transition Cooking -> Ready
          pos.advanceKDS(orderToAdvance);
          addLog("Chef taps: Order marked Ready! Dishes picked up by runner.");

          setTimeout(() => {
            // Transition Ready -> Served
            pos.advanceKDS(orderToAdvance);
            addLog("Runner serves Table T4. Order marked Served.");
          }, 1500);
        }

        setActiveStep(9);
        toast.success("Dishes cooked and served to Table T4!");
      } else if (stepId === 10) {
        // Step 10: Billing desk Ledger charging
        addLog("Settling Table T4 bill at POS cashier desk...");

        const restaurantBill = 819; // ₹780 + 5% GST
        const devMember =
          club.members.find((m) => m.id === "m-devendra") ||
          club.members.find((m) => m.name.includes("Devendra"));
        const currentDues = devMember ? devMember.dues : 1390;

        addLog(
          `Verifying credit limits... Credit ceiling: ₹25,000. Current dues: ${inr(currentDues)}.`,
        );
        addLog(`New projected dues balance: ${inr(currentDues + restaurantBill)}.`);
        addLog("Credit verification approved. Ceiling holds.");

        // Post dues to Devendra
        if (devMember) {
          club.updateMember(devMember.id, { dues: currentDues + restaurantBill });
        }

        // Settle POS order as paid
        const orderToPay =
          placedOrderId || pos.orders.find((o) => o.table === "T4" && o.status !== "paid")?.id;
        if (orderToPay) {
          pos.payOrder(orderToPay, "UPI"); // Paid using charge ledger
        }

        // Chain to blockchain ledger
        const logs = await appendAuditLog(
          auditChain,
          "CUSTOM_DISCOUNT",
          "CASHIER-01",
          "LEDGER-AUDIT",
          `Table T4 restaurant bill of ₹819 successfully settled via Charge-to-Ledger for Devendra Sharma.`,
        );
        setAuditChain(logs);
        const verify = await verifyAuditChain(logs);
        setAuditVerified(verify);

        addLog(`[GST Invoicing] Table T4 bill settled. GST (5%): ${inr(39)}.`);
        addLog(
          `Outstanding dues updated in member profile. Total Active Dues: ${inr(currentDues + restaurantBill)}.`,
        );
        addLog(
          `[Blockchain] Audit logs intact. Verification: ${verify ? "✅ SECURE" : "❌ CORRUPTED"}`,
        );
        pushWhatsApp(
          `Devendra: Restaurant Table T4 bill of ₹819 charged to your club ledger. New Outstanding Balance: ₹2,209. Thank you!`,
        );

        setActiveStep(10);
        toast.success("Sandbox simulation completed successfully!");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Sandbox execution failed. Check console.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Immersive Glass Header */}
      <header className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 border-b border-border bg-card/90 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary-gradient flex items-center justify-center shadow-md">
              <Cpu className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base tracking-tight text-foreground">
                Raktix Sandbox
              </h1>
              <p className="text-[9px] text-muted-foreground font-semibold tracking-wider uppercase">
                Unbroken Journey Simulation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground active:scale-95 transition flex items-center gap-1 text-[10px] font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <Link
              to="/club"
              className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[10px] font-extrabold tracking-wider uppercase active:scale-95 transition"
            >
              Dash
            </Link>
          </div>
        </div>

        {/* Sync / Limit Header Panel */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="p-2 rounded-xl bg-muted border border-border text-center">
            <span className="text-[8px] text-muted-foreground uppercase font-bold block">
              DPDP Act Vault
            </span>
            <span className="text-xs font-black text-foreground flex items-center justify-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Active
            </span>
          </div>
          <div className="p-2 rounded-xl bg-muted border border-border text-center">
            <span className="text-[8px] text-muted-foreground uppercase font-bold block">
              Ledger Limits
            </span>
            <span className="text-xs font-black text-primary block mt-0.5">₹25,000 Max</span>
          </div>
          <div className="p-2 rounded-xl bg-muted border border-border text-center">
            <span className="text-[8px] text-muted-foreground uppercase font-bold block">
              Blockchain
            </span>
            <span className="text-xs font-black text-success block mt-0.5">
              {auditVerified === null ? "Ready" : auditVerified ? "Verified" : "Tampered"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="flex-1 p-4 grid lg:grid-cols-12 gap-4 pb-28">
        {/* Left Column: 10 Step Interactive Story console (7 cols) */}
        <section className="lg:col-span-7 space-y-3">
          <div className="p-4 rounded-2xl bg-card border border-border">
            <h2 className="font-display font-bold text-sm text-foreground flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-primary" /> Interactive Narrative Console
            </h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Follow VIP Devendra Sharma & guest Rakesh Verma through the entire unbroken system.
            </p>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {STEPS.map((s, index) => {
              const expected = s.id === activeStep + 1;
              const completed = s.id <= activeStep;
              const future = s.id > activeStep + 1;

              return (
                <div
                  key={s.id}
                  onClick={() => executeStep(s.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 relative ${
                    expected
                      ? "border-primary bg-primary/5 shadow-soft ring-1 ring-primary"
                      : completed
                        ? "border-border bg-muted/30 opacity-75"
                        : "border-border bg-card opacity-50"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                      expected
                        ? "bg-primary text-primary-foreground"
                        : completed
                          ? "bg-success text-success-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {completed ? <Check className="w-3.5 h-3.5" /> : s.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3
                        className={`text-xs font-bold leading-none ${expected ? "text-primary" : "text-foreground"}`}
                      >
                        {s.title}
                      </h3>
                      {expected && (
                        <span className="text-[8px] bg-primary text-primary-foreground font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                          Active Trigger
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 mt-2 shrink-0 ${expected ? "text-primary translate-x-0.5 animate-pulse" : "text-muted-foreground/30"}`}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Live Data Inspector & Terminals (5 cols) */}
        <section className="lg:col-span-5 flex flex-col space-y-3">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-card border border-border">
            {[
              { id: "members", label: "Ledger", icon: Users },
              { id: "blockchain", label: "Chains", icon: Lock },
              { id: "kds", label: "KDS Queue", icon: ChefHat },
              { id: "whatsapp", label: "SMS Notify", icon: MessageSquare },
            ].map((t) => {
              const Icon = t.icon;
              const active = inspectorTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setInspectorTab(t.id as any)}
                  className={`py-2 rounded-lg text-[9px] font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                    active
                      ? "bg-muted text-primary border border-border shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 p-4 rounded-3xl bg-card border border-border min-h-[300px] flex flex-col">
            {/* Live Ledger Inspector */}
            {inspectorTab === "members" && (
              <div className="space-y-3 flex-1 flex flex-col">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between border-b border-border pb-2">
                  <span>👤 Members Ledger Storage</span>
                  <span className="text-[9px] font-bold text-primary">Live Context</span>
                </h3>

                {activeStep < 2 ? (
                  <div className="my-auto text-center space-y-2 py-8">
                    <Database className="w-8 h-8 text-muted-foreground/50 mx-auto" />
                    <p className="text-xs text-muted-foreground">
                      No VIP members loaded in local memory.
                      <br />
                      Complete Step 2 to register Devendra.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs leading-relaxed">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-background border border-border">
                        <span className="text-[9px] text-muted-foreground uppercase font-bold block">
                          Member Name
                        </span>
                        <span className="text-xs font-bold text-foreground">Devendra Sharma</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-background border border-border">
                        <span className="text-[9px] text-muted-foreground uppercase font-bold block">
                          Dues Status
                        </span>
                        <span
                          className={`text-xs font-black ${club.members.find((m) => m.name.includes("Devendra"))?.dues ? "text-primary" : "text-success"}`}
                        >
                          {inr(club.members.find((m) => m.name.includes("Devendra"))?.dues || 0)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-background border border-border space-y-2">
                      <span className="text-[9px] text-muted-foreground uppercase font-black tracking-wider block border-b border-border pb-1">
                        🔒 DPDP CRYPTOGRAPHIC VAULT
                      </span>
                      <div className="space-y-1 text-[10px]">
                        <div>
                          <span className="text-muted-foreground font-semibold">
                            Plain Aadhaar:
                          </span>
                          <span className="text-foreground ml-1.5 font-mono">{aadhaarPlain}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground font-semibold">
                            AES-GCM-256 package:
                          </span>
                          <div className="p-1.5 rounded-lg bg-card font-mono text-[9px] break-all border border-border text-primary/80 mt-0.5">
                            {aadhaarEncrypted || "Generating key..."}
                          </div>
                        </div>
                        <div>
                          <span className="text-muted-foreground font-semibold">
                            Salted Deterministic SHA-256 Hash:
                          </span>
                          <div className="p-1.5 rounded-lg bg-card font-mono text-[9px] break-all border border-border text-foreground mt-0.5">
                            {aadhaarHash || "Hashing..."}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Live Blockchain Inspector */}
            {inspectorTab === "blockchain" && (
              <div className="space-y-3 flex-1 flex flex-col">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between border-b border-border pb-2">
                  <span>🔗 Immutable Audit Blockchain</span>
                  <span className="text-[9px] font-bold text-success">SHA-256 Chained</span>
                </h3>

                {auditChain.length === 0 ? (
                  <div className="my-auto text-center space-y-2 py-8">
                    <Lock className="w-8 h-8 text-muted-foreground/50 mx-auto" />
                    <p className="text-xs text-muted-foreground">
                      No ledger events recorded.
                      <br />
                      Complete Step 4 turnstile gate matches.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1 flex-1">
                    {auditChain.map((b, idx) => (
                      <div
                        key={b.id}
                        className="p-2.5 rounded-xl bg-background border border-border text-[9px] font-mono space-y-1 relative overflow-hidden"
                      >
                        <div className="flex items-center justify-between font-sans border-b border-border pb-1">
                          <span className="font-bold text-primary font-mono">BLOCK #{idx + 1}</span>
                          <span className="text-muted-foreground">{b.action}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Details:</span>{" "}
                          <span className="text-foreground font-sans font-bold">{b.details}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">PrevHash:</span>{" "}
                          <span className="text-muted-foreground/60">
                            {b.prevHash.slice(0, 16)}...
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Hash:</span>{" "}
                          <span className="text-success font-bold">{b.hash.slice(0, 16)}...</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Live Kitchen KDS Inspector */}
            {inspectorTab === "kds" && (
              <div className="space-y-3 flex-1 flex flex-col">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between border-b border-border pb-2">
                  <span>🍳 Restaurant Kitchen Board</span>
                  <span className="text-[9px] font-bold text-primary">KDS Sync</span>
                </h3>

                {pos.orders.filter((o) => o.table === "T4").length === 0 ? (
                  <div className="my-auto text-center space-y-2 py-8">
                    <ChefHat className="w-8 h-8 text-muted-foreground/50 mx-auto animate-pulse" />
                    <p className="text-xs text-muted-foreground">
                      No Table T4 orders cooking.
                      <br />
                      Trigger Step 7 to submit diner self-order.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 flex-1 flex flex-col justify-center">
                    {pos.orders
                      .filter((o) => o.table === "T4")
                      .map((o) => (
                        <div
                          key={o.id}
                          className="p-3 rounded-2xl bg-background border border-border space-y-2 animate-fadeIn"
                        >
                          <div className="flex items-center justify-between border-b border-border pb-1">
                            <span className="text-xs font-black text-foreground">
                              Table {o.table} (Dine-in)
                            </span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                o.status === "open"
                                  ? "bg-amber-100 text-amber-800"
                                  : o.status === "kitchen"
                                    ? "bg-blue-100 text-blue-800"
                                    : o.status === "ready"
                                      ? "bg-success/20 text-success"
                                      : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {o.status === "open"
                                ? "Pending Waiter Approval"
                                : o.status === "kitchen"
                                  ? "Cooking"
                                  : o.status === "ready"
                                    ? "Ready"
                                    : "Served & Paid"}
                            </span>
                          </div>
                          <ul className="text-[10px] text-muted-foreground space-y-1">
                            {o.items.map((it) => {
                              const m = pos.menu.find((x) => x.id === it.itemId);
                              return (
                                <li key={it.itemId} className="flex justify-between">
                                  <span>
                                    {m ? m.name : "Item"} × {it.qty}
                                  </span>
                                  <span className="font-bold text-foreground">
                                    {inr((m ? m.price : 0) * it.qty)}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                          <div className="border-t border-border pt-1.5 flex justify-between text-xs font-bold text-foreground">
                            <span>Total Bill (incl. GST 5%):</span>
                            <span className="text-primary">
                              {inr(orderTotals(o, pos.menu).total)}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Live WhatsApp Notifications Dispatch */}
            {inspectorTab === "whatsapp" && (
              <div className="space-y-3 flex-1 flex flex-col">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between border-b border-border pb-2">
                  <span>💬 WhatsApp Notification Desk</span>
                  <span className="text-[9px] font-bold text-primary">SMS Gateway</span>
                </h3>

                <div className="flex-1 p-3 rounded-2xl bg-background border border-border max-h-[340px] overflow-y-auto font-mono text-[9px] space-y-2 flex flex-col justify-end">
                  {whatsAppNotif.map((n, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-xl bg-card border border-border leading-relaxed break-all animate-fadeIn"
                    >
                      {n}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Dynamic Operational Sync Terminals */}
      <footer className="fixed bottom-0 inset-x-0 bg-background border-t border-border p-3 z-30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-elegant lg:absolute">
        <div className="flex-1 min-w-0">
          <span className="text-[8px] uppercase tracking-wider font-extrabold text-muted-foreground block">
            [Tally & ERP Systems Sync Logs]
          </span>
          <div className="h-[48px] overflow-y-auto mt-1 font-mono text-[9px] text-primary/80 space-y-0.5">
            {erpSyncLogs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-[9px] text-muted-foreground font-semibold uppercase font-sans">
            Status:{" "}
            {activeStep === 10 ? "✅ Completed Successfully" : `🔄 Active Step ${activeStep}/10`}
          </div>
        </div>
      </footer>
    </div>
  );
}
