# checkout-started Event

## Description

Published when [`startCheckout`](../../../../actions/start-checkout/README.md)
has created the order and mounted the payment fields. The order exists and is
**unpaid** — this is the beginning of a checkout, not the end of one.

## Event Type

- **Topic**: `checkout`
- **Event ID**: `checkout-started`

## Payload

```typescript
interface CheckoutStartedPayload {
    orderId: string;
    receiptId: string;
    serverTotal: number;
    currency: string;
    paymentStatus: "ready" | "unavailable" | "covered";
    orderPassword?: string;
    giftCards?: { holdId: string; last4: string; amount: number }[];
    giftCardTotal?: number;
    amountDue?: number;
    covered?: boolean;
    giftCardsReleased?: boolean;
}
```

### Payload Fields

| Field | Type | Description |
|-------|------|-------------|
| `orderId` | `string` | The created order's id. |
| `receiptId` | `string` | Human-facing receipt number, e.g. `ON-004-000173`. Safe to show the shopper. |
| `serverTotal` | `number` | The **server's** price for the cart, in integer minor units (`5175` = $51.75). The browser never sends a price, so this is the only authoritative total — display it rather than a total your own code summed. |
| `currency` | `string` | ISO 4217 code. |
| `paymentStatus` | `"ready" \| "unavailable" \| "covered"` | `ready` — the shopper can pay now. `unavailable` — the order exists but payment could not be started, so the shopper has **not** been charged. Not a failed order. `covered` — gift cards pay for the whole order, so there are no payment fields. |
| `orderPassword` | `string?` | One-time password for reading this order back. Present **only on the first create**; there is no way to retrieve it later. |
| `giftCards` | `{ holdId, last4, amount }[]?` | The gift cards on the order (see [`applyGiftCard`](../../../../actions/apply-gift-card/README.md)). Absent until the order has been asked to take one. |
| `giftCardTotal` | `number?` | What the gift cards pay together, in integer minor units. |
| `amountDue` | `number?` | What is left to pay by card: `serverTotal` less `giftCardTotal`. Display this as the amount to pay when it is present. |
| `covered` | `boolean?` | True when the gift cards pay for the whole order. |
| `giftCardsReleased` | `boolean?` | True when the bag changed and the server took the gift cards off the order. |

## Example Usage

```typescript
import { topics } from '@final-commerce/command-frame';
import type { CheckoutStartedEvent } from '@final-commerce/command-frame';

const subscriptionId = topics.subscribe('checkout', (event: CheckoutStartedEvent) => {
    if (event.type === 'checkout-started') {
        setReceiptId(event.data.receiptId);
        setAmountDue(event.data.serverTotal, event.data.currency);
        if (event.data.paymentStatus === 'unavailable') {
            // Say the order exists and payment could not be started.
            showMessage('Your order was created, but we could not start payment.');
        }
    }
});
```

## Notes

- It is published again whenever the amount to pay changes: when the bag is re-priced, and when a gift card is put on the order or taken off it (`applyGiftCard`, `removeGiftCard`). `orderPassword` is only on the first.
- The same information is also the resolved value of `startCheckout`, so a page that awaits the call does not need this event. It exists so that other parts of a page (an order summary, an analytics hook) can react without threading the result through.

## Related Types

- `CheckoutStartedPayload` - Event payload type
- `CheckoutStartedEvent` - Full event type with topic, type, data, and timestamp
