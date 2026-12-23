# Example App for @final-commerce/command-frame

This is an example application demonstrating how to use the `@final-commerce/command-frame` library in a React + Vite application.

**Note:** This example is based on a standard Vite + React + TypeScript template, with the `@final-commerce/command-frame` library added to demonstrate its usage.

## Overview

This example app shows how to:

- Import and use the `command` API from the library
- Call actions on the parent window from within an iframe
- Handle responses and errors
- Display data received from parent window actions

## Getting Started

1. Navigate to the example directory:

```bash
cd example
```

2. Install dependencies:

```bash
npm install
```

The example’s `package.json` uses `"@final-commerce/command-frame": "file:.."` so it always resolves the **parent** `command-frame` package (run `npm run build` in the repo root after changing the library). For published versions only, you can switch to a semver range from npm instead.

3. Start the development server:

```bash
npm run dev
```

4. The app will be available at `http://localhost:5179` (or the port shown in the terminal)

## Using the Library

The example demonstrates using the `@final-commerce/command-frame` library:

```typescript
import { command } from '@final-commerce/command-frame';

// Call an action
const result = await command.exampleFunction({
  param1: 'value1',
  param2: 'value2',
  param3: 'value3',
});

// Get products
const products = await command.getProducts({});
// Sorted before paging, by name, sku, barcode, status or createdAt
await command.getProducts({ sort: { field: 'name' }, limit: 50, offset: 50 });
// POS only: inactive and draft products too (only active without query.status)
await command.getProducts({ query: { status: { $in: ['active', 'inactive', 'draft'] } }, sort: { field: 'status' } });
// Manage's product list filters: source and tax type
await command.getProducts({ query: { taxType: { $in: ['food'] } } });
// POS only: another outlet's catalogue, and what is sold out there
await command.getProducts({ outletId: 'outlet-456', unavailableAt: 'outlet-456' });

// Get customers (with pagination)
const customers = await command.getCustomers({
  offset: 0,
  limit: 100,
});

// Get categories
const categories = await command.getCategories({});

// Get product variants
const variants = await command.getProductVariants({
  productId: 'product-id-123',
});

// Add a custom sale
await command.addCustomSale({
  label: 'Service',
  price: 100,
  applyTaxes: true,
});

// Set product active, add discount, and add to cart
await command.setProductActive({
  variantId: 'variant-id-123',
});

await command.addProductDiscount({
  amount: 1000, // $10.00 in integer minor units
  isPercent: false,
  label: 'Discount',
});

await command.addProductToCart({
  quantity: 2,
});

// Add cart discount
await command.addCartDiscount({
  amount: 1000, // $10.00 in integer minor units
  isPercent: false,
  label: 'Cart Discount',
});

// Get current context/environment
const context = await command.getContext();
console.log('Current user:', context.userId);
console.log('Current company:', context.companyName);
console.log('Full user object:', context.user);
console.log('Full company object (without settings):', context.company);
console.log('Full station object:', context.station);
console.log('Full outlet object:', context.outlet);

// Active entity getters/setters
const activeCustomer = await command.getActiveCustomer();
await command.setActiveCustomer({ customerId: 'customer-123' });
const activeOutlet = await command.getActiveOutlet();
const activeStation = await command.getActiveStation();
const activeSession = await command.getActiveSession();
const activeUser = await command.getActiveUser();
await command.setActiveUser({ userId: 'user-123' });
const activeRefund = await command.getActiveRefund();
await command.setActiveRefund({ orderId: 'order-123' });

// Product Actions
await command.addProductNote({ note: 'Customer requested extra packaging' });
await command.addProductFee({ amount: 500, label: 'Service Fee', applyTaxes: true }); // minor units
await command.adjustInventory({ amount: '10', stockType: 'add' });

// Products (money in integer minor units)
const { product } = await command.saveProduct({
  fields: { name: 'House Blend Coffee', taxType: 'basic_food' }, // an active automatic tax type
  variants: {
    add: [
      {
        name: '250 g',
        price: 1299,
        manageStock: true,
        inventory: [{ outletId: 'outlet-123', stock: 24 }], // opening stock
        attributes: [{ name: 'Size', value: '250 g' }],
      },
      { name: '1 kg', price: 3999, manageStock: true, attributes: [{ name: 'Size', value: '1 kg' }] },
    ],
  },
});
await command.saveProduct({
  productId: product._id,
  fields: { name: 'House Blend', taxExceptions: [{ place: 'CA-QC', skip: ['CA-QC-QST'] }] },
  variants: { change: [{ _id: 'variant-123', changes: { price: 1399 } }] },
  outlets: ['outlet-123'], // sold only here
});
await command.getProductVisibility({ productId: product._id });
await command.deleteProduct({ productId: product._id });

// Variants
await command.getProductVariants({ productId: 'product-123' });
await command.saveProduct({
  productId: 'product-123',
  variants: {
    change: [
      { _id: 'variant-123', changes: { sku: 'NEW-SKU' } },
      { _id: 'variant-456', changes: { stockVariantId: 'variant-123' } }, // sells from variant-123's stock
    ],
  },
});
await command.previewVariants({
  selectedOptions: [{ name: 'Size', values: ['S', 'M'] }],
  defaults: { price: 2500, outletIds: [] },
});
const { changes } = await command.computeVariantChanges({ original: loadedVariants, edited: editedVariants });
await command.saveProduct({ productId: 'product-123', variants: { change: changes } });

// Stock
await command.getInventory({ productId: 'product-123' });
await command.adjustInventory({
  variantId: 'variant-123',
  amount: '12',
  stockType: 'add',
  specificAction: 'STOCK_RECEIVED',
});
await command.getStockHistory({ productId: 'product-123', limit: 20 });

// Product setup: unit, unitFamily, modifier, bookingRuleSet, bookingResource, category, attribute, customStockAction
const { record: milk } = await command.saveProductSetup({
  type: 'modifier',
  fields: { name: 'Milk', selectionType: 'single', choices: [{ name: 'Oat', price: 75 }] },
});
await command.saveProductSetup({ type: 'modifier', id: milk._id, fields: { name: 'Milk choice' } }); // edit
await command.saveProductSetup({ type: 'category', fields: { name: 'Hot Drinks' } });
await command.getProductSetup({ type: 'unit' }); // includes the units that ship with the platform
await command.deleteProductSetup({ type: 'modifier', id: milk._id });
// A company's own stock adjustment reason: create, rename, delete (list them with getCustomStockActions)
const { record: loan } = await command.saveProductSetup({
  type: 'customStockAction',
  fields: { name: 'Exhibition loan', baseAction: 'REMOVE' },
});
await command.saveProductSetup({ type: 'customStockAction', id: loan._id, fields: { name: 'Loan' } });
await command.deleteProductSetup({ type: 'customStockAction', id: loan._id });

// Order Actions
await command.addOrderNote({ note: 'Delivery by 3pm' });
await command.addCartFee({ amount: 500, label: 'Processing Fee' }); // minor units
await command.removeCartFee({ index: 0 });
await command.clearCart();
await command.parkOrder();
await command.resumeParkedOrder({ orderId: 'order-123' });
await command.deleteParkedOrder({ orderId: 'order-123' });
await command.voidOrder({ orderId: 'order-123', reason: 'Customer request' }); // pure void, or auto full-refund of captured legs

// Order management (delivery / pickup / kitchen flows)
await command.releaseFromCart(); // save the order as it is and free the terminal
await command.resumeOrder({ orderId: 'order-123' }); // any open order, parked or not
await command.setOrderType({ orderType: 'delivery' }); // live cart; pass orderId for another order
await command.setOrderMetadata({ orderId: 'order-123', metadata: { gateCode: '4512' } });
await command.assignOrderUser({ orderId: 'order-123', userId: 'driver-user-id' });
const { statuses } = await command.getOrderStatuses();
await command.setOrderStatus({ orderId: 'order-123', key: 'ready-for-driver' }); // may move fulfillment
const { orders } = await command.getOrders({
  orderType: 'delivery',
  customStatusKey: 'ready-for-driver',
  assignedUserId: null,
});
await command.recordExternalPayment({ label: 'Paid online' }); // payment taken outside the terminal

// All money values are integer MINOR currency units (1575 = $15.75).
// Tender `amount` is REQUIRED: below the balance due = partial payment (split leg).
const { cart } = await command.getCurrentCart();
const balanceDue = cart.amountToBeCharged ?? cart.total;

// Flow-owned cash tender: preview rounding, collect cash, get the change back.
const { roundedAmount } = await command.getCashRoundingAmount();
const cashResult = await command.cashPayment({ amount: balanceDue, tenderedAmount: 2000 });
console.log('Change due (minor units):', cashResult.change);

// A tip on any payment command (minor units, on top of amount): 0 = "no tip" (no prompt, nothing
// recorded); leave it out for the POS's own prompt. Read the settings to draw your own tip screen,
// and check `tip` in the response — a POS without tips on payment commands returns none.
const { enabled, presets } = await command.getTipSettings();
const cashWithTip = await command.cashPayment({ amount: balanceDue, tenderedAmount: 2000, tip: { amount: 300 } });
console.log('Tip recorded:', cashWithTip.tip ?? 'not supported by this POS');

await command.tapToPayPayment({ amount: balanceDue });
await command.terminalPayment({ amount: balanceDue, tip: { amount: 0 } }); // customer already declined
// One card button for any station: the POS picks a connected Bluetooth reader, then the cloud terminal, then Tap to Pay
const { reader } = await command.cardPayment({ amount: balanceDue });
await command.vendaraPayment({ amount: balanceDue });
await command.partialPayment({ amount: 2500, isPercent: false }); // minor units

// Hosted payment link (Adyen): texts/emails a link for what is left on the cart's order, or part of it.
// After a link the order is locked (no edits, no other till payment); resume it to send another link.
await command.createPaymentLink({ email: 'shopper@example.com' });
await command.createPaymentLink({ phone: '+15555550123', amount: 2500, holdOrder: true }); // parked on hold

// Extension / redeem / integration payments (Render host implements these; mocks when not in iframe)
await command.redeemPayment({ amount: 500, processor: 'giftCard', label: 'Gift card' }); // amount required (minor units)
await command.integrationPayment({
  // amount + emvData required
  amount: 4250,
  emvData: { brand: 'Visa', cardNumberLast4: '4242' }, // typed object; host maps to canonical EMV keys
  processor: 'Stripe',
});

// Refund Actions
await command.initiateRefund({ orderId: 'order-123' });

// Read-only: the engine's own per-source/order-level refund capacity — prefill refund UI from this, don't recompute it
const plan = await command.getRefundPlan({ orderId: 'order-123' });
console.log('Remaining refundable (minor units):', plan.remainingRefundable);

// Headless multi-tender partial refund with an explicit per-tender allocation (openUI: false required for legs)
await command.processPartialRefund({
  orderId: 'order-123',
  openUI: false,
  legs: [
    { transactionId: 'cash-txn-id', amount: 700 },
    { transactionId: 'card-txn-id', amount: 800, giftCard: { referenceId: 'GC1' } }, // mixed return onto a gift card
  ],
});

// Refund an already-captured payment onto a gift card/redeem tender (credit-first — credit the card before calling)
await command.redeemRefund({ orderId: 'order-123', amount: 2500, referenceId: 'GIFTCARD-456' });

// Time clock (read-only): shifts in the shop's local days, at most 400 days per call. Without the
// view_time_clock permission the signed-in user gets only their own shifts.
const { shifts } = await command.getTimeClockEntries({ from: '2026-11-16', to: '2026-11-29' });

// Customer Actions
await command.addCustomerNote({ customerId: 'customer-123', note: 'VIP customer' });
await command.removeCustomerNote({ noteId: 'note-id-from-customer-notes-array' });
await command.removeCustomerFromCart();

// System Actions
await command.goToStationHome();
await command.goToPage({ pageId: 'page-123' });
await command.openCashDrawer();

// Cash Drawer (amounts in integer minor units)
await command.addCash({ amount: 2500, note: 'Float top-up' });
await command.removeCash({ amount: 1000, note: 'Bank drop' });
await command.openCashDrawer({ log: true, note: 'Gave change' }); // opens and adds a line to the cash ledger
const { entries } = await command.getCashTransactions({ limit: 20 });
const { balance, openingAmount } = await command.getCashDrawerBalance();
const { policy } = await command.getCashDrawerSetting(); // 'everySale' | 'never' | null

// Expenses (saved by the server: needs a connection)
const { defaultCategories, ownCategories, paymentMethods } = await command.getExpenseOptions();
const { receipt } = await command.uploadExpenseReceipt({ base64, filename: 'gas.jpg' }); // optional
await command.recordExpense({
  spentOn: '2026-12-07',
  grossAmountMinor: 6437,
  defaultCategoryKey: defaultCategories[0].key,
  payee: 'Shell',
  paymentMethod: 'Cash',
  receiptIds: [receipt._id],
});

// Return requests on online orders (answered by the server: needs a connection)
const { returnRequests } = await command.getReturnRequests({ status: 'requested' });
await command.acceptReturnRequest({ id: returnRequests[0].id }); // does not refund: refund the order as usual
await command.declineReturnRequest({ id: returnRequests[1].id, reason: 'Past the 30 day return window' });

// Media (needs a connection): upload a file, then put its url in a product's images with saveProduct
const { url } = await command.uploadMedia({ base64, filename: 'photo.jpg', mimeType: 'image/jpeg' });

// Time Clock (always the signed-in employee)
const { status } = await command.getTimeClockStatus(); // 'out' | 'clocked-in' | 'on-break'
await command.clockIn();
await command.startBreak();
await command.endBreak();
await command.clockOut();
const { employees } = await command.getClockedInEmployees(); // everyone with an open shift
await command.openPopup({ popupId: 'popup-123' });
await command.showNotification({ message: 'Order completed!' });
await command.toggleSlideOut({ slideOutId: 'slideout-123' });
await command.showConfirmation({ message: 'Are you sure?' });
await command.authenticateUser({ roleIds: ['role-123'] });
await command.switchUser({ mode: 'dialog' });
await command.switchUser({ mode: 'role', roleIds: ['role-123'] });
await command.switchUser({ mode: 'specific', userId: 'user-123' });

// Integration Actions
await command.triggerWebhook({
  webhookUrl: 'https://example.com/webhook',
  payloadType: 'json',
});
await command.triggerZapierWebhook({
  triggerUrl: 'https://hooks.zapier.com/hooks/catch/123456/abcdef',
});
```

