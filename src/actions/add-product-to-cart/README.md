# addProductToCart

Adds a product to the cart in the parent application. This atomic action handles product selection, application of options (discounts, fees, notes), and addition to the cart in a single step. `quantity` may be fractional when the variant carries a `unit` (1.509 kg is a sale) — build quantity inputs from `unit.precision`, never as a hardcoded integer stepper. A composite (`product.composite`) is added with its `composite` picks; when `composite.needsDate` is true it holds a bookable item and you MUST show a date and time picker first (`getCompositeAvailability`) and pass the chosen `compositeSlot: { startAt }` — without it the add is refused with a `reason`.

**Action label:** a control whose press calls `addProductToCart` carries `data-final-action="add-product-to-cart"`.

## Parameters

### `AddProductToCartParams`

```typescript
interface AddProductToCartParams {
  variantId: string; // ID of variant to add.
  quantity?: number; // Optional, default: 1
  discounts?: AddProductDiscountParams[]; // Optional array of discounts to apply immediately
  fees?: AddProductFeeParams[]; // Optional array of fees to apply immediately
  modifiers?: ModifierSelection[]; // Optional modifier selections, validated by the host before the line is added
  composite?: CFCompositePick[]; // Optional picks for a composite product, validated by the host
  notes?: string | string[]; // Optional note or array of notes to add immediately
}
```

#### `modifiers` (optional)

The cashier's answers to the product's modifiers, one `ModifierSelection` per modifier
(`{ modifierId, choices: [{ choiceId, quantity }] }` — quantity is units per line-item
unit). The host validates against the product's resolved modifiers (required / min / max
counted in UNITS, per-outlet availability) BEFORE the line is added; a rejected add
returns `success: false` with a human-readable `reason`. Each selected choice becomes a
`modifiers[]` entry on the order line item, included in line and order totals and carried
through refunds. Money-wise a modifier sits at the product-fee level: never part of
grossSales, never reduced by a product discount — it joins the line after the discount,
alongside `fees`, and inherits the product's tax table by default. Selections apply to
every unit of the line — ring differing configurations as separate lines.

#### `composite` (optional)

Picks for a composite product, one `CFCompositePick` (`{ itemId, variantId, quantity?, modifiers? }`) per pick: `itemId` from
`product.composite.parts[].items[]`, `variantId` one of that item's `choices`. The host checks availability and each
part's `required` / `min` / `max` before the line exists and answers `success: false` with a `reason` otherwise. Picks
sent for a product that is not a composite are refused. `modifiers` are the picked item's own (`choices[].modifiers`),
checked by that item's rules.

#### `variantId` (required)

The ID of the specific variant to add.

#### `quantity` (optional)

The quantity of the product to add to the cart. Defaults to 1.

#### `discounts` (optional)

An array of discount objects to apply to this specific cart item upon addition. See `addProductDiscount` for structure.

#### `fees` (optional)

An array of fee objects to apply to this specific cart item upon addition. See `addProductFee` for structure.

#### `notes` (optional)

A string or array of strings containing notes to attach to this cart item. If an array is passed, only the last entry is kept — each note overwrites the previous one, since the cart item stores a single note string rather than a list.

#### `payout` (optional)

