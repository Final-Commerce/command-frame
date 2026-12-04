# deleteProduct

Deletes a product from the catalog.

Soft delete of the product and its variants; stock rows are kept. A composite also takes its parts and items with it; composites that hold this product keep their item, which reads as unavailable. Refused while a booking is still ahead of the product. Create and change products with `saveProduct`.

**Action label:** a control whose press calls `deleteProduct` carries `data-final-action="delete-product"`.

> **Handled by kaching.** Saved on the till first, then sent to the server through station sync, so it works offline.

Refused, the same as hub-api, when:

- the product still has a booking ahead of it (held or confirmed, not yet ended): `"<name>" has 2 bookings still ahead of it. Cancel or move them before deleting it.`
- the product is a composite: it is deleted with its parts and items by the composite commands.

## Parameters

### `DeleteProductParams`

```typescript
interface DeleteProductParams {
  productId: string;
}
```

| Param       | Type     | Required | Notes                            |
| ----------- | -------- | -------- | -------------------------------- |
| `productId` | `string` | yes      | The ID of the product to delete. |

## Response

### `DeleteProductResponse`

```typescript
interface DeleteProductResponse {
  success: boolean;
  productId?: string;
  deletedVariantIds?: string[];
  timestamp: string;
}
```

`deletedVariantIds` lists the ids of the product's variants that were cascade soft-deleted along with it. The POS
always sets it and `productId`; Manage may leave both out.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.deleteProduct({
  productId: '64abc123def456',
});
console.log(result.success, result.deletedVariantIds);
```
