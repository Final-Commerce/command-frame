# addCustomPayout

Adds money given to the customer to the cart, such as a lottery prize or a bottle return. It is the mirror of [addCustomSale](../add-custom-sale/README.md): the cashier types a name, an amount for each and a quantity, and it is subtracted from the order. Nothing is set up in Manage.

**Action label:** a control whose press calls `addCustomPayout` carries `data-final-action="add-custom-payout"`.

The app draws the pop-up, as it does for a custom sale. A shortcut opens the same pop-up with the name and amount already filled in (Bottle return at $0.10). An app may also call this command on its own when its rules say a payout is due; the cash itself is still handed over by the cashier.

A payout is not a sale: it is never taxed, never discounted, and it does not count as revenue. It always comes off the bill first:

- **The bill is larger**: the customer pays the rest with any payment command.
- **Both are equal** (`cartTotal` is 0): complete the order with `cashPayment({ amount: 0 })`. No money moves.
- **The payout is larger** (`cartTotal` is below 0): the store owes the customer the difference, in cash. Complete the order with [payOutCash](../pay-out-cash/README.md). Every other payment command refuses it.

A cart may hold only payouts, with nothing bought.

## Parameters

| Field       | Type               | Required | Description                                                                                                           |
| :---------- | :----------------- | :------- | :-------------------------------------------------------------------------------------------------------------------- |
| `label`     | `string`           | Yes      | The name on the cart, receipt and reports. At most 100 characters.                                                    |
| `price`     | `number \| string` | Yes      | What the customer gets for **each** one: a **positive** integer in minor units (`1500` = $15.00, `10` = $0.10).       |
| `quantity`  | `number`           | No       | How many, such as bottles returned. A positive integer, 1 by default.                                                 |
| `reference` | `string`           | No       | The ticket number or another reference, typed or scanned. At most 100 characters. Shown on the receipt and in Manage. |

## Response

`Promise<AddCustomPayoutResponse>`: `success`, the line's `label`, `price`, `quantity` and `reference`, plus

| Field         | Type     | Description                                                                                                                                                                         |
| :------------ | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `externalId`  | `string` | Cart line id. Pass it to [editCustomPayout](../edit-custom-payout/README.md) to change the line, or to [removeNonRevenueItem](../remove-non-revenue-item/README.md) to take it off. |
| `payoutTotal` | `number` | All payouts now in the cart, positive, in minor units.                                                                                                                              |
| `cartTotal`   | `number` | The cart total now, in minor units. Below 0 = cash owed to the customer.                                                                                                            |
| `timestamp`   | `string` | ISO time of the action.                                                                                                                                                             |

The line is in `cart.nonRevenueItems` with `type: 'customer-payout'`, its `quantity`, and a **negative** `amount` for the whole line.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

// A lottery ticket worth $15.00
await command.addCustomPayout({ label: 'Lottery payout', price: 1500, reference: ticketNumber });

// 24 bottles at $0.10
const { cartTotal } = await command.addCustomPayout({ label: 'Bottle return', price: 10, quantity: 24 });
if (cartTotal < 0) await command.payOutCash();
```

## Errors

The call rejects and the cart is left as it was:

- `INVALID_PAYOUT: …` — a parameter is missing or not as described above.
- `PAYOUT_LIMIT_EXCEEDED: …` — the payouts on one order would be more than 600.00 in the order's currency.

## Notes

- Works offline.
- Reports show one line per name. Capital letters and extra spaces are ignored, but "Lotto" and "Lottery payout" are two names: prefer a shortcut with the name filled in.
- A completed payout cannot be refunded: refunds cover only what the customer bought. A wrong payout is corrected with a new order.

## Paid orders

Refused while the order in this cart has any payment on it, like every change to its items. Check `itemsLocked` from [`getCurrentCart`](../get-current-cart/README.md) to disable the control up front.
