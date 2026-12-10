# cashPayment

Pays (part of) the current cart with cash. All amounts are **integer MINOR
currency units** (e.g. `1575` = $15.75 — see `getContext().minorUnits`).

**Action label:** a control whose press calls `cashPayment` carries `data-final-action="cash-payment"`.

The flow owns the tender UI: preview the cash-rounded total with
[`getCashRoundingAmount`](../get-cash-rounding-amount/README.md), collect the
cash from the customer, and pass it as `tenderedAmount` — the response's
`change` tells you what to hand back (it accounts for cash rounding).

A cash tip ("keep the change") goes in `tip`. It is recorded on top of
`amount` and stored on the payment like a card tip, so tip reports and
tip-outs see it.

## Parameters

`params: CashPaymentParams`

| Parameter                   | Type      | Required | Description                                                                                                                                                                                                                                                                                                   |
| :-------------------------- | :-------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `amount`                    | `number`  | `true`\* | Amount to pay with this tender (minor units). Must be a positive integer. Less than the balance due → partial payment (fixed split leg). Equal → full payment. More → error.                                                                                                                                  |
| `tenderedAmount`            | `number`  | `false`  | Cash handed over by the customer (minor units). Must cover the (cash-rounded) charge; the POS computes `change` and skips its own modal.                                                                                                                                                                      |
| `openChangeCalculator`      | `boolean` | `false`  | **@deprecated** — legacy POS-owned change calculator. Use `tenderedAmount` instead.                                                                                                                                                                                                                           |
| `tip`                       | `object`  | `false`  | A cash tip collected in your UI: `{ amount, tipTo? }` ([`CFPaymentTip`](../../types/README.md#cfpaymenttip)). `amount` is 0 ("no tip": the POS does not ask again and records none) or positive integer minor units, recorded on top of `amount` (never toward the balance). `tipTo` defaults to the cashier. |
| `checkoutFulfillmentTarget` | `string`  | `false`  | Override the fulfillment state after full payment. Must be a valid fulfillment state — an invalid value throws before the payment is attempted.                                                                                                                                                               |

\* Optional (and may be `0`) when the cart already nets to a `$0` balance due
(e.g. fully discounted) — a negative `amount` is still rejected in that case.

## Response

`Promise<CashPaymentResponse>`

| Field                  | Type                  | Description                                                                                                       |
| :--------------------- | :-------------------- | :---------------------------------------------------------------------------------------------------------------- |
| `success`              | `boolean`             | Always `true` — a failed payment rejects the promise instead of resolving `false` (see Error Handling).           |
| `amount`               | `number`              | The amount paid with this tender (minor units). Excludes the tip.                                                 |
| `tip`                  | `number`              | Tip recorded on top (minor units); `0` when none.                                                                 |
| `change`               | `number`              | Change due back (minor units). Display this — it accounts for cash rounding and the tip.                          |
| `tenderedAmount`       | `number?`             | Echo of the tendered cash when provided.                                                                          |
| `cashRounding`         | `number`              | Signed rounding delta applied to the charge (minor units); `0` without a setting.                                 |
| `openChangeCalculator` | `boolean`             | **@deprecated** mirror of the request flag.                                                                       |
| `paymentType`          | `string`              | `'cash'`.                                                                                                         |
| `order`                | `ActiveOrder \| null` | The created/updated order. Null on a partial leg that didn't complete the sale.                                   |
| `saleFinalized`        | `boolean`             | `true` only when this tender fully completed the sale (the only or final leg); `false` on a still-open split leg. |
| `remainingBalance`     | `number`              | Balance still due after this tender (minor units); `0` once the sale is finalized.                                |
| `timestamp`            | `string`              | ISO date string.                                                                                                  |

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

// 1. Preview the cash-rounded total for the cart:
const { roundedAmount } = await command.getCashRoundingAmount();

// 2. Collect cash in YOUR UI, then pay:
const result = await command.cashPayment({
  amount: roundedAmount, // minor units; or the cart balance — the POS rounds either way
  tenderedAmount: 2000, // $20.00 handed over
});
console.log(`Change due (minor units): ${result.change}`);

// Partial payment: pay $10.00 of a larger balance (enters split-payment mode):
await command.cashPayment({ amount: 1000, tenderedAmount: 1000 });
```

### Keep the change

The tip is whatever the customer leaves out of the cash they handed over,
measured against the **rounded** total. `amount` stays the balance due; the
POS rounds it.

```typescript
// The bill is $47.38 and rounds to $47.40. The customer hands over $60.00.
const { amount, roundedAmount } = await command.getCashRoundingAmount(); // 4738, 4740
const tendered = 6000;

// "Keep the change": the whole difference is the tip, nothing comes back.
const kept = await command.cashPayment({
  amount,
  tenderedAmount: tendered,
  tip: { amount: tendered - roundedAmount }, // 1260
});
console.log(kept.tip, kept.change); // 1260, 0

// "Make it fifty-five": a $7.60 tip, $5.00 back.
await command.cashPayment({ amount, tenderedAmount: tendered, tip: { amount: 760 } });
```

## Notes

- Requires the cart to have items.
- `amount` is required and must be a positive integer whenever the balance due
  is greater than `$0`. An amount below the balance due automatically enters a
  fixed split-payment leg — no separate `partialPayment` call needed.
- On a cart that already nets to a `$0` balance due (fully discounted),
  `amount` is optional and treated as `0`; no split leg is entered.
- With `tenderedAmount` the POS never opens its own change UI; without it (and
  without the deprecated flag) cash is taken as exact tender.
- Insufficient `tenderedAmount` (below the rounded charge) fails the payment.
- With a `tip`, the bill and the tip are rounded TOGETHER: the charge is
  `amount + tip` rounded once, and the tip itself stays exact on the payment
  (whatever the rounding moves comes off or onto the bill). `tenderedAmount`
  must cover that charge, and `change` is what is left. Bill 47.38 + tip 1.01
  collects 48.40, not 48.41 — use `change` (or `cashRounding`) rather than
  working change out yourself.
- A host older than tips on payment commands ignores `tip` and returns no `tip`
  field: check `response.tip` before telling the customer their tip was taken.
- A `tip` cannot be combined with the deprecated `openChangeCalculator` (without
  `tenderedAmount`): that calculator works the change out from the cart alone and
  would hand the tip back as change. The call is refused — send `tenderedAmount`.
- The response's `tip` is the tip RECORDED on this payment, read back from the
  saved order — not an echo of what you sent.
- A `tip` skips the POS's own tip prompt and is recorded even when tips are
  switched off for the company. It is stored on the payment exactly like a
  card tip (`paymentMethods[].tip`), beside `amount`, never inside it.
- On a split payment the tip belongs to the leg it was paid on and does not
  reduce the remaining balance.
- If the deprecated change-calculator modal is cancelled, the promise resolves
  normally (`success: true`, `order: null`, `saleFinalized: false`) rather
  than rejecting — check `saleFinalized`/`order`, not just for a thrown error.

## Events

- Publishes a `payment-done` event on the `payments` topic when this tender
  fully completes the sale (`saleFinalized: true` — a single-tender payment or
  the final leg of a split): `{ payment, order, amount }`, where `payment` is
  the order's last captured payment-method entry, `order` is the completed
  order, and `amount` is that payment's captured amount as a string (minor
  units). Not published for a mid-flight split leg.

## Error Handling

Every failure below **rejects the returned promise** — the handler never
resolves with `success: false`.

- Cart is empty.
- `amount` is missing, not a positive integer, or exceeds the balance due (on
  a cart that already nets to a `$0` balance, `amount` is optional but a
  negative value still throws).
- `checkoutFulfillmentTarget` is set to a value that isn't a valid fulfillment
  state.
- `tenderedAmount` is below the (rounded) charge plus the tip.
- `tip.amount` is not 0 or a positive integer.
