# getSubscriptionPlans

The subscription plans this merchant sells, with the products their lines name, so a flow can offer a plan and
open the composite picker for its composite lines. A plan has its own price per period (`unitAmount`); it is not
the sum of its lines.

## Parameters

None.

## Response

```typescript
{
  success: boolean;
  reason?: string; // why the host refused, when success is false
  plans: {
    _id: string;
    name: string; // "Meal Prep - 5 lunches a week"
    lines: { variantId: string; quantity: number }[]; // per period
    unitAmount: number; // minor units of `currency`, the price of one period
    currency: string;
    recurring: { interval: 'minute' | 'day' | 'week' | 'month' | 'year'; intervalCount: number };
    unavailable: string | null; // null: sold on this till; otherwise the sentence why not
    portionsToPick: { variantId: string }[]; // one per composite portion to pick for; [] when unavailable
    discount: { percentOff: number; iterations: number } | null; // null: no discount
    discountedUnitAmount: number | null; // minor units, the price of one discounted period; null: no discount or unavailable
    iterations: number | null; // the subscription ends after this many periods; null: until canceled
    termGroupId: string | null; // the same id: one plan sold for different periods; null: a plan sold alone
  }[];
  products: CFProduct[]; // as getProducts serves them here; a composite carries `composite`
  timestamp: string;
}
```

- Only **active** plans are returned. A switched-off plan keeps serving the subscriptions already on it, but is not
  offered for new ones.
- `unavailable`: `null` when this till sells the plan; otherwise the sentence why not — show it and keep the plan from
  being chosen. Today: a line's product is not among this till's products (inactive, not sold in POS, hidden at this
  outlet or deleted). The flow decides nothing itself.
- `portionsToPick`: the portions the cashier picks for, in plan line order — each composite line repeated `quantity`
  times; a simple product line takes none. Open the composite picker for each, and send each portion's picks back as a
  `picksSnapshot` entry (`{ variantId, quantity: 1, picks }`) to `createSubscription`. Empty when `unavailable`.
- `discount`: the host applies `discount` to periods 1…`discount.iterations` itself. Show `discountedUnitAmount` for
  those periods and `unitAmount` after; never compute a price and never add a discount to the cart for a subscription.
- `iterations`: the subscription ends after this many periods and cannot be kept; `null` — until canceled.
- `termGroupId`: plans with the same id are one plan sold for different billing periods. Every term of a group sells
  the same `lines` (the host checks it): show the products once, let the buyer pick the term (its `name`, `recurring`,
  `unitAmount`, `discountedUnitAmount`, `iterations`) and sell the chosen term's `_id`. Never group plans by name.
  `null`, or no other plan in the list with this id: a plan sold alone.
- `products` holds the lines' products exactly as `getProducts` would serve them on this till: the name to show and,
  for a composite, `composite` for the picker.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { success, reason, plans, products } = await command.getSubscriptionPlans();
if (!success) return showError(reason);
const plan = plans[0];
if (plan.unavailable) return showNotSold(plan.unavailable);
const productOf = (variantId: string) => products.find((p) => p.variants.some((v) => v._id === variantId));
const portions = plan.portionsToPick.map(({ variantId }) => ({ variantId, picks: null })); // one picker each
const price = formatMoney(plan.unitAmount); // the plan's price, never a sum of the lines
const firstPrice = plan.discount ? formatMoney(plan.discountedUnitAmount) : price; // periods 1…discount.iterations
```

## On a website

On a published website the host asks the store's server for the plans; the answer has the same shape. Sell the
chosen plan with [startSubscriptionCheckout](../start-subscription-checkout/README.md): `portionsToPick` is for one
unit, so a shopper taking `quantity` units picks for it `quantity` times.

## Error Handling

The plans live on the server, so the host needs a connection. It does not throw: a failure resolves
`{ success: false, reason, plans: [], products: [] }` when there is no active company, the device is offline, or the
API call fails.
