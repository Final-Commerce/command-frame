# getProductVisibility

Retrieves the outlets where a product is hidden from the catalog.

**Action label:** a control whose press calls `getProductVisibility` carries `data-final-action="get-product-visibility"`.

The returned outlet ids are the ones where the product is **hidden**: an outlet in the list is hidden, an outlet not in it is visible.

## Parameters

### `GetProductVisibilityParams`

```typescript
interface GetProductVisibilityParams {
  productId: string;
}
```

| Param       | Type     | Required | Notes                                  |
| ----------- | -------- | -------- | -------------------------------------- |
| `productId` | `string` | yes      | The product to look up visibility for. |

## Response

### `GetProductVisibilityResponse`

```typescript
interface GetProductVisibilityResponse {
  success: boolean;
  hiddenOutletIds: string[];
  timestamp: string;
}
```

`hiddenOutletIds` lists the outlets where this product is hidden. An outlet not in this list is visible there.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.getProductVisibility({ productId: '64abc123def456' });
console.log(result.hiddenOutletIds);
```
