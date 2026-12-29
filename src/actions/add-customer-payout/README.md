# addCustomerPayout

Adds money given to the customer to the cart, such as a lottery prize or a bottle deposit.

**Action label:** a control whose press calls `addCustomerPayout` carries `data-final-action="add-customer-payout"`.

A store normally sets a payout up as a product (Manage › Products › "This is a payout") and it is added with
[addProductToCart](../add-product-to-cart/README.md#payout-products-ft-345), which makes the same line. Use this
command for a payout that is not a product.

A payout is not a sale: it is never taxed, never discounted, and it does not count as revenue. It always comes off the bill first:

- **The bill is larger**: the customer pays the rest with any payment command.
- **Both are equal** (`cartTotal` is 0): complete the order with `cashPayment({ amount: 0 })`. No money moves.
- **The payout is larger** (`cartTotal` is below 0): the store owes the customer the difference, in cash. Complete the order with [payOutCash](../pay-out-cash/README.md). Every other payment command refuses it.

A cart may hold only payouts, with nothing bought.

## Parameters

| Field       | Type                                          | Required | Description                                                                                                   |
| :---------- | :-------------------------------------------- | :------- | :------------------------------------------------------------------------------------------------------------ |
| `category`  | `'lottery' \| 'container-deposit' \| 'other'` | Yes      | What the payout is for. Reports group by it, whatever the button is called.                                   |
| `label`     | `string`                                      | Yes      | The name on the cart, receipt and reports. At most 100 characters.                                            |
| `amount`    | `number`                                      | Yes      | What the customer gets: a **positive** whole number of minor units (`1500` = $15.00). For a count, the total. |
| `quantity`  | `number`                                      | No       | How many, such as bottles returned. A whole number above 0.                                                   |
| `reference` | `string`                                      | No       | The ticket number or another reference, typed or scanned. At most 100 characters.                             |

## Response

`Promise<AddCustomerPayoutResponse>`: the request's values, plus

| Field         | Type     | Description                                                                                                 |
| :------------ | :------- | :---------------------------------------------------------------------------------------------------------- |
| `externalId`  | `string` | Cart line id. Pass it to [removeNonRevenueItem](../remove-non-revenue-item/README.md) to take it off again. |
| `payoutTotal` | `number` | All payouts now in the cart, positive, in minor units.                                                      |
| `cartTotal`   | `number` | The cart total now, in minor units. Below 0 = cash owed to the customer.                                    |
| `timestamp`   | `string` | ISO time of the action.                                                                                     |

The line is in `cart.nonRevenueItems` with `type: 'customer-payout'` and a **negative** `amount`.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

// A lottery ticket worth $15.00
await command.addCustomerPayout({
  category: 'lottery',
  label: 'Lottery payout',
  amount: 1500,
  reference: ticketNumber,
});

// 24 bottles at $0.10
const { cartTotal } = await command.addCustomerPayout({
  category: 'container-deposit',
  label: 'Bottle return',
  amount: 24 * 10,
  quantity: 24,
});
if (cartTotal < 0) await command.payOutCash();
```

## Errors

The call rejects and the cart is left as it was:

- `INVALID_PAYOUT: …` — a parameter is missing or not as described above.
- `PAYOUT_LIMIT_EXCEEDED: …` — the payouts on one order would be more than 600.00 in the order's currency.

## Notes

- Works offline.
- A completed payout cannot be refunded: refunds cover only what the customer bought. A wrong payout is corrected with a new order.

## Paid orders

Refused while the order in this cart has any payment on it, like every change to its items. Check `itemsLocked` from [`getCurrentCart`](../get-current-cart/README.md) to disable the control up front.
