# redeemGiftCard

Pays for the cart with a gift card. The server takes the amount from the card, then the host puts the payment
on the order as a `redeem` tender, the same one `redeemPayment` records.

Use this instead of writing a balance yourself and calling `redeemPayment`.

- **Connected:** the server debits the card first, and only if the balance covers the amount at that moment, so
  two connected tills cannot spend the same money.
- **Offline:** the host checks the till's own copy of the card, takes the payment and lowers its copy. The server
  applies the redemption when the order syncs. The response says `offline: true`. A card that was spent on
  another till meanwhile ends below zero; that is the cost of selling while offline, and the back office shows it.

A number may be typed with spaces or hyphens: an e-gift card's email shows its 16 digits in groups of four, and a
printed card may show hyphens. The host matches and stores numbers without them (`normalizeGiftCardNumber` in
`@final-commerce/common`), so `5062 0290 0107 7174`, `5062-0290-0107-7174` and `5062029001077174` are one card, and
the answer carries the number as stored.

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
    transactionId: string | null; // the server's ledger row; null when taken offline
    offline: boolean; // true when the server could not be reached and the till's copy was used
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

| `code`                     | When                                                                                                                                                                         | The card       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `invalid-card-number`      | Empty, not text, or longer than 64 characters.                                                                                                                               | untouched      |
| `no-cart`                  | There is nothing on the cart to pay for.                                                                                                                                     | untouched      |
| `invalid-amount`           | Not a positive whole number, more than is due, or nothing is due.                                                                                                            | untouched      |
| `not-found`                | No card has that number.                                                                                                                                                     | untouched      |
| `card-not-sold`            | The card was imported from a supplier's list and has not been sold yet (the till's copy says so when offline). Sell it with `addGiftCardLoad` first.                         | untouched      |
| `card-locked`              | The shop locked the card (lost or stolen, or a chargeback on the order that bought it). The till's copy says so when offline. Ask the shop to look at it in the back office. | untouched      |
| `insufficient-balance`     | The card holds less than the amount. `balance` says how much (the till's copy when offline).                                                                                 | untouched      |
| `reversal-needs-gift-card` | The order takes back a payout that was put on another card ([reversePayout](../reverse-payout/README.md)): this much must be paid with that card, named in `reason`.         | untouched      |
| `offline`                  | The server could not be reached and this till has no copy of the card.                                                                                                       | untouched      |
| `payment-failed`           | The card was debited but the payment is not on the order.                                                                                                                    | see `reversed` |
| `error`                    | Anything else; `reason` carries the host's message.                                                                                                                          | untouched      |

`payment-failed` is the one case to show staff plainly. With `reversed: true` the host already put the money back
on the card and it is safe to try again. With `reversed: false` the host could not confirm that, so the card may
be down by the amount while the order is unpaid: tell staff to check the card's balance before trying again.

## What the host takes care of

- **One key per redemption.** The debit on the server, any resend of it, its reversal and the payment on the order
  all carry the same key. The server applies a key once, so a redemption whose answer was lost is not taken twice,
  and one the server never saw is applied when the order arrives.
- **A failed tender.** If the payment cannot be added to the order after the debit, the host hands the debit back.
- **Who and where.** The staff member, station and outlet are recorded by the host. The flow never passes them.
- **Refunds and voids.** Money paid with this command goes back onto a gift card, and the host credits the card:
  the one that paid, or another number the refund names (`processPartialRefund`, recipe B). `voidOrder` on a
  part-paid order returns the deposit to its card. The flow credits nothing itself.
