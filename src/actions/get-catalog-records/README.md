# getCatalogRecords

Lists the live catalog records of one type: units, unit families, modifiers, booking rule sets, booking resources or attributes.

Categories are read with `getCategories`. Units and unit families include the ones that ship with the platform (`companyId: null`). Create and edit records with `saveCatalogRecord`.

**Action label:** a control whose press calls `getCatalogRecords` carries `data-final-action="get-catalog-records"`.

> **Handled by kaching.** Read from the till's local database, so it works offline.

## Parameters

### `GetCatalogRecordsParams`

```typescript
interface GetCatalogRecordsParams {
  type: CFListableCatalogRecordType;
  /** Only these records. Omit for all of them. */
  ids?: string[];
}
```

| Param  | Type       | Required | Notes                                                                                 |
| ------ | ---------- | -------- | ------------------------------------------------------------------------------------- |
| `type` | `string`   | yes      | `unit`, `unitFamily`, `modifier`, `bookingRuleSet`, `bookingResource` or `attribute`. |
| `ids`  | `string[]` | no       | Only these records. For units and families, their `unitId` / `familyId` codes.        |

## Response

### `GetCatalogRecordsResponse`

```typescript
interface GetCatalogRecordsResponse {
  success: boolean;
  type: CFListableCatalogRecordType;
  records: CFCatalogRecord<type>[];
  timestamp: string;
}
```

What each record holds:

| Type              | Record                                                                     |
| ----------------- | -------------------------------------------------------------------------- |
| `unit`            | `CFMeasurementUnit`: the unit, its family, ratio to the base and precision |
| `unitFamily`      | `CFUnitFamily`: the family and its base unit                               |
| `modifier`        | `CFModifier`: the modifier, its choices and the categories that ask it     |
| `bookingRuleSet`  | `CFBookingRuleSet`: the rules, read in the current shape                   |
| `bookingResource` | `CFBookingResourceRecord`: the resource and the outlets it works at        |
| `attribute`       | `CFAttribute`: the option and its values                                   |

## Example

```typescript
const { records: units } = await command.getCatalogRecords({ type: 'unit' });
const {
  records: [milk],
} = await command.getCatalogRecords({ type: 'modifier', ids: ['modifier-123'] });
```
