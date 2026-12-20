# getInventory

Retrieves inventory rows for a product, optionally narrowed to a specific variant and/or outlet.

**Action label:** a control whose press calls `getInventory` carries `data-final-action="get-inventory"`.

## Parameters

### `GetInventoryParams`

```typescript
interface GetInventoryParams {
  productId: string;
  variantId?: string;
  outletId?: string;
}
```

| Param       | Type     | Required | Notes                                 |
| ----------- | -------- | -------- | ------------------------------------- |
| `productId` | `string` | yes      | The product to look up inventory for. |
| `variantId` | `string` | no       | Narrow to a single variant.           |
| `outletId`  | `string` | no       | Narrow to a single outlet.            |

## Response

### `GetInventoryResponse`

```typescript
interface CFInventoryRow {
  productId: string;
  variantId: string;
  outletId: string;
  quantity: number;
  manageStock: boolean;
  isDeleted?: boolean;
}

interface GetInventoryResponse {
  success: boolean;
  rows: CFInventoryRow[];
  timestamp: string;
}
```

`quantity` is in the unit the variant is sold in, the same unit `adjustInventory` takes and the Hub shows: 36 for 36 bottles, 4.25 for 4.25 kg. It counts whole sellable units and is never rounded up. A variant sold by the piece is a plain count.

Each `CFInventoryRow` is a flattened product/variant/outlet inventory reading.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.getInventory({ productId: '64abc123def456', outletId: 'outlet_main' });
console.log(result.rows);
```
