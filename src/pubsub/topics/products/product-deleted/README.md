# product-deleted Event

## Description

Published when a product is soft-deleted from the catalog (for example after the iframe calls [`deleteProduct`](../../../../actions/delete-product/README.md)). Deletion cascades to the product's variants, so the event also lists the variant ids that were soft-deleted along with it.

## Event Type

- **Topic**: `products`
- **Event ID**: `product-deleted`

## Payload

```typescript
interface ProductsProductDeletedPayload {
  productId: string;
  deletedVariantIds: string[];
}
```

### Payload Fields

| Field               | Type       | Description                                                                 |
| ------------------- | ---------- | --------------------------------------------------------------------------- |
| `productId`         | `string`   | The ID of the deleted product.                                              |
| `deletedVariantIds` | `string[]` | Ids of the product's variants that were cascade soft-deleted along with it. |

## Example Usage

### Subscribing in iframe app

```typescript
import { topics } from '@final-commerce/command-frame';
import type { ProductsProductDeletedEvent } from '@final-commerce/command-frame';

const subscriptionId = topics.subscribe('products', (event: ProductsProductDeletedEvent) => {
  if (event.type === 'product-deleted') {
    console.log('Product deleted:', event.data.productId);
    console.log('Deleted variants:', event.data.deletedVariantIds);
    // Remove the product from your product list
  }
});
```

### Publishing from Render app

```typescript
import { topicPublisher } from '@render/command-frame';
import type { ProductsProductDeletedPayload } from '@final-commerce/command-frame';

// When a product is soft-deleted
topicPublisher.publish('products', 'product-deleted', {
  productId: deletedProductId,
  deletedVariantIds,
} as ProductsProductDeletedPayload);
```

## Related commands

- [`deleteProduct`](../../../../actions/delete-product/README.md) - Delete a product by id from the iframe (Render host)

## Related Types

- `ProductsProductDeletedPayload` - Event payload type
- `ProductsProductDeletedEvent` - Full event type with topic, type, data, and timestamp

The cart topic has its own `product-deleted` event (a line removed from the cart); its types are `ProductDeletedPayload` and `ProductDeletedEvent`.
