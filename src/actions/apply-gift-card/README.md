# applyGiftCard

Pays a website order with a gift card, in part or in full. `startCheckout` has already made the order; this
puts a gift card on it.

The page sends the card's number and its PIN. It never sends an amount. The server holds what the card can
cover: the card's balance or what is still due on the order, whichever is less. Then it makes the payment form
again for the rest, and the runtime swaps the card fields on the page for the new ones. When the gift cards
cover the whole order there is nothing left to pay by card, so there are no card fields at all: show a "Place
order" button that calls [`completeCheckout`](../complete-checkout/README.md).

The money is only **held** here. It leaves the card when the order is placed: by the card payment for the rest,
or by `completeCheckout`. An order that is never placed takes nothing.

An order can be paid with up to three gift cards. Call the command once per card.

Available only on a published website (the storefront channel), and only when the company has turned gift cards
on for its website (`onlineEnabled` from [`getGiftCardSettings`](../get-gift-card-settings/README.md)). A till
spends a gift card with [`redeemGiftCard`](../redeem-gift-card/README.md).

## Parameters

- `cardNumber` (string, required): as the shopper typed it. Spaces are fine.
- `pin` (string): the card's PIN. An e-gift card's email shows it; a printed card's PIN comes from the shop's
  supplier. A card is only accepted on a website with its PIN, and only once a till has sold it. A card with no
  PIN is an in-store card. Without a `pin` the command refuses with `not-found` at once.

## Response

```typescript
| {
    success: true;
    giftCards: { holdId: string; last4: string; amount: number }[]; // every gift card now on the order
    giftCardTotal: number; // what they pay together
    amountDue: number; // what is left to pay by card
    covered: boolean; // true when nothing is left to pay by card
    paymentStatus: 'ready' | 'unavailable' | 'covered';
    cardBalance?: number; // what is left on the card just applied
    timestamp: string;
  }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

All money is in integer MINOR currency units (e.g. `1575` = $15.75).

`paymentStatus` says what happened to the card fields: `ready` means they are on the page again for `amountDue`;
`covered` means there are none because nothing is due; `unavailable` means something is due but the fields could
not be shown, so call `startCheckout` again.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const answer = await command.applyGiftCard({ cardNumber, pin });
if (!answer.success) {
  showGiftCardMessage(
    answer.code === 'not-found' ? 'We could not find a gift card with that number and PIN.' : answer.reason,
  );
  return;
}
showAppliedCards(answer.giftCards); // "Gift card •••• 7174   -$25.00   Remove"
showAmountToPay(answer.amountDue);
setCardFormVisible(!answer.covered);
setPlaceOrderButtonVisible(answer.covered); // its click calls command.completeCheckout()
```

Call it once per tap: disable the button while the call is in flight.

## How a checkout page uses these

1. Call `getGiftCardSettings`. Show the gift card box only when `onlineEnabled` is true.
2. The box has two fields side by side, the card number and the PIN, and an "Apply" button.
3. "Apply" calls `applyGiftCard`. On success list the cards from `giftCards` (show `last4` and `amount`, each
   with a "Remove" that calls [`removeGiftCard`](../remove-gift-card/README.md)) and show `amountDue` as the
   amount to pay. Never add or subtract money yourself: every number comes from the answer.
4. When `covered` is true, hide the card form and show a "Place order" button that calls `completeCheckout`.
   Keep the card form's container element on the page (hide it with CSS): if a gift card is taken off later,
   the card fields go back into it.
5. When `covered` is false the shopper pays `amountDue` in the card form as usual.
6. When the bag changes, `startCheckout` runs again and the server takes the gift cards off the order. Its
   answer then has `giftCardsReleased: true`: tell the shopper their gift card was taken off because the bag
   changed, and let them apply it again. Nothing was spent.
7. Never say which of the number and the PIN was wrong. The command does not know either: every refusal about
   the card is `not-found`.

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                  | When                                                                                                                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid-card-number`   | Not a card number: empty, or longer than 64 characters.                                                                                                               |
| `not-available`         | The company has not turned gift cards on for its website.                                                                                                             |
| `checkout-not-started`  | `startCheckout` has not made an order yet. Call it first.                                                                                                             |
| `not-allowed-for-order` | The bag holds an e-gift card. A gift card cannot pay for a gift card.                                                                                                 |
| `not-found`             | Every refusal about the card itself: a wrong number, a wrong or missing PIN, a locked card, a card with no PIN (in store only), a card not sold yet. Always one text. |
| `too-many-attempts`     | Too many tries from this visitor or at this shop. Ask them to wait a few minutes.                                                                                     |
| `empty-card`            | The card has nothing left on it.                                                                                                                                      |
| `nothing-due`           | Nothing is left to pay on the order.                                                                                                                                  |
| `too-many-cards`        | The order already has three gift cards on it.                                                                                                                         |
| `order-not-payable`     | The order is already paid or cancelled, or a payment is being taken on it right now.                                                                                  |
| `try-again`             | Nothing was changed. The same call can be made again.                                                                                                                 |
| `offline`               | No connection.                                                                                                                                                        |
| `error`                 | Anything else.                                                                                                                                                        |

After a refusal the card fields are as they were before the call.
