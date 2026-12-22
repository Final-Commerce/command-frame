# getRefundPlan

**Read-only.** Returns the refund engine's own capacity math for an order —
per-source and order-level — so a flow can present accurate refund options
**without re-deriving the numbers client-side**. A flow that computes its own
per-tender caps will drift from the engine and get rejected at submit time;
query this instead.

**Action label:** a control whose press calls `getRefundPlan` carries `data-final-action="get-refund-plan"`.

## Parameters

`params?: GetRefundPlanParams`

| Parameter | Type                             | Required | Description                                                                                                                                                                                                                                    |
| --------- | -------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orderId` | `string`                         | No       | Order to inspect; defaults to the active order.                                                                                                                                                                                                |
| `items`   | `{ itemKey, quantity, type? }[]` | No       | The selection to allocate — the same array you pass to `processPartialRefund({ items })`. **Purely a read**: never stages the selection, so it is safe to call as the cashier ticks rows. Omit to use the selection already staged on the POS. |

## Response

`Promise<GetRefundPlanResponse>`

| Field                    | Type                    | Description                                                                                                                                              |
| ------------------------ | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `success`                | `boolean`               | Always `true` on a resolved order (throws otherwise).                                                                                                    |
| `orderId`                | `string`                | The order the plan was computed for.                                                                                                                     |
| `sources`                | `RefundPlanSource[]`    | One row per original captured tender on the order (refund legs excluded).                                                                                |
| `rows`                   | `RefundPlanRow[]?`      | Every row still refundable (lines, custom sales, cart fees, tips) with the money for refunding all of it. Render these; never read totals off the order. |
| `allocation`             | `RefundPlanAllocation?` | The engine's own split of the selection — submit-ready `legs`. Present when the call carries one, via `params.items` or a selection staged on the POS.   |
| `remainingRefundable`    | `number`                | Order-level remaining refundable (minor units), **non-revenue liability already excluded**.                                                              |
| `nonRefundableLiability` | `number`                | Non-refundable liability (gift-card loads etc., minor units).                                                                                            |
| `totalCaptured`          | `number`                | Total captured across the order (principal + tips, minor units).                                                                                         |
| `totalRefunded`          | `number`                | Total already refunded across the order (minor units).                                                                                                   |
| `timestamp`              | `string`                | ISO timestamp of the read.                                                                                                                               |

### `RefundPlanSource`

| Field                | Type       | Description                                                                                                                            |
| -------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `transactionId`      | `string`   | The source payment's transaction id — the key a refund leg draws against.                                                              |
| `paymentType`        | `string`   | `cash` / `card` / `redeem` / etc.                                                                                                      |
| `processor`          | `string?`  | Processor label, when the capture recorded one.                                                                                        |
| `capturedAmount`     | `number`   | Captured on this payment — **principal + captured tip** (minor units), matching the engine's capacity.                                 |
| `refundedAmount`     | `number`   | Already refunded against this source (minor units).                                                                                    |
| `maxRefundable`      | `number`   | Remaining refundable on this source (minor units) — the engine's own per-source cap.                                                   |
| `refundableToSource` | `boolean`  | `false` for a `redeem` source an extension owns (a plain refund to it hard-fails). `true` for a gift card taken with `redeemGiftCard`. |
| `cardNumber`         | `string?`  | For redeem sources: the card that paid, when the payment recorded it.                                                                  |
| `hostCredits`        | `boolean?` | `true` for a gift card taken with `redeemGiftCard`: the POS credits the card itself when the refund commits. Do not credit it first.   |

### `RefundPlanAllocation`

| Field       | Type                   | Description                                                                                                       |
| ----------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `budget`    | `number`               | What Σ `legs.amount` **must** equal. `min(itemTotal, Σ maxRefundable)` — on a full selection, the captured total. |
| `itemTotal` | `number`               | Goods value of the selection. **Display only** — never allocate against it.                                       |
| `rounding`  | `number`               | `budget − itemTotal`: the sale's cash rounding, returned to the tender that took it.                              |
| `legs`      | `RefundPlanLeg[]`      | One leg per source that receives money. Pass to `processPartialRefund` **unchanged**.                             |
| `breakdown` | `RefundPlanBreakdown?` | The selection's money per row (`rows`) and in total (`totals`). What the dialog's rows and footer show.           |

### `RefundPlanRow`

| Field                | Type                | Description                                                                 |
| -------------------- | ------------------- | --------------------------------------------------------------------------- |
| `type`               | `string`            | `product` / `customSale` / `fee` / `tip`.                                   |
| `itemKey`            | `string`            | The key `items[].itemKey` takes, here and in `processPartialRefund`.        |
| `label`              | `string`            | Line or fee name; `Tip` for a tip.                                          |
| `sku`, `attributes`  | `string?`           | Product lines, when recorded.                                               |
| `paymentType`        | `string?`           | Tip rows: the tender that took the tip.                                     |
| `quantity`           | `number`            | Quantity originally sold (`1` for fees and tips, which are all or nothing). |
| `refundableQuantity` | `number`            | Still refundable — the stepper's max.                                       |
| `amounts`            | `RefundPlanAmounts` | The money for refunding **all** of `refundableQuantity`.                    |

### `RefundPlanAmounts`

`subtotal − itemDiscount − cartDiscount + tax === total`, in minor units, already rounded.

| Field          | Type                  | Description                                             |
| -------------- | --------------------- | ------------------------------------------------------- |
| `subtotal`     | `number`              | Before discounts, tax excluded. For a tip row, the tip. |
| `itemDiscount` | `number`              | Per-item discounts (positive).                          |
| `cartDiscount` | `number`              | Cart discount share (positive).                         |
| `tax`          | `number`              | Tax. Zero for a tip.                                    |
| `taxes`        | `RefundPlanTaxLine[]` | `tax` per rate: `{ name, percentage?, amount }`.        |
| `total`        | `number`              | What the row refunds.                                   |

### `RefundPlanBreakdown`

| Field    | Type                      | Description                                                                                                    |
| -------- | ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `rows`   | `RefundPlanSelectedRow[]` | One per selected row: `{ type, itemKey, quantity, amounts }` for the selected quantity.                        |
| `totals` | `RefundPlanTotals`        | `{ items, discounts, fees, tax, tip, total }`; `items − discounts + fees + tax + tip === total === itemTotal`. |

### `RefundPlanLeg`

| Field                         | Type      | Description                                                                                                                                                                                                                           |
| ----------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `transactionId`               | `string`  | Source payment this leg draws from — the join key back to `sources`.                                                                                                                                                                  |
| `amount`                      | `number`  | Amount to return to that source (minor units). **Submit verbatim.**                                                                                                                                                                   |
| `paymentType`                 | `string`  | Copied from the source, for display grouping.                                                                                                                                                                                         |
| `requiresDestination`         | `boolean` | `true` for a `redeem` source an extension owns — the leg needs a destination tender (usually a gift card), credited **first**. `false` for a gift card taken with `redeemGiftCard`: the POS returns that money to the card that paid. |
| `requiresGiftCardDestination` | `boolean` | **Deprecated** — same value as `requiresDestination` under the old, gift-card-specific name.                                                                                                                                          |
| `payout`                      | `object?` | Cash legs only: `{ amount, rounding }` — what the drawer pays after the snap, and the signed delta.                                                                                                                                   |

## Render the allocation — do not compute one

`sources` tells you what each tender _can_ take; `allocation` tells you what
each tender _does_ take for the selection in play. A flow needs no arithmetic
between the two:

```typescript
// A flow that owns its refund UI holds the selection itself — pass it in.
// Re-read on every selection change; it stages nothing.
const items = [{ itemKey: 'cs-hh', quantity: 1 }];
const plan = await command.getRefundPlan({ orderId, items });

