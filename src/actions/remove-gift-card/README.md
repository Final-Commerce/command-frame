# removeGiftCard

Takes a gift card off a website order that [`applyGiftCard`](../apply-gift-card/README.md) put on it. The card's
money was only held, so all of it goes back to the card.

The server then makes the payment form again for the new amount, and the runtime swaps the card fields on the
page for the new ones. If the order was covered by gift cards and no longer is, the card fields come back: they
go into the container `startCheckout` was given, so that element has to be on the page.

Available only on a published website (the storefront channel).

## Parameters

- `holdId` (string, optional): the card to take off, from `giftCards[].holdId`. Left out, every gift card on the
  order is taken off.

## Response

```typescript
| {
    success: true;
    giftCards: { holdId: string; last4: string; amount: number }[]; // the gift cards still on the order
    giftCardTotal: number;
    amountDue: number; // what is left to pay by card
    covered: boolean;
    paymentStatus: 'ready' | 'unavailable' | 'covered';
    timestamp: string;
  }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

All money is in integer MINOR currency units. The fields mean what they mean on `applyGiftCard`.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const answer = await command.removeGiftCard({ holdId: card.holdId });
if (!answer.success) {
  showGiftCardMessage(answer.reason);
  return;
}
showAppliedCards(answer.giftCards);
showAmountToPay(answer.amountDue);
setCardFormVisible(!answer.covered);
setPlaceOrderButtonVisible(answer.covered);
```

See [how a checkout page uses these](../apply-gift-card/README.md#how-a-checkout-page-uses-these).

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                 | When                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `checkout-not-started` | `startCheckout` has not made an order yet.                                           |
| `order-not-payable`    | The order is already paid or cancelled, or a payment is being taken on it right now. |
| `try-again`            | Nothing was changed. The same call can be made again.                                |
| `offline`              | No connection.                                                                       |
| `error`                | Anything else.                                                                       |

After a refusal the card fields are as they were before the call.