## Gift cards

The **Gift Cards** section of this app calls each of these, and **Gift card test flow →** is a small register built on them (both mocked when not in an iframe). All amounts are integer minor units; a refusal resolves `{ success: false, code, reason }`.

```typescript
// The sell screen: the company's amounts, then a card's current state.
const settings = await command.getGiftCardSettings(); // { presetAmounts, allowCustomAmount, maxAmount }
const looked = await command.getGiftCard({ cardNumber: '6032 1000 2000 3000' });
if (looked.success && looked.card.status === 'unsold' && looked.card.faceValue) {
  // A printed card not sold yet: it sells for exactly its face value.
}

// Sell or reload a card; the server credits it once the paid order reaches it.
await command.addGiftCardLoad({ cardNumber: '6032 1000 2000 3000', amount: settings.presetAmounts[0] });

// Sell an e-gift card; the server numbers it and emails it once the paid order reaches it.
await command.addEgiftCard({ amount: 5000, recipientEmail: 'friend@example.com', recipientName: 'Sam' });

// Pay with a gift card: refused with insufficient-balance (and the balance) rather than lowered.
const paid = await command.redeemGiftCard({ cardNumber: '6032 1000 2000 3000', amount: 2500 });

// On a published website, after startCheckout: pay with a card by number and PIN (never an amount).
const applied = await command.applyGiftCard({ cardNumber: '6032100020003000', pin: '123456' });
if (applied.success && applied.covered) await command.completeCheckout(); // gift cards pay it all
await command.removeGiftCard({ holdId: 'hold-1' }); // or with no holdId: every card
```

