# saveProductSetup

Creates or edits one setup record: a unit, unit family, modifier, booking rule set, booking resource, category, attribute or custom stock action.

Leave `id` out to create a record of `type` from `fields`. Send `id` to edit it: only the fields sent change. What is required on a create and what may change on an edit follow the backend: hub-api's DTOs for units, families, modifiers, categories and attributes, and the data-layer schemas (the generated DTOs) for booking rule sets and resources. Products are saved with `saveProduct`. Read records with `getProductSetup` (categories with `getCategories`, custom stock actions with `getCustomStockActions`) and delete them with `deleteProductSetup`.

**Action label:** a control whose press calls `saveProductSetup` carries `data-final-action="save-product-setup"`.

> **Handled by kaching.** Saved on the till first, then sent to the server through station sync, so it works offline. The rules below are hub-api's, checked on the till before anything is written.

## Parameters

### `SaveProductSetupParams`

```typescript
type SaveProductSetupParams =
  | { type: 'unit'; id?: undefined; fields: CFUnitCreateFields }
  | { type: 'unit'; id: string; fields: CFUnitEditFields }
  | { type: 'unitFamily'; ... }
  | { type: 'modifier'; ... }
  | { type: 'bookingRuleSet'; ... }
  | { type: 'bookingResource'; ... }
  | { type: 'category'; ... }
  | { type: 'attribute'; ... }
  | { type: 'customStockAction'; ... };
```

| Param    | Type     | Required | Notes                                                                                                                  |
| -------- | -------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| `type`   | `string` | yes      | `unit`, `unitFamily`, `modifier`, `bookingRuleSet`, `bookingResource`, `category`, `attribute` or `customStockAction`. |
| `id`     | `string` | no       | The record to edit. Absent = create. For units and families this is the `unitId` / `familyId` code.                    |
| `fields` | `object` | yes      | The create fields or edit fields of `type`, below. Money is integer minor units.                                       |

## Types

### `unit`

```typescript
{ familyId, name, abbreviation, ratioToBase, precision, quotedInUnitId? } // create
{ name?, abbreviation?, ratioToBase?, precision?, quotedInUnitId?: string | null } // edit
```

- The family must exist: a seeded code (`weight-metric`) or one of the company's.
- `name` is unique in the family, case ignored, seeded units included.
- `ratioToBase` is a whole number above 0 and divisible by 10^`precision`. `precision` is 0 to 5.
- The family never changes. Seeded units and a family's base unit (ratio 1) cannot be edited.
- The id (`unitId`) is made on the till from the family and the name, and stays taken forever.

### `unitFamily`

```typescript
{ name, base: { name, abbreviation } } // create
{ name } // edit: a rename, name required
```

- The base is saved as the family's first unit (ratio 1, precision 0). It is what stock is counted in and never changes.
- The id (`familyId`) is made from the name and the company, e.g. `wine-<companyId>`. A name already used gets `-2`.
- Seeded families cannot be renamed.

### `modifier`

```typescript
{ name, selectionType, allowQuantity?, choices?, categories? } // create
{ name?, choices?, categories? } // edit
```

- `name` is unique in the company, case ignored.
- `selectionType` and `allowQuantity` are fixed once the modifier exists. `allowQuantity` is for `multiple` modifiers only.
- `choices` replaces them all. A kept choice sends its `_id`; an unknown `_id` is refused. Choice names are unique in the modifier. A `quantity` modifier uses `defaultQuantity`, never `isDefault`. A `single` modifier has at most one default.
- `categories` replaces the categories that ask it. `required: false` cannot go with `min >= 1`. Linking a category removes the modifier's links on that category's subcategories.
- Each category's rule is checked against the choices that are sold: refused when `min` is above `max`, above the choices available, or when nothing is available.

### `bookingRuleSet`

```typescript
{ name, ratePeriod, timeSlots? | sessions? | dateRange?, slot, window, availability, suitableKinds? } // create
Partial<create> // edit
```

- Booking products share a rule set, so an edit changes every product on it.
- How it is booked (time slots, sessions or date ranges) is fixed once it exists.
- `slot`, `window` and `availability` are each replaced whole on an edit.
- Needs the business time zone set. Durations and hours are checked with common's booking rules.

### `bookingResource`

```typescript
{ kind, name, tag?, image?, seats?, status?, outlets? } // create
{ kind?, name?, tag?, image?, seats?: number | null, status?, outlets? } // edit
```

- `seats` is 2 or more; `null` goes back to one booking at a time.
- `outlets` replaces where it works. Empty = every outlet. Each outlet may carry its own `weeklyHours`.
- Names need not be unique.

### `category`

```typescript
{ name, description?, image?, parentId?, menuOrder?, taxType?, taxExceptions? } // create
{ name?, description?, image?, parentId?: string | null, menuOrder?, taxType?: string | null, taxExceptions?: [] | null } // edit
```

- `parentId` must be a live category and cannot be the category itself or one under it. `null` makes it top level.
- `taxType` and `taxExceptions` follow saveProduct's rules: an active key of the automatic tax table, and provinces and codes from it; the host stamps who set an exception and when. Products in the category without their own inherit them. `null` clears them.

### `attribute`

```typescript
{ optionName, sortingOrder?, options?: { name, order }[] } // create
Partial<create> // edit
```

- `options` replaces them all.

### `customStockAction`

```typescript
{ name, baseAction: 'ADD' | 'REMOVE' | 'RECOUNT' } // create
{ name } // edit
```

- A company's own stock adjustment reason ("Exhibition loan"). List them with `getCustomStockActions` and use one in `adjustInventory`.
- `name` is at most 40 characters and unique among the company's actions.
- `baseAction` is set once: an edit only renames. Stock changes already made keep the name they were made with.

## Response

### `SaveProductSetupResponse`

```typescript
interface SaveProductSetupResponse {
  success: boolean;
  type: CFProductSetupType;
  /** The record as saved. */
  record: CFProductSetupRecord<type>;
  timestamp: string;
}
```

## Example

```typescript
// Create
const { record } = await command.saveProductSetup({
  type: 'modifier',
  fields: {
    name: 'Milk',
    selectionType: 'single',
    choices: [
      { name: 'Whole', price: 0, isDefault: true },
      { name: 'Oat', price: 75 },
    ],
    categories: [{ categoryId: 'category-123', required: true }],
  },
});

// Edit: only the name changes
await command.saveProductSetup({ type: 'modifier', id: record._id, fields: { name: 'Milk choice' } });
```
