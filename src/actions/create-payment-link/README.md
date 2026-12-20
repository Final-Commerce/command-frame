# createPaymentLink

Creates a hosted payment link for the **current cart** (or for the order
loaded in it, see below) and texts or emails it to the customer. Unlike a POS-owned tender, nobody keys in a card here: the
shopper pays on the provider's own hosted page, and the sale completes
asynchronously when they do.

**Action label:** a control whose press calls `createPaymentLink` carries `data-final-action="create-payment-link"`.

**The caller rings the sale up first**, for an amount-only link, add a
custom sale to the cart before calling this, exactly as a cashier would.
The order carries the cart's own total, tax and line items. A link charges
what is left to pay on that order, or a part of it when you pass `amount`.

Adyen-only today; a company configured on any other provider gets a rejected
promise.

## Parameters

`params: CreatePaymentLinkParams`

| Parameter   | Type      | Required | Description                                                                                                                                                                |
| :---------- | :-------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `email`     | `string`  | \*       | Address to email the link to.                                                                                                                                              |
| `phone`     | `string`  | \*       | Phone number to text the link to, in E.164 format (e.g. `+15555550123`).                                                                                                   |
| `amount`    | `number`  | No       | What this link charges, integer minor units (`2500` = $25.00), greater than zero and at most what is left to pay. Omitted = whatever is left on the order.                 |
| `holdOrder` | `boolean` | No       | Create the link's order unpaid **on hold**, so it shows in the till's parked sales, instead of in progress. Default `false`. Only applies when the link creates the order. |

\* **Exactly one** of `email` / `phone` is required: both present, or
neither, is rejected.

## Response

`Promise<CreatePaymentLinkResponse>`

| Field       | Type                                                       | Description                                                                                                   |
| :---------- | :--------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| `success`   | `boolean`                                                  | Always `true`, a failed request rejects the promise instead of resolving `false`.                             |
| `timestamp` | `string`                                                   | ISO date string.                                                                                              |
| `orderId`   | `string`                                                   | Client `_id` of the order this link charges (created for it, or the part-paid / linked order in the cart).    |
| `url`       | `string`                                                   | Hosted payment page to send the shopper.                                                                      |
| `id`        | `string`                                                   | The provider's payment-link id.                                                                               |
| `expiresAt` | `string`                                                   | ISO date string, when the link stops accepting payment.                                                       |
| `delivery`  | `{ email?: 'sent' \| 'failed'; sms?: 'sent' \| 'failed' }` | Per-channel delivery outcome. **Absent means delivered**, treat a missing `delivery` as success, not failure. |

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

// 1. Ring up the sale (an amount-only quick charge adds a custom sale):
await command.addCustomSale({ label: 'Invoice #4821', price: 8500 }); // $85.00

// 2. Ask for a payment link:
const link = await command.createPaymentLink({ phone: '+15555550123' });

console.log('Send the customer to:', link.url);
console.log('Delivery status:', link.delivery); // e.g. { sms: 'sent' }

// Part payments: $30.00 by link now, parked on hold until it is paid.
await command.createPaymentLink({ email: 'shopper@example.com', amount: 3000, holdOrder: true });
// Later: resume the order, then send another link for the rest (no amount = what is left).
await command.resumeOrder({ orderId: link.orderId });
await command.createPaymentLink({ email: 'shopper@example.com' });
```

## Behavior

1. The current cart must be non-empty with a total greater than zero.
2. The station creates a real local order (`unpaid × in_progress`, or
   `unpaid × on_hold` with `holdOrder: true`) from the cart BEFORE requesting
   the link; only that order's id travels to the provider. The provider links
   its payment page to that order and creates none of its own.
3. **If the order loaded in the cart already has a payment on it, or already
   has a link sent for it**, the link is for THAT order: no new order is
   created, and `amount` may not be more than what is left to pay on it.
   `holdOrder` does not change its state.
4. On success, the link is recorded on the order and the cart is cleared: the
   order now owns the line, same as any completed tender. To send another
   link for the same order, resume it first.
5. **Once a link is sent the order is locked**: its items, amounts and
   customer can no longer be changed, and no other payment (cash, card,
   anything) is taken on it at the till. The rest is paid by more links.
   Releasing and voiding work as before.
6. On a failed send, an order created for this link is voided and the cart is
   kept, so the cashier can retry immediately (each retry materializes a fresh
   order). An existing order is never voided: it stays in the cart as it was.
7. Several links may be live for one order; the hub refuses a link that would
   take what is paid plus the live links above the order's total.
8. The order completes later, out of band, when the shopper pays on the
   hosted page (a processor webhook settles it); this command does not wait
   for that. A paid link that does not cover the total leaves the order
   partially paid.

## Error Handling

Every failure below **rejects the returned promise**, the handler never
resolves with `success: false`.

- Neither `email` nor `phone` is provided: `"exactly one of email or phone is required to deliver the payment link"`
- Both `email` and `phone` are provided: `"exactly one of email or phone delivers a payment link, not both"`
- `email` is not a valid address: `"a valid recipient email is required to send a payment link"`
- `phone` is not in E.164 format: `"phone must be in E.164 format, e.g. +15555550123, to send a payment link"`
- `amount` is not a whole number above zero: `"amount must be a positive integer in minor units"`
- `amount` is more than what is left to pay: `"amount <amount> is more than the <balance> left to pay on this order"`
- The order in the cart has a payment in flight or is already finished: `"this order is <state>, so a payment link cannot be sent for it"`
- The order in the cart has nothing left to pay: `"this order has nothing left to pay"`
- The hub refuses a link that would take the order past its total (HTTP 409): the promise rejects with the hub's error.
- The cart is empty: `"ring the sale up before creating a payment link: the cart is empty"`
- The cart total is not greater than zero: `"the cart total must be greater than zero to ask for payment"`
- The configured payment provider is not Adyen: the promise rejects naming the
  configured provider and `createPaymentLinkFromCart` as the unsupported route.
- The order could not be created by the state machine: `"PAYMENT_LINK_ORDER_REJECTED: <reason>"`.

## Notes

- `amount` splits the order's payment across links; it does not change the
  order. The order's total always comes from the cart.
- Any other payment command on an order with a link sent rejects with
  `"PAID_BY_PAYMENT_LINK: this order is being paid by payment link: send another link for the rest, or void it"`.
- A voided retry order is the accepted cost of never leaving a payable order
  behind an unsent link; you may see orphaned voided orders in order history
  after a failed send.
- This is a separate, cart-owning variant of payment links; it does not take
  an explicit order payload.
