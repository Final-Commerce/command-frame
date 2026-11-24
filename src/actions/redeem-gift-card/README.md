# redeemGiftCard

Pays for the cart with a gift card. The server takes the amount from the card, then the host puts the payment
on the order as a `redeem` tender, the same one `redeemPayment` records.

Use this instead of writing a balance yourself and calling `redeemPayment`: the server only debits a card whose
balance covers the amount at that moment, so two tills cannot spend the same money.

Redeeming **needs a connection**, the same rule as a card payment.

## Parameters

- `cardNumber` (string, required): as typed or scanned. The host trims it and otherwise matches it exactly.
- `amount` (number, optional): how much to pay with the card, in integer MINOR currency units. Omitted: the
  amount due on the cart. Less than the amount due is a partial payment; more is refused.
- `label` (string, optional): shown on the order's payment. Defaults to `"Gift card"`.
- `checkoutFulfillmentTarget` (string, optional): as on `redeemPayment`.

The host never lowers the amount to the card's balance. When the card holds less, the command refuses with
`insufficient-balance` and the balance, and the flow decides what to do: usually offer to pay that much with the
card and the rest another way.

## Response

```typescript
| {
    success: true;
    amount: number; // taken from the card and paid on the order
    card: { cardNumber: string; balance: number }; // the card after the redemption
    transactionId: string; // the server's ledger row
    order: CFOrder | null; // the order when the sale completed; null for a partial payment
    saleFinalized: boolean;
    remainingBalance: number; // still due on the cart
    timestamp: string;
  }
| {
    success: false;
    code: GiftCardRefusalCode;
    reason: string;
    balance?: number; // with insufficient-balance
    reversed?: boolean; // with payment-failed
    timestamp: string;
  }
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

let answer = await command.redeemGiftCard({ cardNumber });

if (!answer.success && answer.code === 'insufficient-balance' && answer.balance) {
  // The card holds less than is due: pay what it holds, then take the rest another way.
  answer = await command.redeemGiftCard({ cardNumber, amount: answer.balance });
}

if (answer.success) {
  if (answer.saleFinalized) showReceipt(answer.order);
  else showAmountDue(answer.remainingBalance);
} else {
  showMessage(answer.reason);
}
```

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                 | When                                                              | The card       |
| ---------------------- | ----------------------------------------------------------------- | -------------- |
| `invalid-card-number`  | Empty, not text, or longer than 64 characters.                    | untouched      |
| `no-cart`              | There is nothing on the cart to pay for.                          | untouched      |
| `invalid-amount`       | Not a positive whole number, more than is due, or nothing is due. | untouched      |
| `not-found`            | No card has that number.                                          | untouched      |
| `insufficient-balance` | The card holds less than the amount. `balance` says how much.     | untouched      |
| `offline`              | The device is offline or the server could not be reached.         | untouched      |
| `payment-failed`       | The card was debited but the payment is not on the order.         | see `reversed` |
| `error`                | Anything else; `reason` carries the host's message.               | untouched      |

`payment-failed` is the one case to show staff plainly. With `reversed: true` the host already put the money back
on the card and it is safe to try again. With `reversed: false` the host could not confirm that, so the card may
be down by the amount while the order is unpaid: tell staff to check the card's balance before trying again.

## What the host takes care of

- **A lost answer.** A redemption that gets no answer is sent again under the same key; the server applies a key
  once. If no answer ever comes, the host undoes the key before refusing.
- **A failed tender.** If the payment cannot be added to the order after the debit, the host hands the debit back.
- **Who and where.** The staff member, station and outlet are recorded by the host. The flow never passes them.