// UI: list plan.rows; show plan.allocation.breakdown for the selection and
// plan.allocation.legs (amount, payout) for the tenders — nothing derived.
// Submit: the SAME items, and the legs unchanged.
await command.processPartialRefund({
  orderId,
  items,
  openUI: false,
  legs: plan.allocation!.legs,
});
```

Driving the in-POS selection instead (no `items`):

```typescript
await command.selectAllRefundItems();
const plan = await command.getRefundPlan();
await command.processPartialRefund({ openUI: false, legs: plan.allocation!.legs });
```

### With gift cards, each leg goes home to its own card

`requiresDestination` marks the legs that cannot return to their source.
Each one needs `giftCard.referenceId`, and the right card is **that source's
own** `cardNumber` — per leg, not one card for the whole refund:

```typescript
const bySource = new Map(plan.sources.map((s) => [s.transactionId, s]));

const legs = plan.allocation!.legs.map((leg) => {
  const card = bySource.get(leg.transactionId)?.cardNumber;
  return leg.requiresDestination && card ? { ...leg, giftCard: { referenceId: card } } : leg;
});
```

An order paid with three gift cards therefore refunds three cards, each getting
back exactly what it paid. Stamping one `referenceId` on every leg pushes the
whole refund onto that single card — a real bug this field exists to prevent.
For a source marked `hostCredits: true` (a gift card taken with `redeemGiftCard`)
credit nothing: the POS credits the card itself once the refund is recorded, and
a leg with no `giftCard` returns the money to that source's `cardNumber`. For any
other redeem source, credit each card **before** submitting (credit-first), and
if the submit throws, reverse only the credits that attempt actually wrote. The full recipe, including
the no-gift-card case, is in `processPartialRefund`'s README under **Refund
recipes**.

`refundableToSource: false` on a redeem source is **not** a reason to hide
"refund to original payments" — it only means that leg needs a destination,
which `cardNumber` supplies. Falling back to one scanned card is for captures
that carry no `cardNumber` (pre-1.9.2), not the default.

Splitting `itemTotal` across the tenders yourself is the one thing this field
exists to prevent. On a cash-rounded sale `budget` exceeds `itemTotal` — the
till took the rounding, and it is owed back to the **cash** tender. A
proportional split spreads that difference over every tender instead, shaving
cents off gift-card legs that must be returned exactly as redeemed, and
`processPartialRefund` rejects it with `refund.legSumMismatch`.

## What each number means

- **`capturedAmount`** includes any captured tip on the tender, because the
  engine's per-source capacity does — a refund leg against a source can cover
  either its principal or its tip.
- **`maxRefundable`** is the exact per-source ceiling the mutating commands
  enforce: `capturedAmount − refundedAmount`. Allocate a refund across
  `sources` using these caps and the engine will accept it.
- **`remainingRefundable`** is the order-level ceiling a refund is **allowed**
  to move — it already carves out `nonRefundableLiability` (a gift-card load
  the customer paid for can never be handed back through a refund). It is
  **not** the same as `Σ maxRefundable`, which is the raw settlement figure.

## Query — never recompute

Read these numbers; do not reconstruct them from `order.summary` /
`order.paymentMethods` yourself. The engine's capacity accounting (prior
refunds netted per source, tips folded into capacity, non-revenue carved out)
is intricate and a client-side copy **will** drift.

## Same-card prefill via `cardNumber`

For a `redeem` source, `cardNumber` is the gift-card number pulled from that
capture's `emv` block (kaching ≥ 1.9.2). Use it to prefill "refund back to the
same card" without asking the cashier to retype it; when it's absent (older
capture), fall back to a manual input.

## These numbers are advisory reads

The values are a **point-in-time snapshot**. A concurrent refund on the same
order can change them between this read and your submit. The mutating command
(`processPartialRefund` / `redeemRefund`) **re-validates** capacity at commit
time and rejects an over-capacity request with `REFUND_AMOUNT_EXCEEDS_CAPACITY`
— so treat this plan as guidance for the UI, and always handle a rejection
from the mutating call.

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

const plan = await command.getRefundPlan({ orderId: '66b1c2d3e4f5a6b7c8d9e0f1' });

// With a selection in play, `plan.allocation.legs` is the answer — see
// "Render the allocation" above. The manual staging below is for a UI that
// lets the cashier choose the per-tender amounts: the caps are the per-row
// maximums, and the entered amounts must still total `allocation.budget`.
```

