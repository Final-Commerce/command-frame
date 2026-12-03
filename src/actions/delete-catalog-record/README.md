# deleteCatalogRecord

Deletes one catalog record: a unit family, modifier, booking rule set, booking resource, category or attribute.

Soft delete: the record is marked deleted and kept, so orders and stock that name it still read. Units have no delete of their own (same as hub-api); they go with their family. Create and edit records with `saveCatalogRecord`.

**Action label:** a control whose press calls `deleteCatalogRecord` carries `data-final-action="delete-catalog-record"`.

> **Handled by kaching.** Saved on the till first, then sent to the server through station sync, so it works offline.

What a delete takes with it, and when it is refused, the same as hub-api:

| Type              | Takes with it                                               | Refused when                                                         |
| ----------------- | ----------------------------------------------------------- | -------------------------------------------------------------------- |
| `unitFamily`      | its units                                                   | a seeded family, or live products are still sold in one of its units |
| `modifier`        | its category links                                          | never                                                                |
| `bookingRuleSet`  | nothing; with `replacementId` its products move there first | live products still use it and no `replacementId` is sent            |
| `bookingResource` | its outlets, and links to products that no longer exist     | a booking is still ahead of it, or a live product still uses it      |
| `category`        | its modifier links; its products lose it                    | never                                                                |
| `attribute`       | nothing                                                     | never                                                                |

## Parameters

### `DeleteCatalogRecordParams`

```typescript
type DeleteCatalogRecordParams =
  | { type: 'bookingRuleSet'; id: string; replacementId?: string }
  | { type: 'unitFamily' | 'modifier' | 'bookingResource' | 'category' | 'attribute'; id: string };
```

| Param           | Type     | Required | Notes                                                                                     |
| --------------- | -------- | -------- | ----------------------------------------------------------------------------------------- |
| `type`          | `string` | yes      | `unitFamily`, `modifier`, `bookingRuleSet`, `bookingResource`, `category` or `attribute`. |
| `id`            | `string` | yes      | The record. For a family, its `familyId` code.                                            |
| `replacementId` | `string` | no       | `bookingRuleSet` only: the live rule set its products move to.                            |

## Response

### `DeleteCatalogRecordResponse`

```typescript
interface DeleteCatalogRecordResponse {
  success: boolean;
  type: CFDeletableCatalogRecordType;
  id: string;
  timestamp: string;
}
```

## Example

```typescript
await command.deleteCatalogRecord({ type: 'modifier', id: 'modifier-123' });

// Move the rule set's products to another one, then delete it
await command.deleteCatalogRecord({ type: 'bookingRuleSet', id: 'rules-old', replacementId: 'rules-new' });
```
