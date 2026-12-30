# reversePayout

Takes back a payout made by mistake: the wrong amount was typed, or it should not have been paid at all. The customer gives the money back on the order in the cart.

**Action label:** a control whose press calls `reversePayout` carries `data-final-action="reverse-payout"`.

It adds a line for the whole payout with the opposite sign, so the cart total goes **up** by what was paid. Like the payout, it is not a sale and never taxed. The customer pays it with any payment command, together with whatever else is in the cart.

To correct an amount, reverse the payout and add the right one. A $50.00 payout that should have been $15.00: reverse it, add $15.00 with [addCustomPayout](../add-custom-payout/README.md), and the customer gives back $35.00. The same ticket number is accepted, because the first payout is taken back on the same order.

## Parameters

| Field        | Type     | Required | Description                                                                 |
| :----------- | :------- | :------- | :-------------------------------------------------------------------------- |
| `orderId`    | `string` | Yes      | The order that paid it out.                                                 |
| `externalId` | `string` | Yes      | The payout line on that order: its `externalId` in `order.nonRevenueItems`. |

## Response

`Promise<ReversePayoutResponse>`: `success`, the payout's `label`, `quantity` and `reference`, plus

| Field         | Type     | Description                                                                                                           |
| :------------ | :------- | :-------------------------------------------------------------------------------------------------------------------- |
| `externalId`  | `string` | Cart line id of the reversal. Pass it to [removeNonRevenueItem](../remove-non-revenue-item/README.md) to take it off. |
| `amount`      | `number` | What the customer gives back, positive, in minor units.                                                               |
| `payoutTotal` | `number` | All payouts in the cart less the reversals, in minor units. Below 0 when more is taken back than given.               |
| `cartTotal`   | `number` | The cart total now, in minor units.                                                                                   |
| `timestamp`   | `string` | ISO time of the action.                                                                                               |

The line is in `cart.nonRevenueItems` with `type: 'customer-payout'`, a **positive** `amount`, and `reversedOrderId` and `reversedPayoutId` naming the payout it takes back. Its `label` is the payout's own: show it as reversed when `reversedPayoutId` is set.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const payout = order.nonRevenueItems?.find((line) => line.type === 'customer-payout' && Number(line.amount) < 0);
if (payout) {
  await command.reversePayout({ orderId: order._id, externalId: payout.externalId });
  // Optional: the right amount, on the same ticket
  await command.addCustomPayout({ label: 'Lottery payout', price: 1500, reference: payout.reference });
}
```

## Errors

The call rejects and the cart is left as it was:

- `INVALID_PAYOUT: …` — the line is not a payout on that order, or the order never paid it out (parked, unpaid, partly paid or voided).
- `PAYOUT_ALREADY_REVERSED: …` — it was given back before, or is already in this cart. The text names that order: show it to the cashier.

## Notes

- The whole line comes back, never a part of it. The line cannot be edited, only removed.
- It is checked again when the order is paid, so any payment command can refuse with `PAYOUT_ALREADY_REVERSED` too.
- The ticket number can be paid out again once the customer has paid the reversal in full.
- A payout that was put on a gift card stays on the card: the customer gives the money back like any other, and may use that gift card to do it.
- Reports subtract it from the payouts, under the same name, on the day it is given back.
- Works offline. It reads the orders on this station, so a reversal made on another station that has not synced yet cannot be seen.

## Paid orders

Refused while the order in this cart has any payment on it, like every change to its items. Check `itemsLocked` from [`getCurrentCart`](../get-current-cart/README.md) to disable the control up front.
