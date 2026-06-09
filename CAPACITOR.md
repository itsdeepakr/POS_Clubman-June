# Shipping RAKTIX as a native app (iOS / Android)

The web app runs as-is in mobile Safari and Chrome. To submit native
binaries to the App Store and Play Store, wrap the production build with
[Capacitor](https://capacitorjs.com).

## One-time setup (run locally — these steps need Xcode / Android Studio)

```bash
# 1. install the Capacitor toolchain
bun add -d @capacitor/core @capacitor/cli \
            @capacitor/ios @capacitor/android \
            @capacitor/geolocation @capacitor/push-notifications \
            @capacitor/splash-screen

# 2. point Capacitor at the Vite build output
npx cap init "Raktix" "in.raktix.app" --web-dir=dist  # config already committed at capacitor.config.ts

# 3. add the native projects
npx cap add ios
npx cap add android
```

## Every release

```bash
bun run build          # produces dist/
npx cap sync           # copies dist/ + plugins into ios/ and android/
npx cap open ios       # opens Xcode
npx cap open android   # opens Android Studio
```

## Native capabilities mapped to Lovable spec

| Spec ask                          | Capacitor plugin                                                                                              | Notes                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| True **background** geofencing    | `@capacitor/geolocation` (foreground) + a community plugin like `@capacitor-community/background-geolocation` | The web build uses foreground `navigator.geolocation` as a graceful fallback. |
| **Push** alerts for forum replies | `@capacitor/push-notifications` (FCM + APNs)                                                                  | Hook into your existing Lovable Cloud Edge Function or backend.               |
| **NFC** member pass               | `@capgo/capacitor-nfc` (community)                                                                            | Web NFC works on Android Chrome only; native plugin covers iOS.               |
| Apple / Google **wallet pass**    | `pkpass` files (iOS) and `Google Wallet REST API` (Android)                                                   | Generate server-side; deep-link from the Profile screen.                      |
| **Crash reporting**               | `@capacitor-community/firebase-crashlytics` or Sentry                                                         | Add `Sentry.init` in `src/main` for the web side.                             |

## App Store metadata checklist

- iOS `Info.plist`
  - `NSLocationWhenInUseUsageDescription` — "Used to auto check-in when you arrive at the club."
  - `NSLocationAlwaysAndWhenInUseUsageDescription` — "Lets us check you in even when the app is in the background."
  - `NSCameraUsageDescription` — "Used to scan event QR tickets at the front desk."
- Android `AndroidManifest.xml`
  - `ACCESS_FINE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`, `POST_NOTIFICATIONS`, `CAMERA`.
- App icons: replace `ios/App/App/Assets.xcassets/AppIcon.appiconset` and `android/app/src/main/res/mipmap-*/`. The brand mark is the crimson `R` in the existing landing nav.

## Privacy & compliance

`/club/profile` already exposes consent toggles for **location**, **AI personalisation**, and **marketing**. Mirror these in the App Store Privacy questionnaire and the Play Data Safety form.
