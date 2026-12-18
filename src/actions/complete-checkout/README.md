# completeCheckout

Places a website order that gift cards pay for in full. It is the "Place order" button of a checkout where
nothing is left to pay by card.

When something is still due, the shopper pays it in the card form and that payment places the order. When
[`applyGiftCard`](../apply-gift-card/README.md) answered `covered: true` there is no card form, so nothing would
ever place the order: this command does. The server takes the held amounts from the gift cards and marks the
order paid.

On success the runtime publishes `payment-completed` on the [`checkout`](../../pubsub/topics/checkout/README.md)
topic, exactly as a card payment does, so one confirmation screen serves both ways of paying.
[`getCheckoutStatus`](../get-checkout-status/README.md) answers for the order afterwards as for any other.

Available only on a published website (the storefront channel).

## Parameters

None.

## Response

```typescript
| { success: true; orderId: string; receiptId: string; timestamp: string }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const placed = await command.completeCheckout();
if (placed.success) {
  showConfirmation(placed.receiptId);
} else if (placed.code === 'sold-out') {
  showMessage('Something in your order is no longer available. Nothing was taken from your gift card.');
  // The order was cancelled. Send the shopper back to the bag; startCheckout makes a new order.
} else if (placed.code === 'not-covered') {
  // Something is due after all. Call startCheckout again and show the card form.
} else {
  showMessage(placed.reason);
}
```

Call it once per tap: disable the button while the call is in flight. Make sure the shopper's email is on the
order first ([`attachCheckoutContact`](../attach-checkout-contact/README.md)): it is where the receipt goes.

See [how a checkout page uses these](../apply-gift-card/README.md#how-a-checkout-page-uses-these).

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                 | When                                                                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `checkout-not-started` | `startCheckout` has not made an order yet.                                                                                                                                                        |
| `not-covered`          | Something is still due on the order. Nothing was placed: call `startCheckout` again and let the shopper pay the rest by card.                                                                     |
| `sold-out`             | Something in the order sold out. The order was cancelled and nothing was taken from any gift card. `payment-failed` is published with `resultCode: 'SoldOut'`. `startCheckout` makes a new order. |
| `order-not-payable`    | The order is cancelled, or a payment is being taken on it right now. (An order that is already placed answers success: the runtime asks the server where it stands before it says no.)            |
| `offline`              | No connection.                                                                                                                                                                                    |
| `error`                | Anything else. When the answer was lost on the way back, the runtime has already asked the server and did not find the order placed; `getCheckoutStatus` says where it stands.                    |
