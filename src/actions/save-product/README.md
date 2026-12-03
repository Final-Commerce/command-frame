# saveProduct

Creates or changes a product of any type in one call: its fields, its variants, the outlets that sell it, its booking setup and its composite parts. Send only what changes.

**Action label:** a control whose press calls `saveProduct` carries `data-final-action="save-product"`.

> **Host-side command.** On the till kaching handles it and writes locally first, then syncs. Manage answers it against hub-api. Every write in one call lands together or none does.

## Parameters

```typescript
interface SaveProductParams {
  productId?: string; // absent = create
  type?: 'simple' | 'variable' | 'booking' | 'composite'; // create only
  fields?: SaveProductFields;
  price?: number; // one-variant products (simple, booking, composite)
  costPrice?: number | null;
  salePrice?: number;
  manageStock?: boolean;
  variants?: {
    add?: SaveProductVariantInput[];
    change?: { _id: string; changes: CFVariantChanges }[];
    remove?: string[];
  };
  outlets?: string[];
  booking?: { bookingRulesId?: string | null; resourceIds?: string[] };
  composite?: { parts: SaveCompositePartInput[] };
}
```

| Param                                            | Notes                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `productId`                                      | The product to change. Leave it out to create one.                                                                                                                                                                                                                                                                   |
| `type`                                           | Create only. Default `variable` when `variants.add` is sent, else `simple`. The type of a saved product never changes here, except that adding variants to a simple product makes it `variable`.                                                                                                                     |
| `fields`                                         | `name` (required on create), `description`, `shortDescription`, `categories`, `taxTable` (`null` = not taxed), `images`, `status`, `sku`, `barcode`, `tags`, `notSoldInPos`, `notSoldOnline`, `taxType`, `taxExceptions`, `defaultVariantId`. On a product with one variant, `sku` and `barcode` are that variant's. |
| `price`, `costPrice`, `salePrice`, `manageStock` | Change the one variant of a simple, booking or composite product. Integer minor units. `price` is required when creating one. `costPrice: null` clears the cost. Refused on a product with more than one variant: use `variants.change`.                                                                             |
| `variants.add`                                   | New variants. Each gets an inventory row at every active outlet, with opening stock from its `inventory` (active outlets only, each once). Adding to a simple product makes it `variable`.                                                                                                                           |
| `variants.change`                                | Per-variant field changes, the shape `computeVariantChanges` returns. `costPrice: null` clears the cost, `stockVariantId: null` gives the variant its own stock again.                                                                                                                                               |
| `variants.remove`                                | Soft-deletes the variants and their inventory rows.                                                                                                                                                                                                                                                                  |
| `outlets`                                        | Absent leaves visibility alone. An array sells the product at exactly those outlets. On create `[]` means every outlet; on an edit `[]` hides it everywhere.                                                                                                                                                         |
| `booking`                                        | Booking products only. `bookingRulesId` picks the shared rule set (`null` detaches it). `resourceIds` replaces the resources that can serve the product.                                                                                                                                                             |
| `composite`                                      | Composite products only, required on create. Replaces every part and item, the way hub-api's composite save does: a part sent with its `_id` is kept, one left out is removed; an item is kept when its part is kept and it offers the same variant or category.                                                     |

### Rules the host checks

Nothing is written when any of these fails.

- Money is integer minor units. Variant attributes need both `name` and `value`, and no two variants share the same attributes.
- `taxType` must be an active key of the automatic tax table, and `taxExceptions` must name provinces and codes from it; the host stamps who set an exception and when.
- `defaultVariantId` must be a live variant once the whole call is applied: one added in the same call counts, one removed in it does not.
- Units: a variant's `unitId` must exist, and a `stockVariantId` must be a sibling in the same unit family that holds its own stock. A variant that others draw stock from cannot be removed or start drawing from another. A variant with stock counted cannot change unit family.
- `variants.change` and `variants.remove` may only name this product's variants.
- A composite has one variant: `variants` is refused on it. Its parts need `min <= max`, at least one item each, and every item exactly one of `variantId` or `categoryId`, never twice in one part. Items must name live variants and categories, quantities must fit the variant's unit, and a composite cannot end up containing itself.
- Products synced from another platform (`source` other than `standalone`) only take `fields.taxTable` and `outlets`; the rest is ignored.

## Response

```typescript
interface SaveProductResponse {
  success: boolean;
  product: CFProduct;
  added: string[]; // variant ids
  changed: string[];
  deleted: string[];
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

// A simple product.
const { product } = await command.saveProduct({
  fields: { name: 'House Blend', taxTable: 'tax_standard' },
  price: 450,
  outlets: ['outlet_main'],
});

// Change only its price.
await command.saveProduct({ productId: product._id, price: 500 });

// A variable product's edit page.
await command.saveProduct({
  productId: '64abc123def456',
  fields: { name: 'House Blend (Large Batch)' },
  variants: {
    change: [{ _id: 'variant_001', changes: { price: 500 } }],
    add: [{ name: 'Decaf', price: 500, attributes: [{ name: 'Roast', value: 'Decaf' }] }],
    remove: ['variant_old_002'],
  },
});
```
