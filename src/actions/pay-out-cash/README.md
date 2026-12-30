# payOutCash

Completes an order whose payouts are worth more than its purchases, by giving the customer the difference in cash.

**Action label:** a control whose press calls `payOutCash` carries `data-final-action="pay-out-cash"`.

Use it when the cart `total` is below 0 (see [addCustomPayout](../add-custom-payout/README.md)). The POS works out the amount, applies the company's cash rounding, checks the drawer, takes the cash off it and completes the order. The flow does no arithmetic: tell the staff member to hand over `cashPaid`.

It does not open the drawer. Call [openCashDrawer](../open-cash-drawer/README.md) as well.

## Parameters

| Field                       | Type     | Required | Description                                                                    |
| :-------------------------- | :------- | :------- | :----------------------------------------------------------------------------- |
| `checkoutFulfillmentTarget` | `string` | No       | Override the fulfillment state after the order completes, as on `cashPayment`. |

## Response

| Field          | Type              | Description                                                                                         |
| :------------- | :---------------- | :-------------------------------------------------------------------------------------------------- |
| `amountOwed`   | `number`          | What the order owed the customer, positive, in minor units.                                         |
| `cashPaid`     | `number`          | Cash to hand over, after rounding.                                                                  |
| `cashRounding` | `number`          | `cashPaid - amountOwed`. 0 when the company has no cash-rounding setting.                           |
| `order`        | `CFOrder \| null` | The completed order. `summary.total` is negative; the cash is a negative entry in `paymentMethods`. |
| `balance`      | `number`          | Expected cash in the drawer afterwards, in minor units.                                             |
| `timestamp`    | `string`          | ISO time of the action.                                                                             |

To show the rounded amount before paying, call [getCashRoundingAmount](../get-cash-rounding-amount/README.md) with `{ amount: -cart.total }`.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { cashPaid, order } = await command.payOutCash();
await command.openCashDrawer();
```

## Errors

The call rejects, no cash is recorded and the cart is left as it was:

- `NOTHING_TO_PAY_OUT: …` — the cart total is not below 0. Take a payment instead.
- `PAYOUT_ALREADY_PAID: …` — a ticket number on this order was paid out on another one since it was added. Take that line off.
- `NO_OPEN_SESSION: …` — the station has no open register session.
- `NOT_ENOUGH_CASH: …` — the drawer should hold less than the rounded amount. Add cash with [addCash](../add-cash/README.md), or have the customer choose more items.

## Notes

- Cash only: a payout is never paid to a card or a gift card.
- Works offline. The order and the ledger entry are saved on the station and synced when the connection is back.
- The ledger entry has its own type, `customer-payout`, in [getCashTransactions](../get-cash-transactions/README.md).
