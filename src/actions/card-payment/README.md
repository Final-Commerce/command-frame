# cardPayment

Takes a card payment for the current cart on whichever card reader the station has, so a flow needs one card button instead of one per reader.

**Action label:** a control whose press calls `cardPayment` carries `data-final-action="card-payment"`.

The POS looks for a reader in this order and uses the first one it finds, the same order Quick Charge uses in station home:

1. A Bluetooth reader that is connected right now
2. The cloud terminal paired with the station
3. Tap to Pay on the device, when the device supports it

If there is none, the command throws and no payment is started. To force one reader, use [terminalPayment](../terminal-payment/README.md) or [tapToPayPayment](../tap-to-pay-payment/README.md) instead.

## Parameters

`params?: CardPaymentParams`

| Parameter                   | Type     | Required | Description                                                                                                                                                                                                                                    |
| :-------------------------- | :------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `amount`                    | `number` | `true`   | Integer minor units. Below the balance due is a partial payment (fixed split leg); above it is an error. May be omitted only on a $0 balance.                                                                                                  |
| `tip`                       | `object` | `false`  | A tip collected in your UI before the card is presented: `{ amount, tipTo? }` ([`CFPaymentTip`](../../types/README.md#cfpaymenttip)), as on `terminalPayment`. Added to the card charge on top of `amount`; replaces the POS's own tip prompt. |
| `checkoutFulfillmentTarget` | `string` | `false`  | Overrides the fulfillment state the order lands in on full payment. Invalid values throw. Omitted: the same default as the other payment commands.                                                                                             |

## Response

`Promise<CardPaymentResponse>`: the [terminalPayment](../terminal-payment/README.md) response plus `reader`.

| Field              | Type                                   | Description                                                                           |
| :----------------- | :------------------------------------- | :------------------------------------------------------------------------------------ |
| `success`          | `boolean`                              | Always `true`. A failed payment rejects the promise.                                  |
| `reader`           | `'bluetooth' \| 'cloud' \| 'tapToPay'` | The reader that took the payment.                                                     |
| `amount`           | `number \| null`                       | The payment amount, in integer minor units. Excludes the tip.                         |
| `tip`              | `number`                               | Tip recorded on this payment, integer minor units; `0` when none.                     |
| `paymentType`      | `string`                               | `'terminal'` for a Bluetooth reader or cloud terminal, `'tapToPay'` for Tap to Pay.   |
| `order`            | `ActiveOrder \| null`                  | The order after payment. `null` on a split-payment leg that does not finish the sale. |
| `change`           | `number`                               | Always `0` for card payments.                                                         |
| `cashRounding`     | `number`                               | Always `0` for card payments.                                                         |
| `saleFinalized`    | `boolean`                              | `true` only when this payment finished the sale.                                      |
| `remainingBalance` | `number`                               | Balance still due after this payment, integer minor units.                            |
| `timestamp`        | `string`                               | ISO date string of when the action occurred.                                          |

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

try {
  const { reader, saleFinalized } = await command.cardPayment({ amount: 2550 }); // $25.50
  console.log(`Paid on ${reader}`, saleFinalized);
} catch (error) {
  // No reader, declined card, cancelled payment...
  console.error('Card payment failed:', error);
}
```

## Notes

- The reader is picked each time the command is called, so a Bluetooth reader that drops out mid-shift falls back to the cloud terminal on the next payment.
- Tap to Pay comes last so it never takes a payment away from a reader on the counter.
- Tips, split payments and events behave exactly as they do for the reader that was picked.

## Error Handling

Every failure **rejects the returned promise**.

- No reader of any kind: throws `CARD_READER_NOT_FOUND: ...`. Nothing was charged.
- Everything the picked reader's own command can throw (empty cart, bad `amount`, declined card, `Payment cancelled`). Amount errors carry that command's name, for example `terminalPayment: amount is required (integer minor currency units)`.