For a payout product only: `{ amount?, reference? }`. See [Payout products](#payout-products-ft-345).

### Quantities and units

A variant may be sold by measure — per kilogram, per litre, per metre — rather than by the piece.
Such a variant carries a resolved `unit` alongside its `unitId`:

```typescript
variant.unit = {
    _id: string;
    name: string;          // "Litre"
    abbreviation: string;  // "l"
    ratioToBase: number;   // 1000 — millilitres in a litre
    precision: number;     // 3 — decimals a quantity may carry
}
```

`price` is per that unit, and `quantity` is denominated in it. `0.456` is a real quantity.

**Build the quantity field from `unit.precision`**, never from a constant:

```typescript
const precision = variant.unit?.precision ?? 0; // no unit → sold by the piece
const step = 1 / 10 ** precision; // 0.001 for a litre, 1 for a piece
```

The engine refuses a quantity finer than the unit allows and names the unit in the error — surface
that message; the cashier needs to know whether to drop a decimal or whether the item simply is not
sold that way. Do not round, floor or clamp the typed value first: a quantity that is silently
altered is charged and deducted differently from the one the cashier entered, and neither of them
is the one on the scale.

The line total is `price × quantity`, rounded to the currency's minor unit exactly once. Compute it
with `extendPrice` from `@final-commerce/common` rather than multiplying — a float multiply drifts,
and coercing the quantity to an integer first is how `4.234 L` was once charged as four.

## Response

### `AddProductToCartResponse`

```typescript
interface AddProductToCartResponse {
  success: boolean;
  reason?: string; // set when the add was rejected (e.g. a required modifier is unanswered)
  productId: string;
  variantId: string;
  internalId: string; // The unique ID of the line item in the cart
  name: string;
  quantity: number;
  rows: ProdModifierBreakdown[]; // the modifiers the line was created with, display-ready
  modifiersTotal: number; // Σ rows[].amount — what the modifiers added to this line
  payout?: AddProductToCartPayout; // set when the product was a payout — see "Payout products"
  timestamp: string;
}
```

#### `internalId` (string)

This is the unique identifier for the specific item instance added to the cart.

#### `rows` / `modifiersTotal`

What the modifiers added to the line, without a second call. `rows` is common's
`ProdModifierBreakdown`: one row per chosen choice with `modifierName`, `choiceName`,
`label`, `unitPrice` and the line-extended `amount`
(`unitPrice x quantity x line.quantity`, minor units). `modifiersTotal` is their sum.
Both are empty / `0` when the product has no modifiers or none were passed.

A rule violation (a required modifier left unanswered, min/max broken, a choice not
sold at this outlet) **resolves** with `success: false` and a `reason` — the line is
not created.

## Errors

- `"variantId is required"` — `variantId` was not provided.
- `` `Variant with ID ${variantId} not found` `` — no product/variant matches the given `variantId`.
- `` `${name} is not sold in POS` `` — on a till, the product or the chosen variant has `notSoldInPos: true`. On a storefront the flag is `notSoldOnline` and the text `` `${name} is not sold online` ``.
- `"Product is out of stock"` — the variant is not unlimited-stock and has 0 or negative stock.
- `"Variant not found in product"`, `"Failed to build active product"`, `"Product creation failed"`, `"Product lost during processing"` — internal state-consistency guards; should not occur under normal use.

## Usage Examples

### Simple Add

Add a product with default quantity:

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.addProductToCart({
  variantId: 'variant-id-123',
});

console.log(`Added item with internal ID: ${result.internalId}`);
```

### Advanced Add (Atomic)

Add a product with quantity, discount, fee, and note all in one request:

```typescript
const result = await command.addProductToCart({
  variantId: 'variant-id-123',
  quantity: 2,
  discounts: [
    {
      amount: 5,
      isPercent: true,
      label: 'Happy Hour 5%',
    },
  ],
  fees: [
    {
      amount: 150, // $1.50 in integer minor units
      label: 'Service Charge',
    },
  ],
  notes: 'No onions',
});
```

### Error Handling

```typescript
try {
  await command.addProductToCart({ variantId: 'invalid-id' });
} catch (error) {
  // error.message === "Variant with ID invalid-id not found"
  console.error('Failed to add product:', error.message);
}
```

## Paid orders

Refused while the order in this cart has any payment on it — a split leg, a part payment, or paid in full: its items, amounts and customer can no longer be changed. The call rejects with `addProductToCart: this order already has a payment on it, so its items, amounts and customer can no longer be changed…` (or `… is paid`), and the cart is left as it was. Check `itemsLocked` from [`getCurrentCart`](../get-current-cart/README.md) to disable the control up front. To move on: [`releaseFromCart`](../release-from-cart/README.md) (saves the order as it is), finish paying, or void the order.

## Events

Always publishes a `product-added` event on the `cart` topic with the newly added product. If the cart was empty before this call, also publishes a `cart-created` event on the `cart` topic with the updated cart.

## Payout products (FT-345)

A store sets up money it gives to customers — a lottery prize, a bottle return — as a product with `payout` set
(Manage › Products › "This is a payout"). `getProducts` returns it with the other products. Show its price with a
minus: `variants[0].price` is what the customer **gets** for each one.

Adding one never makes a product line. The host makes a customer-payout line in `cart.nonRevenueItems`
(`type: 'customer-payout'`, a **negative** `amount`, with `quantity`, `reference` and `productId`), exactly as
[addCustomerPayout](../add-customer-payout/README.md) does, and the same rules follow: no tax, not a sale, off the bill
first, and [payOutCash](../pay-out-cash/README.md) when the cart total ends below 0. Draw these lines in the cart from
`cart.nonRevenueItems`; they are not in `cart.products`.

| `product.payout` | What to send                                                                     |
| :--------------- | :------------------------------------------------------------------------------- |
| `{}`             | `variantId` and a whole `quantity`. Each one pays the variant's `price`.         |
| `askAmount`      | `payout.amount`: what the customer gets, a positive whole number of minor units. |
| `askReference`   | `payout.reference`: the ticket number, typed or scanned. At most 100 characters. |

```typescript
// 24 cans at the product's own price
await command.addProductToCart({ variantId: bottleReturn.variants[0]._id, quantity: 24 });

// A $10.00 lottery prize
const added = await command.addProductToCart({
  variantId: lottery.variants[0]._id,
  payout: { amount: 1000, reference: ticketNumber },
});
if (added.payout && added.payout.cartTotal < 0) {
  // the store owes the customer: offer payOutCash
}
```

- **Asking the cashier.** Leave a required `payout.amount` or `payout.reference` out and a hosted flow's host asks for
  it in its own pop-up, so a product grid that only sends `variantId` works unchanged. Where the host has no screen to
  ask on — and in the preview — the add resolves `success: false` with a `reason` starting `PAYOUT_DETAILS_REQUIRED`.
  A cashier who closes the pop-up gives `PAYOUT_CANCELLED`.
- **One line per payout.** Adding the same fixed-price payout again (no reference) raises `quantity` on its line:
  24 taps of Bottle return is one line of 24. A payout with a reference is always its own line.
- **Changing or removing.** `response.payout.externalId` (also `internalId`) is the line's id. Take the line off with
  [removeNonRevenueItem](../remove-non-revenue-item/README.md) and add it again with the new quantity;
  `updateCartItemQuantity` and `removeProductFromCart` do not know it.
- **Refused**, with `success: false` and a `reason`: `INVALID_PAYOUT: …` (a fractional quantity; `discounts`, `fees`,
  `modifiers`, `composite` or `notes` sent; an amount that is not a positive whole number; a product with no price) and
  `PAYOUT_LIMIT_EXCEEDED: …` (the payouts on one order would be more than 600.00 in the order's currency).
- A payout product is never sold online: a storefront does not list it and refuses it.

## Composite products (FT-83)

- `composite: [{ itemId, variantId, quantity?, modifiers? }]` — `itemId` from `product.composite.parts[].items[]`,
  `variantId` one of that item's `choices`, `modifiers` the choice's own `choices[].modifiers` answered per ONE pick.
- The host validates, prices (the composite's price + Σ picks' `cost`, in both tax modes) and taxes the line; the cart
  line carries `components[]` — each one's share of ONE composite: the composite's price split by the picked variant's
  current price × units (all $0 → by units), exact to the cent, plus its own upcharge; Σ = line price; frozen at add (B31) — and
  the items' modifier rows flat in `modifiers[]` with `componentIndex`, their quantity already × the component's pieces
  (B31: an item sold by the piece × its units, one in g / ml / cl × its pick quantity only, both × the portions above),
  each taxed with its item (B28). A composite has no modifiers of its own (B43): `product.modifiers` is `[]` on it, and
  `modifiers` sent with `composite` are refused.
- Refused with a `reason`: invalid picks; `composite` on a product that is not a composite; a taxable fee when it is
  taxed by its items (nothing to inherit); a picked variant whose price cannot be read; nothing picked on a composite
  taxed by its items that has a price; `modifiers` on the composite itself. Never a guessed price or a tax of 0.
- Bookable items (B41): send `compositeSlot: { startAt }` — one start for every bookable pick, from
  `getCompositeAvailability`; a pick may name `resourceId`. The host checks goods stock, then seats (one resource's,
  else several resources'), then holds each one; any failure releases what it took and refuses with a `reason`. Each
  hold is a `cart.reservations[]` row at price 0 with `lineItemInternalId` + `componentIndex` — the component keeps the
  money and tax. The line's quantity cannot be changed, it never merges with another line, and it is refunded whole
  only; removing it, or any of its holds lapsing, takes the whole line and releases the other holds.
  `removeBookingFromCart` refuses such a booking — remove the composite.

### A composite inside a composite (BOM)

- An item whose `composite` is set names another composite (an "inner" one). Its pick carries `picks: CFCompositePick[][]`
  — ONE list of picks for EACH unit it brings (pick `quantity` × item `quantity`), each list checked against that inner
  composite's parts like a top-level `composite`. Preselect each list from the inner composite's `parts[].defaultPick`;
  the host never fills one in. A wrong count, a bad inner pick or `picks` on an item that is not a composite are refused
  with a `reason` naming the inner composite ("Paste Trio 2 of 2: Paste: pick 1").
- Modifiers (B29): an inner pick carries its own `modifiers`, checked by that item's rules like a top-level pick; the
  inner composite itself takes none (`modifiers: []` on its choice). On the line they are `modifiers[]` rows with
  `componentIndex` = that item's index in the flat `components[]` and `quantity` × its units in one line composite.
- Price: the outer composite's price + every pick's upcharge, the inner composite's own picks' upcharges included; the
  inner composite's own price is never added (it only weighs the split).
- The line's `components[]` stays flat: the line's own picks first (same indexes as `composite[]`), then each inner
  composite's picks after it with `parentIndex` = the inner composite's index. Inner units that chose the same picks are
  ONE component with `quantity` = how many; different picks = separate components. A child's `quantity` and the split
  are per ONE of its parent; Σ children `unitPrice` = the parent's. `unlisted: true` = never print that component.
- Stock (B28): only the leaves leave the shelf — × every quantity above them; an inner composite has no stock of its own.
  Short → "Chicken breast: only 3 left", naming the leaf.
- A bookable inside an inner composite (BOM 1.7) is held like one on the line (B41): seats × every quantity above it, on
  its own `componentIndex`. `resourceId` goes on the line's own picks only; on an inner pick it is refused.
- With each item's own tax, an unlisted pick inside an inner composite is taxed at its own table; with no table its share
  is untaxed (BOM 1.9).
- The demo host (mocks) checks the picks but does not build such a line: valid picks are refused with "The demo host
  does not build a composite inside a composite".
