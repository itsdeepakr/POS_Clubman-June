# RAKTIX POS User Manual

## App Purpose

RAKTIX POS is the restaurant operations app for billing, kitchen order management, menu control, inventory, customer CRM, reports, subscriptions, settings, and AI-assisted operational insights.

Use this app for restaurant staff, cashiers, managers, kitchen teams, and owners.

## Installing the APK

1. Copy the POS APK to the Android device.
2. Open the APK file on the device.
3. If Android blocks the install, allow installation from the current file manager or browser.
4. Complete installation and open **RAKTIX POS**.

APK location in this workspace:

```text
android-pos/app/build/outputs/apk/debug/app-debug.apk
```

## First Launch

When the app opens, it lands directly in the POS workspace. The left sidebar is the main navigation area.

Main sections:

- Dashboard
- POS Billing
- Kitchen
- Menu
- Inventory
- CRM
- Reports
- AI Copilot
- Subscription
- Settings

## POS Billing

Use **POS Billing** to create orders and send kitchen tickets.

### Create an Order

1. Open **POS Billing**.
2. Select the order type: **Dine-in**, **Takeaway**, or **Delivery**.
3. For dine-in, choose the table number.
4. Search or filter menu items by category.
5. Tap menu items to add them to the cart.
6. Adjust item quantity with the plus and minus buttons.
7. Review subtotal, GST, and total.
8. Tap **Send to Kitchen**.

The order appears in the active order strip and in the Kitchen Display.

### Clear a Cart

1. Open the current cart.
2. Tap **Clear**.
3. The selected table and order type remain, but cart items are removed.

### Bill and Settle an Order

1. Select an active order from the bottom active order strip.
2. Review the bill items and GST total.
3. Choose payment method: **Cash**, **UPI**, or **Card**.
4. The order is marked as paid and appears in reports.

## Kitchen Display

Use **Kitchen** for live kitchen tickets.

Ticket statuses:

- **Cooking**: order sent from POS and waiting in kitchen.
- **Ready**: kitchen has prepared the order.
- **Served**: order is handed over or served.

### Advance an Order

1. Open **Kitchen**.
2. Tap **Mark Ready** when preparation is complete.
3. Tap **Mark Served** after the order is delivered.

Orders older than the expected threshold are highlighted as urgent.

## Menu Management

Use **Menu** to manage restaurant items.

### Add a Menu Item

1. Open **Menu**.
2. Tap **New Item**.
3. Enter item name, category, emoji, price, cost, and vegetarian status.
4. Tap **Save**.

### Edit a Menu Item

1. Open **Menu**.
2. Tap the edit icon on an item.
3. Change the required details.
4. Tap **Save**.

### Disable an Item Temporarily

1. Open **Menu**.
2. Find the item.
3. Turn off **Available**.

Unavailable items do not appear for POS ordering.

### Delete a Menu Item

1. Open **Menu**.
2. Tap the delete icon.
3. Confirm deletion.

## Inventory

Use **Inventory** to view stock, low-stock alerts, item cost, and stock value.

### Restock an Item

1. Open **Inventory**.
2. Find the inventory item.
3. Tap **Restock**.
4. Enter the received quantity.
5. Tap **Confirm**.

Low-stock items are shown in the reorder alert area.

## Customer CRM

Use **CRM** to manage customer records and loyalty information.

Customer records show:

- Name
- Phone number
- Tier
- Visits
- Spend
- Points

### Add a Customer

1. Open **CRM**.
2. Tap **Add Customer**.
3. Enter name and phone number.
4. Tap **Add Customer**.

## Reports and Analytics

Use **Reports** to track business performance.

Available views:

- Total revenue
- Bills settled
- Average bill value
- Items sold
- Revenue for the last 7 days
- Payment mix by Cash, UPI, and Card
- Sales by category

Reports are calculated from paid orders.

## AI Copilot

Use **AI Copilot** for operational suggestions and quick insights. The current version provides app-based recommendations from available POS data.

Example uses:

- Review sales trends.
- Identify menu performance.
- Look for margin and inventory suggestions.

## Subscription

Use **Subscription** to review plans and simulated checkout options. The current APK uses demo checkout behavior and does not move real money.

## Settings

Use **Settings** to adjust restaurant-level demo settings and reset local app data when needed.

## Data Sync

This app now supports Firebase-backed persistence when Firebase environment values are configured before building the APK.

If Firebase is not configured or the device is offline, the app continues with local device storage. Data stored only on the device can be lost if the app data is cleared.

## Troubleshooting

### App installs but does not open

- Confirm the APK finished installing successfully.
- Restart the device and try again.
- Reinstall the latest APK build.

### Orders are not appearing in Kitchen

- Make sure the cart has at least one item.
- Tap **Send to Kitchen** after selecting table/order type.
- Open **Kitchen** and check live tickets.

### Menu item is missing from POS Billing

- Open **Menu**.
- Confirm the item is marked **Available**.
- Confirm it matches the active category/search filters.

### Reports look empty

- Reports only count paid orders.
- Create an order, open its bill, and settle it by Cash, UPI, or Card.

### Data is not shared across devices

- Confirm Firebase is configured in the build.
- Confirm the device has internet access.
- Confirm the same Firebase tenant/project is used by all devices.

## Current Production Notes

This APK is suitable for client preview and controlled testing. Before full commercial launch, configure production Firebase rules, user authentication, restaurant roles, payment gateway integration, backups, and release signing.