## Refunding redeem payments

Refunding a **redeem** payment is initiated by calling the **`redeemRefund`** command (see [redeemRefund](../src/actions/redeem-refund/README.md) in the main command-frame documentation). This supports refunding a redeem payment back onto a gift card when the extension credits the card first.

Plain refunds on redeem sources still fail by design (`REDEEM_REFUND_UNSUPPORTED`); use `redeemRefund` to refund onto a gift card instead.

Before prompting for an amount, call **[getRefundPlan](../src/actions/get-refund-plan/README.md)** (read-only) to get the order's own per-source caps and same-card `cardNumber` prefill — see the **Refunds** tab in this example app for a live panel, and [processPartialRefund](../src/actions/process-partial-refund/README.md) for the headless `legs`/mixed-gift-card-destination path.

## Testing in an Iframe

This app is designed to run inside an iframe. For production use, you'll typically need HTTPS and a publicly accessible URL. For local development and testing, you can use ngrok to expose your local server.

### Using ngrok (Recommended for Testing)

When testing iframe communication, you usually need:

- **HTTPS** (required for secure iframe communication)
- **Publicly accessible URL** (to embed in parent pages)

ngrok provides both by creating a secure tunnel to your local server.

1. **Install ngrok** (if not already installed):

   Download and install ngrok from https://ngrok.com/download

2. **Start the development server**:

   ```bash
   npm run dev
   ```

   Note the port number (usually `5179`)

3. **Start ngrok** in a separate terminal:

   ```bash
   ngrok http 5179
   ```

   (Replace `5179` with your actual port if different)

4. **Copy the HTTPS URL** from ngrok output:

   ```
   Forwarding  https://abc123.ngrok-free.app -> http://localhost:5179
   ```

5. **Use the ngrok URL** in your parent page:

   This example app is designed to work in an iframe element. Put the HTTPS URL from ngrok output to the iframe element settings page in your Build.

**Note:** The free ngrok URL changes each time you restart ngrok. For a stable URL, consider using ngrok's paid plan or setting up a custom domain.

## Debugging

Enable debug logging by setting the debug flag before importing:

```typescript
// In main.tsx, before any imports
(window as any).__POSTMESSAGE_DEBUG__ = true;
```

This will log all postMessage communication to the console.
