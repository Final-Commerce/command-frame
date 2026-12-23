# createSubscription

Subscribes the cart's customer to a plan; the cart becomes period 1's order. Period 1 is paid by `link` — a link by
email/SMS and a QR on screen, the customer may leave and pay later. It is not paid on the terminal. Release the customer
only when the order is `paid`. Do not compute a price; do not call `chargeMoto`, `terminalPayment` or `createPaymentLink` for a
subscription's first payment — they do not store the card for the next periods.

**The host rings the plan up into the cart itself**, one line per portion — the flow does not add the plan's lines.
Set the subscriber as the cart's customer first. The flow sends no price:
the order is the cart. The plan's discount is on period 1's lines; cart discounts, fees and walk-in items are set aside
and put back after (FC-2377). Refused, the plan's lines are taken back out of the cart and the rest of the cart stays. The
subscription is `incomplete` until period 1 is paid.

## Parameters

- `customerId` (string, required): the customer's `_id` (from `getCustomers` or `getActiveCustomer`). It must be the
  cart's customer: the order is theirs.
- `planId` (string, required): an active plan. The customer gets one subscription to it.
- `quantity` (number, optional): how many units of the plan, a whole number from 1; none is 1. Each period delivers the
  plan's lines `quantity` times; the host and the server price them. One order takes at most 100 portions.
- `picksSnapshot` (required): `{ variantId, quantity, picks: CFCompositePick[] }[]` — the picks of every composite
  portion: the plan's `portionsToPick` (`getSubscriptionPlans`, one unit) `quantity` times, exactly as the composite
  picker hands them to `addProductToCart({ composite })`; `[]` for a plan without composite lines. One entry per portion
  is fine; entries may repeat a `variantId`. Per variant the quantities must add up to the line's `quantity` × `quantity`.
- `email` (string, optional): only for a customer without an email — the one the cashier typed. The host saves it to the
  customer first (as `editCustomer` does, with its refusals; it stays saved even if the subscription is refused) and
  sends the link there. A customer with an email gets the link at that email: send none, blank, or the same one. Their
  My Account is made with that email.
- `phone` (string, optional): method `link` also texts the link here, E.164 (e.g. `+15555550123`).
- `firstPayment` (required): `{ method: 'link' }`.

## Response

```typescript
{
  success: boolean;
  reason?: string; // why it was refused, or which order the server did not confirm
  linkEmail?: string; // method `link`: the customer's email the link went to
  subscriptionId?: string;
  status?: 'incomplete'; // until period 1 is paid
  orderId?: string; // period 1's order (the cart)
  firstPayment?: {
    status: PaymentStatus; // `linkReady`
    paymentLink?: { url: string; expiresAt: string }; // method `link`
    delivery?: { email?: 'sent' | 'failed'; sms?: 'sent' | 'failed' }; // method `link`
  };
  timestamp: string;
}
```

## Method `link`

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.createSubscription({
  customerId: customer._id,
  planId: plan._id,
  quantity, // units of the plan; lunches = portionsToPick repeated `quantity` times
  picksSnapshot: lunches.map(({ variantId, picks }) => ({ variantId, quantity: 1, picks })),
  email: typedEmail, // only read when the customer has no email
  firstPayment: { method: 'link' },
});
if (!result.success) return showError(result.reason);
showSentTo(result.linkEmail);
showQr(result.firstPayment.paymentLink.url);
if (result.firstPayment.delivery?.email === 'failed') offerResend(result.subscriptionId); // resendSubscriptionPaymentLink
waitForPaid(result.orderId);
```

When the email or SMS did not go out, keep the QR on screen and offer
[resendSubscriptionPaymentLink](../resend-subscription-payment-link/README.md): it sends the same link again.

## Waiting for `paid` (method `link`)

The server marks the order paid when the money is captured; the order then arrives on topic `orders` as
`order-updated` (or `order-created` on a till that does not have it yet). Release the customer only on `paid`:

```typescript
import { topics } from '@final-commerce/command-frame';

const waitForPaid = (orderId: string) =>
  topics.subscribe('orders', (event) => {
    if (event.type !== 'order-updated' && event.type !== 'order-created') return;
    const order = event.data.order;
    if (order?._id !== orderId) return;
    if (order.paymentState === 'paid') showPaid();
    if (order.paymentState === 'voided') showExpired(); // the link expired unpaid
  });
```

Keep the confirm button disabled while the call is in flight.

## Behavior

1. Checks before anything is written: the params, an active company, a connection, the cart's customer, the email —
   a customer without one gets `email` saved first (it stays saved if anything below refuses).
2. The plan is rung up into the cart, one line per portion, the plan's `unitAmount` split over them.
3. The cart becomes an order `unpaid × in_progress`, and the host waits until the server has it.
4. The host asks the server to subscribe the customer on that order, up to 4 times within the call (waits of 1, 2 and
   4 seconds) while there is no answer. The same request for the same order gets the same answer.
5. The server refused the request (it wrote nothing) or the payment was refused: the order is voided and the plan's lines are taken back out of the cart (the rest of the cart stays), so the
   cashier can start over; each attempt makes a fresh order. Any refusal after step 2 takes the plan's lines out too.
6. `linkReady`: the cart is cleared, the order owns the lines.
7. No answer after the last try, or the server answers `inProgress`: the cart is cleared, the order is not voided, and the
   call resolves `{ success: false, reason }` with the receipt number — do not ring it up again, check the subscription
   list.

## Error Handling

It does not throw: a failure resolves `{ success: false, reason }` when

- `customerId` or `planId` is missing, or `firstPayment.method` is not `link`;
- there is no active company;
- the device is offline;
- `customerId` is not the cart's customer; the customer has no email and none was sent; the customer has an email and
  `email` is another one; `editCustomer` refuses the email sent (not valid, another customer has it);
- the plan cannot be rung up (unknown or switched-off plan, a bookable service
  line, picks that do not fit a line, not enough stock, …);
- the cart is empty or its total is not above zero, or the station / outlet is missing (same texts as `createPaymentLink`);
- the order did not reach the server (`PAYMENT_LINK_SYNC_…`);
- the server refuses: unknown customer, order or plan, inactive plan, picks that do not fill the composite lines
  exactly, no business timezone, an email that is not the customer's — its message is the `reason`;
- the server did not confirm the subscription — the reason has the receipt number.
