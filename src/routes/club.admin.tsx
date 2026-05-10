/**
 * Admin onboarding — set club name, branding, and the geo-fence.
 *
 * The "map" is a stylised satellite-style canvas where the admin drops a
 * pin (click/touch) and adjusts the radius (meters). For real-world
 * accuracy, an admin can paste actual lat/lng coords; without coords the
 * geo check-in falls back to demo mode (always succeeds inside the app).
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useClub } from "@/lib/club-store";
import { ArrowLeft, MapPin, Save, Crosshair } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/admin")({
  component: AdminSetup,
});

function AdminSetup() {
  const { geofence, setGeofence } = useClub();
  const nav = useNavigate();
  const [draft, setDraft] = useState({
    clubName: geofence.clubName,
    tagline: geofence.tagline,
    pinX: geofence.pinX,
    pinY: geofence.pinY,
    radiusMeters: geofence.radiusMeters,
    lat: geofence.lat?.toString() ?? "",
    lng: geofence.lng?.toString() ?? "",
  });
  const mapRef = useRef<HTMLDivElement | null>(null);

  // Pin radius in px is mapped from meters (1m ≈ 1.5px on the demo canvas).
  const radiusPx = Math.min(160, draft.radiusMeters * 1.5);

  const handleMapClick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = mapRef.current?.getBoundingClientRect();
    if (!r) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setDraft({ ...draft, pinX: Math.max(0, Math.min(1, x)), pinY: Math.max(0, Math.min(1, y)) });
  };

  const useMyLocation = async () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation isn't available here.");
      return;
    }
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 10000 }),
      );
      setDraft({ ...draft, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) });
      toast.success("Pinned your current GPS location");
    } catch {
      toast.error("Couldn't read GPS. Paste coordinates manually.");
    }
  };

  const save = () => {
    const lat = draft.lat ? Number(draft.lat) : undefined;
    const lng = draft.lng ? Number(draft.lng) : undefined;
    setGeofence({
      clubName: draft.clubName.trim() || "Raktix Club",
      tagline: draft.tagline.trim() || "Where members gather.",
      pinX: draft.pinX, pinY: draft.pinY,
      radiusMeters: Math.max(10, Math.min(500, draft.radiusMeters)),
      lat: Number.isFinite(lat) ? lat : undefined,
      lng: Number.isFinite(lng) ? lng : undefined,
      brandColor: "primary",
    });
    toast.success("Geofence saved", { description: "Members in this radius will auto check-in." });
    nav({ to: "/club" });
  };

  return (
    <div className="flex flex-col min-h-screen md:min-h-[820px] bg-background">
      <header className="p-4 flex items-center gap-3 border-b border-border">
        <button onClick={() => nav({ to: "/club" })} className="p-2 rounded-full hover:bg-muted" aria-label="Back"><ArrowLeft className="w-4 h-4"/></button>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-lg font-bold leading-none">Admin · Club setup</h1>
          <p className="text-[11px] text-muted-foreground mt-1">Drop a pin & set the auto check-in radius.</p>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-full">Step 1 of 1</span>
      </header>

      <main className="flex-1 overflow-y-auto p-5 space-y-5">
        <section>
          <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Club name</label>
          <input
            value={draft.clubName} onChange={(e) => setDraft({ ...draft, clubName: e.target.value })}
            className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-transparent text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-3 block">Tagline</label>
          <input
            value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            className="mt-1 w-full px-3 py-2.5 rounded-xl bg-muted border border-transparent text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-sm flex items-center gap-1.5"><MapPin className="w-4 h-4 text-primary"/> Drop your club pin</h2>
            <span className="text-[11px] text-muted-foreground">Tap the map</span>
          </div>
          <div
            ref={mapRef}
            onPointerDown={handleMapClick}
            className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden cursor-crosshair select-none border border-border bg-[radial-gradient(circle_at_30%_30%,oklch(0.9_0.06_140)_0%,oklch(0.85_0.07_140)_30%,oklch(0.55_0.08_220)_70%,oklch(0.35_0.05_240)_100%)]"
          >
            {/* fake roads */}
            <div className="absolute inset-0 opacity-30" style={{
              backgroundImage:
                "linear-gradient(90deg, transparent 49%, rgba(255,255,255,.6) 50%, transparent 51%), linear-gradient(0deg, transparent 49%, rgba(255,255,255,.4) 50%, transparent 51%)",
              backgroundSize: "40% 100%, 100% 30%",
            }}/>
            <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{
              backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,.2) 0 1px, transparent 1px 12px)",
            }}/>

            {/* Geofence circle */}
            <div
              className="absolute border-2 border-primary rounded-full bg-primary/15 pointer-events-none transition-all"
              style={{
                width: radiusPx * 2, height: radiusPx * 2,
                left: `calc(${draft.pinX * 100}% - ${radiusPx}px)`,
                top: `calc(${draft.pinY * 100}% - ${radiusPx}px)`,
              }}
            />
            {/* Pin */}
            <div
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
              style={{ left: `${draft.pinX * 100}%`, top: `${draft.pinY * 100}%` }}
            >
              <MapPin className="w-7 h-7 text-primary drop-shadow-lg fill-primary/90" />
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">Tap anywhere on the map to move the pin.</p>
        </section>

        <section>
          <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center justify-between">
            <span>Geofence radius</span>
            <span className="font-mono text-foreground">{draft.radiusMeters} m</span>
          </label>
          <input
            type="range" min={10} max={300} step={5}
            value={draft.radiusMeters}
            onChange={(e) => setDraft({ ...draft, radiusMeters: Number(e.target.value) })}
            className="w-full mt-2 accent-primary"
          />
          <div className="text-[10px] text-muted-foreground flex justify-between"><span>10 m (precise)</span><span>300 m (campus)</span></div>
        </section>

        <section className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-sm">Real GPS coordinates (optional)</h2>
            <button onClick={useMyLocation} className="text-xs font-semibold text-primary inline-flex items-center gap-1">
              <Crosshair className="w-3 h-3"/> Use my location
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Latitude" value={draft.lat}
              onChange={(e) => setDraft({ ...draft, lat: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-muted border border-transparent text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              placeholder="Longitude" value={draft.lng}
              onChange={(e) => setDraft({ ...draft, lng: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-muted border border-transparent text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">Without real coords the demo simulates a successful check-in. Add them to enforce real geofencing.</p>
        </section>
      </main>

      <footer className="p-4 border-t border-border bg-background">
        <button
          onClick={save}
          className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-elegant"
        >
          <Save className="w-4 h-4"/> Save geofence
        </button>
      </footer>
    </div>
  );
}