```typescript
// Prefill per-tender refund inputs straight from the engine's caps.
// A redeem source is only a valid leg when it carries a gift-card
// destination — skip sources the engine can't refund to directly
// (`refundableToSource: false`, i.e. redeem with no `cardNumber`)
// unless you collect a destination card from the cashier.
const legs = plan.sources
  .filter((s) => s.maxRefundable > 0)
  .filter((s) => s.refundableToSource || (s.paymentType === 'redeem' && s.cardNumber))
  .map((s) => ({
    transactionId: s.transactionId,
    amount: s.maxRefundable,
    // Same-card prefill for a gift-card tender.
    ...(s.paymentType === 'redeem' && s.cardNumber ? { giftCard: { referenceId: s.cardNumber } } : {}),
  }));

console.log(`Up to ${plan.remainingRefundable} refundable on this order.`);
```

## Errors

- **Invalid order ID**: throws `Order with ID {orderId} not found`.
- **No order selected and no `orderId`**: throws `No order selected. Please provide orderId.`

The demo mock (`mock.ts`) derives the rows from the mock order's payment
methods but, lacking a refund ledger and `emv` data, always reports
`refundedAmount`/`totalRefunded` of `0` and no `cardNumber` — shape only, not
real capacity.

## Composite lines (FT-83)

A composite line is refunded as ONE line by quantity, like any other: its `components[]` come along as sold, without the
component tax fields (`taxTableId`, `totalTax`, `taxes` — the refund's tax is on the line; B30), per ONE composite so
the refunded quantity multiplies them, and its modifier rows, `componentIndex` included, are prorated
like any modifier row. A single component cannot be addressed — there is no parameter for it.
