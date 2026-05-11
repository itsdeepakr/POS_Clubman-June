# RAKTIX Club User Manual

## App Purpose

RAKTIX Club is the member-facing club management app for onboarding, memberships, geo check-in, events, community discussions, QR passes, payments, preferences, and AI concierge support.

Use this app for club members, front-desk demos, membership teams, and community managers.

## Installing the APK

1. Copy the Club APK to the Android device.
2. Open the APK file on the device.
3. If Android blocks the install, allow installation from the current file manager or browser.
4. Complete installation and open **RAKTIX Club**.

APK location in this workspace:

```text
android-club/app/build/outputs/apk/debug/app-debug.apk
```

## First Launch and Onboarding

When the app opens for a new member, it starts the onboarding flow.

Onboarding steps:

1. Enter email.
2. Verify email using the demo code shown in the app.
3. Enter full name.
4. Choose an avatar.
5. Select privacy consents.
6. Choose a membership plan.
7. Select a payment method.
8. Complete demo checkout.

After onboarding, the member is taken to the Club home screen.

## Home Screen

The Home screen shows:

- Personal greeting
- Geo check-in card
- Points
- Badges
- Rank
- Upcoming events
- Club posts and achievements

## Geo Check-In

Use geo check-in to record a member visit.

### Check In

1. Open the Home screen.
2. Tap **Check me in**.
3. Allow location permission if prompted.
4. If the device is inside the configured geofence, the check-in is recorded.

A successful check-in adds points to the member account.

If real GPS coordinates are not configured, the app uses demo geofence behavior for testing.

## Events Calendar

Use **Events** to browse club events and RSVP.

### Filter Events

1. Open **Events**.
2. Choose a category such as Fitness, Tournament, Social, Workshop, or Kids.
3. Select **All** to view every event.

### RSVP to an Event

1. Open **Events**.
2. Tap an event.
3. Review event details such as time, location, duration, and capacity.
4. Tap **RSVP - Get QR Ticket**.

After RSVP, the app generates a QR ticket for the event.

### Cancel RSVP

1. Open the event details.
2. Tap **Cancel RSVP**.

If the RSVP deadline has passed, joining may be closed.

## Community

Use **Community** for member discussion, leaderboards, and badges.

Tabs:

- **Discussion**: member posts and replies.
- **Leaderboard**: points ranking.
- **Badges**: earned and locked achievement badges.

### Create a Post

1. Open **Community**.
2. Go to **Discussion**.
3. Tap the plus button.
4. Choose a topic.
5. Add a title and message.
6. Tap **Post**.

### Reply to a Post

1. Open **Community**.
2. Tap a post.
3. Type a reply.
4. Tap **Send**.

### Like a Post

1. Open **Community**.
2. Tap the heart icon on a post.

## Profile

Use **Profile** to manage membership, QR pass, payments, preferences, and privacy consent.

Profile shows:

- Member name and email
- Membership tier
- Points
- Current plan
- Days until expiry
- Payment history
- Preferences
- Privacy consent settings

## Smart Member QR Pass

Use the QR pass at front desk or for member verification.

### Show QR Pass

1. Open **Profile**.
2. Tap the QR icon on the member card.
3. Show the QR code to staff.
4. Tap **Close** when finished.

## Membership Renewal

Use renewal to extend the member plan in the demo flow.

### Renew Membership

1. Open **Profile**.
2. Tap **1-click renewal** or **Renew now**.
3. Select payment method: UPI, Card, Stripe, or PayPal.
4. Tap **Pay**.

The current APK uses demo checkout behavior and does not move real money.

## Preferences

Available preferences:

- Dark mode
- Larger text

### Change Preferences

1. Open **Profile**.
2. Scroll to **Preferences**.
3. Toggle the required setting.

## Privacy and Consent

Available consent toggles:

- Location tracking for geo check-in
- AI personalisation
- Marketing emails

### Change Consent

1. Open **Profile**.
2. Scroll to **Privacy & consents**.
3. Toggle the required consent.

## F&B and Bar Ordering Link

The Profile screen includes quick links for:

- **Order F&B**
- **Bar tab**

These links open the POS ordering area. In the current APK, this is a navigation-level connection. A full production integration should connect club member identity, member charges, loyalty points, and POS orders through backend records.

## Sign Out and Reset Demo

Use this option when preparing the app for another demo member.

1. Open **Profile**.
2. Tap **Sign out & reset demo**.
3. The app returns to onboarding on the next member flow.

## Data Sync

This app now supports Firebase-backed persistence when Firebase environment values are configured before building the APK.

If Firebase is not configured or the device is offline, the app continues with local device storage. Data stored only on the device can be lost if the app data is cleared.

## Troubleshooting

### App opens to onboarding again

- The member may have signed out or reset demo data.
- Device app data may have been cleared.
- Firebase may not be configured or reachable.

### Check-in fails

- Confirm location permission is allowed.
- Confirm GPS/location services are enabled.
- Confirm the club geofence has correct latitude, longitude, and radius.
- If outside the geofence, use the QR pass at front desk.

### RSVP QR does not appear

- Confirm the event was RSVP'd successfully.
- Reopen the event details.
- Check whether the RSVP deadline has closed.

### Payment history is empty

- Complete onboarding checkout or use membership renewal.
- The current checkout is demo-only.

### Community post does not appear on another device

- Confirm Firebase is configured in the build.
- Confirm the device has internet access.
- Confirm both devices use the same Firebase tenant/project.

## Current Production Notes

This APK is suitable for client preview and controlled testing. Before full commercial launch, configure production Firebase rules, member authentication, staff/admin roles, real payment gateway integration, push notifications, release signing, and a full POS-member billing integration.
