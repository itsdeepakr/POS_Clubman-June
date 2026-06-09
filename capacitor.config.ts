/**
 * Capacitor wrapper config for shipping RAKTIX as a native iOS / Android app.
 *
 * Local steps after running `bun run build`:
 *   1.  bun add -d @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android \
 *               @capacitor/geolocation @capacitor/push-notifications
 *   2.  npx cap init "Raktix" "in.raktix.app" --web-dir=dist
 *   3.  npx cap add ios && npx cap add android
 *   4.  bun run build && npx cap sync
 *   5.  npx cap open ios     # or:  npx cap open android
 *
 * The geolocation plugin gives us **true background** geofencing on the
 * native shells — the web app uses foreground geolocation as a fallback.
 * Push, NFC, and wallet passes plug in via additional Capacitor plugins.
 */
import type { CapacitorConfig } from "@capacitor/cli";

const nativeApp = process.env.RAKTIX_NATIVE_APP;

const target =
  nativeApp === "pos"
    ? { appId: "in.raktix.pos", appName: "RAKTIX POS", androidPath: "android-pos" }
    : nativeApp === "club"
      ? { appId: "in.raktix.club", appName: "RAKTIX Club", androidPath: "android-club" }
      : { appId: "in.raktix.app", appName: "Raktix", androidPath: "android" };

const config: CapacitorConfig = {
  appId: target.appId,
  appName: target.appName,
  webDir: "dist-mobile",
  server: {
    androidScheme: "https",
  },
  android: {
    path: target.androidPath,
    webContentsDebuggingEnabled: true,
  },
  ios: {
    contentInset: "always",
  },
  plugins: {
    Geolocation: {
      // Requested at runtime; declare matching usage strings in
      // ios/App/App/Info.plist (NSLocationWhenInUseUsageDescription &
      // NSLocationAlwaysAndWhenInUseUsageDescription) and in
      // android/app/src/main/AndroidManifest.xml.
      permissions: ["location", "coarseLocation"],
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: "#7a1d2e",
    },
    Keyboard: {
      resize: "body",
      resizeOnFullScreen: true,
    },
  },
};

export default config;
