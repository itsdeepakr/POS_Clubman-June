import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useClub } from "@/lib/club-store";
import { inr, isToday, formatDate, TIME_SLOTS } from "@/lib/club-data";
import {
  User,
  LogOut,
  Clock,
  ShieldCheck,
  CreditCard,
  QrCode,
  Calendar,
  Users,
  Megaphone,
  Check,
  CheckCircle,
  Plus,
  X,
  ChevronRight,
  TrendingUp,
  Award,
  Lock,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { EmojiIcon } from "@/components/emoji-icon";
import { generateSmartQRPass } from "@/lib/iot-edge-service";

export const Route = createFileRoute("/club/member")({
  component: MemberPortal,
});

function MemberPortal() {
  const { members, facilities, bookings, addBooking, updateMember, switchRole } = useClub();
  const [selectedMemberId, setSelectedMemberId] = useState<string>("m3"); // Default to Vikram Patel (who has dues)
  const [activeTab, setActiveTab] = useState<"dashboard" | "booking" | "guest" | "announcements">(
    "dashboard",
  );

  // Get active member details
  const activeMember = members.find((m) => m.id === selectedMemberId) || members[0];

  // Prevent Screenshot Fraud: Gate QR Pass Countdown
  const [qrTimer, setQrTimer] = useState(60);
  const [qrToken, setQrToken] = useState("RXTXQR:loading...");

  useEffect(() => {
    const refreshPass = async () => {
      const pass = await generateSmartQRPass(activeMember.id);
      setQrToken(pass.token);
      setQrTimer(60);
    };

    refreshPass();

    const t = setInterval(() => {
      setQrTimer((prev) => {
        if (prev <= 1) {
          refreshPass();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(t);
  }, [activeMember.id]);

  // Simulated UPI 2.0 Checkout overlay states
  const [showUpiPaySheet, setShowUpiPaySheet] = useState(false);
  const [upiAmount, setUpiAmount] = useState(0);
  const [upiPin, setUpiPin] = useState("");
  const [upiStep, setUpiStep] = useState<"pin" | "processing" | "success">("pin");

  // Geofence Check-in state variables & calculations
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkingGeo, setCheckingGeo] = useState(false);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  const handleGeoCheckIn = () => {
    setCheckingGeo(true);
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser/device.");
      setCheckingGeo(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Greenfield Club coordinates (Bangalore Club)
        const CLUB_LAT = 12.9716;
        const CLUB_LON = 77.5946;
        const distance = calculateDistance(
          position.coords.latitude,
          position.coords.longitude,
          CLUB_LAT,
          CLUB_LON,
        );

        if (distance <= 150) {
          setCheckedIn(true);
          updateMember(activeMember.id, { points: (activeMember.points || 0) + 50 });
          toast.success("Check-In Confirmed!", {
            description: `You are within ${Math.round(distance)}m of the club. +50 loyalty points added!`,
          });
        } else {
          toast.error("Access Denied: Out of Geofence Boundary", {
            description: `You are ${Math.round(distance / 1000)}km away. Move inside the 150m club radius.`,
          });
        }
        setCheckingGeo(false);
      },
      (error) => {
        toast.error("Failed to retrieve GPS location", {
          description: "Confirm location permissions are allowed for Raktix ClubMan.",
        });
        setCheckingGeo(false);
      },
      { enableHighAccuracy: true, timeout: 5000 },
    );
  };

  const handleSimulateGateBypass = () => {
    setCheckedIn(true);
    updateMember(activeMember.id, { points: (activeMember.points || 0) + 50 });
    toast.success("Sandbox Geofence Bypass Confirmed!", {
      description: "Gate check-in completed via simulated GPS match. +50 loyalty points added!",
    });
  };

  const triggerDuesPayment = () => {
    setUpiAmount(activeMember.dues);
    setUpiPin("");
    setUpiStep("pin");
    setShowUpiPaySheet(true);
  };

  const handlePinKeyPress = (num: string) => {
    if (upiPin.length < 6) {
      setUpiPin((p) => p + num);
    }
  };

  const handlePinDelete = () => {
    setUpiPin((p) => p.slice(0, -1));
  };

  const handlePinSubmit = () => {
    if (upiPin.length < 4) {
      toast.error("Please enter a valid UPI PIN");
      return;
    }
    setUpiStep("processing");
    setTimeout(() => {
      // Clear dues in store
      updateMember(activeMember.id, { dues: 0 });
      setUpiStep("success");
      toast.success("UPI AutoPay 2.0 transaction cleared successfully!");
    }, 1500);
  };

  // Facility Booking states
  const [selectedFacId, setSelectedFacId] = useState<string>("f3"); // Default to badminton court
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));
  const [bookingSlot, setBookingSlot] = useState(TIME_SLOTS[12]); // 18:00 - 19:00
  const [showBookingModal, setShowBookingModal] = useState(false);

  const selectedFac = facilities.find((f) => f.id === selectedFacId) || facilities[0];

  const handleCreateBooking = () => {
    addBooking({
      facilityId: selectedFacId,
      guestName: activeMember.name,
      guestPhone: activeMember.phone,
      date: bookingDate,
      timeSlot: bookingSlot,
      status: "confirmed",
      amount: selectedFac.rate,
      notes: "Booked via Client Member Portal",
    });
    setShowBookingModal(false);
    toast.success(`Booking reserved successfully for ${selectedFac.name}!`);
  };

  // Guest Registration states
  const [guestForm, setGuestForm] = useState({ name: "", phone: "", relationship: "Friend" });
  const [activeGuestPass, setActiveGuestPass] = useState<{ token: string; name: string } | null>(
    null,
  );

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestForm.name || !guestForm.phone) {
      toast.error("Please enter all guest details");
      return;
    }
    // Settle Guest Fee ₹590 (₹500 + 18% recreational GST SAC 999599)
    setActiveGuestPass({
      token: `GUEST-PASS-${Math.floor(100000 + Math.random() * 900000)}`,
      name: guestForm.name,
    });
    toast.success(`Guest turnstile pass registered for ${guestForm.name}!`);
    setGuestForm({ name: "", phone: "", relationship: "Friend" });
  };

  // Static pre-approved announcements
  const announcements = [
    {
      id: "1",
      title: "Club Badminton Singles Championship 2026",
      date: "June 05, 2026",
      type: "Tournament",
      desc: "Registrations are now open for the annual singles ladder. Top 3 ranks win the Platinum Raktix Cup.",
    },
    {
      id: "2",
      title: "Swimming Pool Maintenance Alert",
      date: "June 02, 2026",
      type: "Utility",
      desc: "The main heated pool will be closed for deep vacuuming from 10:00 AM to 02:00 PM.",
    },
    {
      id: "3",
      title: "Data Privacy & Consent (DPDP Act Compliance)",
      date: "May 28, 2026",
      type: "Announcements",
      desc: "Raktix ClubMan has upgraded its cryptographic local keystores in compliance with Indian DPDP Act 2026. Update dependent approvals in settings.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans select-none pb-20">
      {/* Immersive Header */}
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 border-b border-border bg-card/90 backdrop-blur sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/raktix-logo.png"
            alt="Raktix Logo"
            className="w-9 h-9 object-contain shrink-0"
          />
          <div>
            <h1 className="font-display font-extrabold text-sm tracking-tight text-foreground flex items-center gap-1.5">
              Member Portal
            </h1>
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider block">
              RAKTIX CLUBMAN CLIENT
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            switchRole(null);
            toast.success("Logged out from member session");
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted border border-border text-[10px] font-bold text-muted-foreground hover:text-foreground active:scale-95 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </header>

      {/* Profile Switcher & Greeting Bar */}
      <section className="mx-4 mt-3 p-3.5 rounded-2xl bg-card border border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-muted border border-input grid place-items-center font-black text-sm text-foreground">
            {activeMember.name.charAt(0)}
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-foreground">{activeMember.name}</span>
              <span
                className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  activeMember.membershipType === "VIP"
                    ? "bg-warning/20 text-warning-foreground border border-warning/30"
                    : activeMember.membershipType === "Premium"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                {activeMember.membershipType}
              </span>
            </div>
            <span className="text-xs text-muted-foreground block">{activeMember.phone}</span>
          </div>
        </div>

        {/* Floating active user profile switcher */}
        <div className="text-right">
          <label className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider block mb-1">
            Simulate Member
          </label>
          <select
            value={selectedMemberId}
            onChange={(e) => {
              setSelectedMemberId(e.target.value);
              setActiveGuestPass(null);
            }}
            className="text-[10px] font-bold bg-muted border border-border px-2 py-1.5 rounded-xl text-foreground focus:outline-none"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Interactive Tabs Content */}
      <main className="flex-1 px-4 mt-4 space-y-4">
        {/* =========================================================
            TAB 1: CLIENT DASHBOARD (QR SCAN + DUES PAY)
           ========================================================= */}
        {activeTab === "dashboard" && (
          <div className="space-y-4 animate-fadeIn">
            {/* Prevents Screenshot Fraud Dynamic Entry QR Pass */}
            <div className="p-5 bg-card border border-border rounded-3xl flex flex-col items-center justify-center text-center space-y-4">
              <div className="self-start text-left">
                <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-wider block">
                  Turnstile Verification
                </span>
                <h3 className="text-sm font-extrabold text-foreground">Tap-and-Go Gate Entry QR</h3>
              </div>

              <div className="relative p-3.5 bg-white border border-border rounded-2xl">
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

              <div>
                {qrToken === "RXTXQR:loading..." ? (
                  <span className="h-4 w-44 bg-muted animate-pulse rounded block mx-auto my-0.5" />
                ) : (
                  <span className="font-mono text-[10px] text-foreground block font-extrabold tracking-tight select-all">
                    {qrToken}
                  </span>
                )}
                <span className="text-[10px] text-muted-foreground flex items-center gap-1.5 justify-center mt-1 font-bold">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Pass rotates in {qrTimer}s
                </span>
              </div>
            </div>

            {/* Geo Check-In Card */}
            <div className="p-4 bg-card border border-border rounded-3xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-wider block pb-2 border-b border-border">
                Geo Check-In Status
              </span>
              {checkedIn ? (
                <div className="flex items-center gap-3 text-xs text-success bg-success/10 border border-success/20 p-3 rounded-2xl animate-scaleIn">
                  <CheckCircle className="w-8 h-8 text-success shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="font-bold block text-foreground">
                      Checked In Successfully!
                    </span>
                    <span className="text-[10px] text-muted-foreground block mt-0.5">
                      Verified at Greenfield Club gate (12.9716, 77.5946). Earned +50 points!
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[11px] text-muted-foreground leading-normal">
                    You must be within 150m of the club boundaries to perform a geofenced check-in.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleGeoCheckIn}
                      disabled={checkingGeo}
                      className="flex-1 py-2.5 bg-primary-gradient text-primary-foreground font-extrabold text-xs rounded-xl shadow-elegant active:scale-95 transition disabled:opacity-50"
                    >
                      {checkingGeo ? "Verifying GPS..." : "Verify GPS & Check-In"}
                    </button>
                    <button
                      onClick={handleSimulateGateBypass}
                      className="py-2.5 px-3 bg-muted border border-border text-[11px] font-bold text-foreground rounded-xl active:scale-95 transition"
                    >
                      Bypass GPS
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Outstanding dues billing card */}
            {activeMember.dues > 0 ? (
              <div className="p-4 rounded-3xl bg-warning/10 border border-warning/30 flex items-center justify-between gap-3 animate-scaleIn">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-warning-foreground font-extrabold uppercase tracking-wider block">
                    Outstanding Account Balance
                  </span>
                  <div className="font-display font-extrabold text-lg text-foreground">
                    {inr(activeMember.dues)}
                  </div>
                  <span className="text-[10px] text-muted-foreground block">
                    AutoPay 2.0 transaction mandate queued.
                  </span>
                </div>
                <button
                  onClick={triggerDuesPayment}
                  className="px-4 py-2 bg-primary-gradient text-primary-foreground font-extrabold text-xs rounded-xl shadow-elegant active:scale-95 transition"
                >
                  Pay Dues Now
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-3xl bg-success/10 border border-success/30 flex items-center gap-3 animate-scaleIn">
                <CheckCircle className="w-8 h-8 text-success shrink-0" />
                <div className="space-y-0.5">
                  <span className="text-[9px] text-success font-extrabold uppercase tracking-wider block">
                    Ledger Clear
                  </span>
                  <div className="font-display font-extrabold text-sm text-foreground">
                    All Dues Settle!
                  </div>
                  <span className="text-[10px] text-muted-foreground block">
                    No outstanding balances registered. Thank you!
                  </span>
                </div>
              </div>
            )}

            {/* Dependent details DPM card */}
            <div className="p-4 bg-card border border-border rounded-3xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-wider block pb-2 border-b border-border">
                Dependent Quota Status (DPM)
              </span>
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-foreground block">Samir Kumar</span>
                  <span className="text-[10px] text-muted-foreground">Son (Aadhaar Verified)</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-success/20 text-success text-[10px] font-bold uppercase tracking-wider border border-success/30">
                  Secure Sign-off
                </span>
              </div>
            </div>

            {/* Restaurant & Bar Services card */}
            <div className="p-4 bg-card border border-border rounded-3xl space-y-3">
              <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-wider block pb-2 border-b border-border">
                Restaurant & Bar Services
              </span>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Order fine dining or charge drinks directly to your club ledger dues.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/app/pos"
                  search={{ customerId: activeMember.id } as any}
                  className="py-2.5 px-3 rounded-xl bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-soft"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>Order F&B</span>
                </Link>
                <Link
                  to="/app/pos"
                  search={{ customerId: activeMember.id, type: "Bar" } as any}
                  className="py-2.5 px-3 rounded-xl bg-muted border border-border text-[11px] font-bold text-foreground flex items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <CreditCard className="w-3.5 h-3.5 text-primary" />
                  <span>Bar Tab</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 2: BOOK FACILITIES INTERACTIVE DESK
           ========================================================= */}
        {activeTab === "booking" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Calendar className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">Facility Booking Desk</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Book swimming pools, conference rooms, badminton courts, banquet halls, or billiards
                tables in ₹.
              </p>
            </div>

            <div className="space-y-2">
              {facilities
                .filter((f) => f.active)
                .map((f) => (
                  <div
                    key={f.id}
                    onClick={() => {
                      setSelectedFacId(f.id);
                      setShowBookingModal(true);
                    }}
                    className={`bg-card border rounded-2xl p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-primary/50 transition ${
                      selectedFacId === f.id
                        ? "border-primary/60 ring-2 ring-primary/10"
                        : "border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-muted grid place-items-center shrink-0">
                        <EmojiIcon emoji={f.emoji} className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-bold text-xs text-foreground">{f.name}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {f.description}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-primary text-xs block">
                        {inr(f.rate)}
                      </span>
                      <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">
                        Per {f.slotUnit}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 3: GUEST FEE REGISTRATION DESK
           ========================================================= */}
        {activeTab === "guest" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Users className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">Guest Registration Desk</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Register visitors to bypass gate turnstile blocks. Recreational GST calculation is
                added automatically.
              </p>
            </div>

            {activeGuestPass ? (
              <div className="p-5 bg-card border border-border rounded-3xl flex flex-col items-center justify-center text-center space-y-4 animate-scaleIn">
                <CheckCircle className="w-10 h-10 text-success shrink-0" />
                <div className="space-y-0.5">
                  <span className="text-[9px] text-success font-extrabold uppercase tracking-wider block">
                    Turnstile Pass Issued
                  </span>
                  <div className="font-display font-extrabold text-sm text-foreground">
                    Guest: {activeGuestPass.name}
                  </div>
                  <span className="text-[10px] text-muted-foreground block">
                    Host Member: {activeMember.name}
                  </span>
                </div>

                <div className="p-2.5 bg-white border border-border rounded-xl">
                  {/* Visitor Pass vector QR */}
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
                    {/* Fake turnstile grid */}
                    <rect x="35" y="10" width="6" height="18" fill="black" />
                    <rect x="40" y="20" width="12" height="12" fill="black" />
                    <rect x="60" y="10" width="6" height="6" fill="black" />
                    <rect x="35" y="45" width="24" height="24" fill="black" />
                    <rect x="65" y="40" width="8" height="18" fill="black" />
                  </svg>
                </div>

                <div className="space-y-2.5 w-full">
                  <div className="font-mono text-xs text-foreground block font-bold">
                    {activeGuestPass.token}
                  </div>
                  <button
                    onClick={() => setActiveGuestPass(null)}
                    className="w-full py-2.5 rounded-xl bg-muted text-foreground font-bold text-xs"
                  >
                    Register Another Guest
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleGuestSubmit}
                className="p-4 bg-card border border-border rounded-2xl space-y-3"
              >
                <span className="text-[10px] text-muted-foreground font-bold uppercase block pb-1 border-b border-border">
                  Register Guest Pass
                </span>

                <div className="space-y-2">
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Visitor Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={guestForm.name}
                      onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                      placeholder="e.g. Samir Kumar"
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-muted-foreground uppercase font-bold">
                      Visitor Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={guestForm.phone}
                      onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                      placeholder="98765 43210"
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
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

                <div className="p-3 bg-muted border border-border rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Base Guest Fee:</span>
                    <span>{inr(500)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground text-[10px]">
                    <span>Recreational GST (18% SAC 999599):</span>
                    <span>{inr(90)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-border pt-1 mt-1 text-primary">
                    <span>Total Settlement Amount:</span>
                    <span>{inr(590)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  Pay Guest Fee & Issue Pass ({inr(590)})
                </button>
              </form>
            )}
          </div>
        )}

        {/* =========================================================
            TAB 4: ANNOUNCEMENTS BROADCAST BOARD
           ========================================================= */}
        {activeTab === "announcements" && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Megaphone className="w-5 h-5" />
                <h3 className="font-bold text-sm text-foreground">Announcements Board</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Read digitized pre-approved WhatsApp templates, tournament alerts, or maintenance
                announcements.
              </p>
            </div>

            <div className="space-y-3">
              {announcements.map((a) => (
                <div key={a.id} className="p-4 bg-card border border-border rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[8px] font-bold uppercase tracking-wider border border-primary/20">
                      {a.type}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold">
                      {a.date}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-foreground leading-snug">{a.title}</h4>
                  <p className="text-[11px] text-muted-foreground leading-normal">{a.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Floating Bottom Nav for Member Portal */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:absolute">
        <div className="mx-auto grid h-16 max-w-md grid-cols-4">
          {[
            { id: "dashboard", label: "My Entry", icon: QrCode },
            { id: "booking", label: "Book Facility", icon: Calendar },
            { id: "guest", label: "Guest Desk", icon: Users },
            { id: "announcements", label: "Notices", icon: Megaphone },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setActiveGuestPass(null);
                }}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors focus:outline-none ${
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Simulated UPI 2.0 Payment Keypad Modal */}
      {showUpiPaySheet && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center animate-fadeIn"
          onClick={() => setShowUpiPaySheet(false)}
        >
          <div
            className="bg-background w-full max-w-md rounded-t-3xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded bg-emerald-600 flex items-center justify-center text-[9px] font-black text-white">
                  BHIM
                </div>
                <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                  NPCI UPI SECURE PORTAL
                </span>
              </div>
              <button
                onClick={() => setShowUpiPaySheet(false)}
                className="p-1 rounded hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {upiStep === "pin" && (
              <div className="space-y-4 text-center">
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">
                    Transfer Amount
                  </span>
                  <div className="font-display font-black text-2xl text-primary">
                    {inr(upiAmount)}
                  </div>
                  <span className="text-[9px] text-muted-foreground block">
                    Paying: RAKTIX CLUBMAN ENTERPRISE
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block">
                    Enter 6-Digit UPI PIN
                  </label>
                  <div className="flex justify-center gap-2">
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <div
                        key={idx}
                        className={`w-10 h-12 border-2 rounded-xl flex items-center justify-center text-lg font-black transition-all ${
                          upiPin.length > idx
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border bg-muted"
                        }`}
                      >
                        {upiPin.length > idx ? "●" : ""}
                      </div>
                    ))}
                  </div>
                  <span className="text-[9px] text-muted-foreground flex items-center gap-1 justify-center mt-1">
                    <Lock className="w-3 h-3 text-muted-foreground" /> Cryptographically encrypted
                    via UPI Common Library
                  </span>
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                    <button
                      key={num}
                      onClick={() => handlePinKeyPress(num)}
                      className="py-3 rounded-xl bg-card border border-border text-sm font-extrabold text-foreground active:bg-muted"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    onClick={handlePinDelete}
                    className="py-3 rounded-xl bg-muted border border-border text-xs font-bold text-muted-foreground active:bg-card"
                  >
                    DELETE
                  </button>
                  <button
                    onClick={() => handlePinKeyPress("0")}
                    className="py-3 rounded-xl bg-card border border-border text-sm font-extrabold text-foreground active:bg-muted"
                  >
                    0
                  </button>
                  <button
                    onClick={handlePinSubmit}
                    disabled={upiPin.length < 4}
                    className="py-3 rounded-xl bg-success text-success-foreground border border-success font-extrabold text-xs active:opacity-90 disabled:opacity-50"
                  >
                    SUBMIT
                  </button>
                </div>
              </div>
            )}

            {upiStep === "processing" && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-fadeIn">
                <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-foreground block">
                    NPCI UPI Gateway Routing...
                  </span>
                  <span className="text-[10px] text-muted-foreground block">
                    Contacting simulated bank central servers
                  </span>
                </div>
              </div>
            )}

            {upiStep === "success" && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-scaleIn">
                <CheckCircle className="w-16 h-16 text-success animate-scaleIn" />
                <div className="space-y-1">
                  <span className="text-sm font-extrabold text-success block">
                    Payment Confirmed!
                  </span>
                  <span className="text-[10px] text-muted-foreground block">
                    Transaction Ref: txn_sim_{Math.floor(10000000 + Math.random() * 90000000)}
                  </span>
                </div>
                <button
                  onClick={() => setShowUpiPaySheet(false)}
                  className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Booking Confirmation Modal */}
      {showBookingModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center animate-fadeIn"
          onClick={() => setShowBookingModal(false)}
        >
          <div
            className="bg-background w-full max-w-md rounded-t-3xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="font-display font-extrabold text-sm text-foreground">
                Confirm Reservation
              </h3>
              <button
                onClick={() => setShowBookingModal(false)}
                className="p-1 rounded hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-muted grid place-items-center">
                  <EmojiIcon emoji={selectedFac.emoji} className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-foreground">{selectedFac.name}</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {selectedFac.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[8px] text-muted-foreground uppercase font-bold block">
                      Selected Date
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[8px] text-muted-foreground uppercase font-bold block">
                      Select Slot
                    </label>
                    <select
                      value={bookingSlot}
                      onChange={(e) => setBookingSlot(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-muted border border-input rounded-xl text-xs text-foreground focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-muted border border-border rounded-xl text-xs flex justify-between items-center">
                <span className="font-bold text-muted-foreground">Booking Fee:</span>
                <span className="font-extrabold text-primary text-sm">{inr(selectedFac.rate)}</span>
              </div>

              <button
                onClick={handleCreateBooking}
                className="w-full py-3 bg-primary-gradient text-xs font-extrabold text-primary-foreground rounded-xl shadow-elegant active:scale-95 transition"
              >
                Confirm & Pay {inr(selectedFac.rate)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
