# getCurrentCart

Retrieves the current cart object with all its contents including products, custom sales, discounts, fees, totals, and customer information.

**Action label:** a control whose press calls `getCurrentCart` carries `data-final-action="get-current-cart"`.

## Parameters

None.

## Response

`Promise<GetCurrentCartResponse>`

| Field         | Type                     | Description                                                                                                                                                                                                                                                     |
| :------------ | :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `success`     | `boolean`                | `true` if the cart was retrieved successfully.                                                                                                                                                                                                                  |
| `cart`        | `ActiveCart`             | The current cart object containing products, custom sales, totals, discounts, fees, customer, and other cart details.                                                                                                                                           |
| `itemsLocked` | `boolean` (optional)     | `true` while the order in this cart has any payment on it — see [Paid orders](#paid-orders). Absent on hosts that predate the lock.                                                                                                                             |
| `lineTotals`  | `Record<string, number>` | What each line adds, minor units, keyed by `internalId` (products, bookings) or `id` (custom sales): price × quantity − own discounts + own fees + modifiers; before cart discount and tax. Σ = `subtotal` before non-revenue items. Show it; do not recompute. |
| `timestamp`   | `string`                 | ISO date string of when the action occurred.                                                                                                                                                                                                                    |

**Tip:** You can import [`CFActiveCart`](../../types/README.md#cfactivecart), [`CFActiveProduct`](../../types/README.md#cfactiveproduct), and [`CFActiveCustomSales`](../../types/README.md#cfactivecustomsales) types directly from the library:

```typescript
import { type CFActiveCart, type CFActiveProduct } from '@final-commerce/command-frame';
```

## Paid orders

Once the order in this cart has any payment on it — a split leg, a part payment, or paid in full — its items, amounts and customer can no longer be changed: adding, removing or re-quantifying products, custom sales, modifiers, discounts, fees, non-revenue items, bookings, turning tax off or on ([`setTaxOverride`](../set-tax-override/README.md)), changing or removing the customer, and `clearCart` are all refused. `itemsLocked: true` says so up front, so a flow can disable those controls instead of waiting for the refusal. The order can still be released ([`releaseFromCart`](../release-from-cart/README.md)), paid, voided, and labelled (notes, type, status, assignee, metadata). A completed sale never locks the next one.

## Untaxed lines

A product, booking or custom sale whose tax was turned off with [`setTaxOverride`](../set-tax-override/README.md) carries `taxOverride` — `{ treatment: 'not_charged', source: 'staff', userId, at, stationId, note? }` — and is already priced with no tax. `cart.taxOverride` is set when tax is off for the whole sale (every line is then untaxed, including ones added later). No `taxOverride` means the line is taxed as usual. Show an untaxed line's tax as `$0.00 — tax not charged` on receipts.

## Cart Object Structure

The cart object (`ActiveCart`) includes:

- `products`: Array of products in the cart (`ActiveProduct[]`)
- `customSales`: Optional array of custom sales (`ActiveCustomSales[]`)
- `total`: Total amount of the cart (number)
- `subtotal`: Subtotal amount before taxes and discounts (number)
- `tax`: Tax amount (number, optional)
- `taxes`: Optional per-rate tax breakdown (`CFTax[]`) — e.g. gst, hst entries with `name`, `percentage`, `amount`, `taxTableId`
- `discount`: Cart-level discount object (optional)
- `customFee`: Array of custom fees (optional)
- `customer`: Customer assigned to the cart (optional)
- `orderNotes`: Notes for the order (optional string)
- `remainingBalance`: Remaining balance for split payments (optional number)
- `amountToBeCharged`: Amount to be charged (number)
- `orderId`: Order ID if cart is associated with an order (optional string)
- `cartTotal`: Cart total (optional number)
- `orderTotal`: Order total (optional number)
- `nonRevenueItems`: Optional array of non-revenue lines (e.g. gift card load). Each line uses `externalId` as the stable line id; the extension reference from [`addNonRevenueItem`](../add-non-revenue-item/README.md) is typically in `metadata.refId`.
- `payoutTotal`: Customer payouts in the cart (optional positive number, see [`addCustomerPayout`](../add-customer-payout/README.md)). Already taken off `total`. A `total` below 0 is cash owed to the customer: finish with [`payOutCash`](../pay-out-cash/README.md).
- `currency`: Optional `CurrencyCode` for amounts on the cart (ISO 4217)
- `minorUnits`: Optional number of minor units (decimal places) for the cart currency

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

try {
  // Get the current cart
  const result = await command.getCurrentCart();
  console.log('Current cart:', result.cart);
  console.log('Cart products:', result.cart.products);
  console.log('Cart total:', result.cart.total);
  console.log('Cart subtotal:', result.cart.subtotal);

  // Expected output:
  // {
  //   success: true,
  //   cart: {
  //     products: [...],
  //     customSales: [...],
  //     total: 2550, // $25.50 in minor units
  //     subtotal: 2000, // $20.00 in minor units
  //     tax: 550, // $5.50 in minor units
  //     discount: {...},
  //     customer: {...},
  //     ...
  //   },
  //   timestamp: '2023-10-27T10:00:00.000Z'
  // }
} catch (error) {
  console.error('Failed to get current cart:', error);
}
```

## Error Handling

This action typically does not throw errors unless there's an underlying system issue.

## Notes

- Returns the complete cart object as it exists in the Redux store.
- The cart includes all products, custom sales, discounts, fees, and calculated totals.
- Useful for displaying cart contents, calculating totals, or syncing cart state with external systems.

## Modifiers

Each cart line (`cart.products[]`) exposes its modifier answers as
`modifierSelections?: CFModifierSelection[]` — the pre-pricing shape
(`{ modifierId, choices: [{ choiceId, quantity }] }`). Pricing happens at
total-computation time: fee-level money, not in grossSales, not reduced by
the product discount, tax inherited from the product's tax table by default.
Read one line's selections with `getProductModifierSelections` (read-only —
flows never edit selections after add; the host's picker UI owns that).

## Composite lines (FT-83)

A composite line carries `components[]` — `{ partName?, productId, variantId, name, attributes?, quantity, unitPrice,
taxTableId?, unit?, stockVariantId? }`, per ONE composite (`unitPrice` = the component's share, Σ = line `price`;
the line `quantity` multiplies them). The picked items' modifiers sit in the line's flat `modifiers[]` with
`componentIndex` → `components[i]`. Render them; do not recompute. The line's amount including those modifiers is `lineTotals[internalId]`.
