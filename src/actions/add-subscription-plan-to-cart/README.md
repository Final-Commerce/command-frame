# addSubscriptionPlanToCart

Rings period 1 of a subscription plan up in the cart. **`createSubscription` rings the plan up itself — do not call this
before it**: the same plan would be in the cart twice. The plan is not a product: the host
reads it by `planId` and puts **one cart line per portion** (`quantity: 1`): for a composite line, the composite with
the picks the cashier chose; for a simple product line, the product itself (each unit of the line is a portion). The flow sends no price.

The host prices the plan as one composite whose price is the plan's `unitAmount`: it is split over the portions by
their catalogue prices (largest remainder, first portions first), and a portion's own extra charges (a picked item's
upcharge) are added on top of its share. So the lines add up to `unitAmount` plus those extra charges. From then on
they are ordinary cart lines: line and cart discounts, coupons and tax apply as to any composite line.

Only a plan whose subscriber takes all its lines is supported for now. A bookable service line is refused: it is sold
by holding a date and time, which a plan does not have yet.

## Parameters

- `planId` (string, required): an active plan from `getSubscriptionPlans`.
- `picksSnapshot` (required): `{ variantId, quantity, picks: CFCompositePick[] }[]` — for composite lines only (`[]` when
  the plan has none), the picks per portion, exactly as
  the composite picker hands them to `addProductToCart({ composite })`. One entry per portion is fine; per variant the
  quantities must add up to the plan line's `quantity`. The portions to pick for are the plan's `portionsToPick`.

## Response

```typescript
{
  success: boolean;
  reason?: string; // why it was refused; the cart is unchanged
  internalIds?: string[]; // one per portion, in plan line order (then picksSnapshot order)
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const added = await command.addSubscriptionPlanToCart({ planId: plan._id, picksSnapshot });
if (!added.success) return showError(added.reason);
// added.internalIds: the plan's lines, for removeProductFromCart
```

## Error Handling

It does not throw: a refusal resolves `{ success: false, reason }` — missing params, offline, an unknown or switched-off
plan, a bookable service line, a plan line not sold here, picks that do not fit, a price that cannot be read, or
not enough stock.
