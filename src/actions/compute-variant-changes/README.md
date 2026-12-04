# computeVariantChanges

Pure math, **no writes**. Diffs two variant arrays (the variants as last loaded and the operator's edits) and returns only what changed, per variant, in the shape `saveProduct`'s `variants.change` takes.

**Action label:** a control whose press calls `computeVariantChanges` carries `data-final-action="compute-variant-changes"`.

> **Host-side helper.** Answered by the host, so an edit screen never has to reimplement the diff itself.

## Parameters

### `ComputeVariantChangesParams`

```typescript
interface ComputeVariantChangesParams {
  original: CFProductVariant[];
  edited: CFProductVariant[];
}
```

| Param      | Type                 | Required | Notes                                                                    |
| ---------- | -------------------- | -------- | ------------------------------------------------------------------------ |
| `original` | `CFProductVariant[]` | yes      | The variants as last loaded/saved.                                       |
| `edited`   | `CFProductVariant[]` | yes      | The variants after the operator's edits, matched to `original` by `_id`. |

## Response

### `ComputeVariantChangesResponse`

```typescript
interface ComputeVariantChangesResponse {
  success: boolean;
  changes: { _id: string; changes: CFVariantChanges }[];
  timestamp: string;
}
```

What the result promises:

- One entry per variant that differs, matched by `_id` between `original` and `edited`. A variant with no difference has no entry.
- Each entry's `changes` is a [`CFVariantChanges`](../save-product/README.md): only its keys, and only the ones whose value differs. Every key is compared: `sku`, `barcode`, `price`, `costPrice`, `salePrice`, `isOnSale`, `images`, `attributes`, `allowBackorder`, `notSoldInPos`, `notSoldOnline`, `manageStock`, `unitId`, `stockVariantId`.
- `inventory` is never in it. Stock is not a variant field: change it with [`adjustInventory`](../adjust-inventory/README.md).
- An absent field and its default are the same value, so they never show as a change: `sku` and `barcode` `''`, the on/off fields `false`, `images` and `attributes` `[]`, `unitId` `'EA'` (by the piece), `costPrice` and `stockVariantId` `null`. Attribute order does not count.
- A cleared value is sent as that default: a cleared `costPrice` is `null` (clears the cost), a cleared `stockVariantId` is `null` (the variant holds its own stock again), a cleared `unitId` is `'EA'`, a cleared `sku` or `barcode` is `''`.
- `price` and `salePrice` are only sent when `edited` holds a number for them.
- An `_id` only in `edited` is a new variant: send it in `saveProduct`'s `variants.add` (see [`previewVariants`](../preview-variants/README.md)). An `_id` only in `original` is a removal: send it in `variants.remove`. Neither appears here.

The result can be passed to `saveProduct({ productId, variants: { change } })` as is.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.computeVariantChanges({
  original: currentVariants,
  edited: editedVariants,
});

console.log(result.changes);
// [{ _id: 'variant_001', changes: { price: 1200, manageStock: true } }]

// Save them as they are
await command.saveProduct({
  productId: '64abc123def456',
  variants: { change: result.changes },
});
```
