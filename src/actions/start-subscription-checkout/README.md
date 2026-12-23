# startSubscriptionCheckout

Subscribes a shopper on a published website to a plan. **Storefront-only**, like `startCheckout`; a till sells a plan
with [createSubscription](../create-subscription/README.md).

The flow sends only what the shopper chose — the plan, how many units, the picks and their contact. It sends no price
and puts nothing in the cart: the server builds period 1's order from the plan, prices it (lines, the plan's discount,
tax, total), writes the subscription and emails the link that pays period 1. The shopper pays in My Account; the website
takes no payment for a subscription. The subscription is `incomplete` until period 1 is paid.

## Parameters

- `planId` (string, required): an active plan from `getSubscriptionPlans`.
- `quantity` (number, required): how many units of the plan, a whole number from 1. Each period delivers the plan's
  lines `quantity` times; the server prices them. One order takes at most 100 portions.
- `picksSnapshot` (required): `{ variantId, quantity, picks: CFCompositePick[] }[]` — the picks of every composite
  portion: the plan's `portionsToPick` (one unit) `quantity` times, exactly as the composite picker hands them to
  `addProductToCart({ composite })`; `[]` for a plan without composite lines. Per variant the quantities must add up to
  the line's `quantity` × `quantity`.
- `contact` (required): `{ email: string; name?: string }` — who subscribes. The payment link goes to `email`; their My
  Account is made with it.

## Response

```typescript
{
  success: boolean;
  reason?: string; // why the host or the server refused; nothing was written
  subscriptionId?: string; // `incomplete` until period 1 is paid
  orderId?: string; // period 1's order, built by the server
  receiptId?: string;
  serverTotal?: number; // period 1's total as the server priced it, minor units of `currency`
  currency?: string;
  linkEmail?: string; // where the payment link went
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.startSubscriptionCheckout({
  planId: plan._id,
  quantity,
  picksSnapshot: picks.map((portionPicks, index) => ({ variantId: portions[index].variantId, quantity: 1, picks: portionPicks })),
  contact: { email, name },
});
if (!result.success) return showError(result.reason);
showLinkSentTo(result.linkEmail, result.serverTotal, result.currency);
```

Show `serverTotal` as it is; never compute a price. Keep the button disabled while the call is in flight: each call is
a new sign-up.

## Error Handling

It does not throw: a failure resolves `{ success: false, reason }` when

- `planId` is missing, `quantity` is not a whole number from 1, or `contact.email` is missing or not an email;
- there is no outlet in context, or the device is offline;
- the server refuses: unknown or switched-off plan, picks that do not fill the composite lines exactly, more than 100
  portions, a tax it cannot calculate — its message is the `reason`.
