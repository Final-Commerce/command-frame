# getProducts

Retrieves a list of products: from the host's local database on a POS, and from the Final POS public API on a website (the local copy fills in the details). A composite whose `composite.needsDate` is true holds a bookable item, at any depth: show "By date" instead of a ready Add button and route Add through a date and time picker (`getCompositeAvailability`); its items reading `unavailable: 'by_date'` stay pickable.

**Action label:** a control whose press calls `getProducts` carries `data-final-action="get-products"`.

> **Bookable services are excluded unless you ask for them.** A service is not catalogue stock:
> it is sold by claiming a time with `addBookingToCart`, and `addProductToCart` refuses it
> outright. Returned by default it appeared in ordinary product grids, where the obvious gesture —
> tap, add to cart, charge — took the money and reserved nothing at all: no hold, no reservation
> on the order, the slot still free for the next customer.
>
> Ask for them when the user genuinely wants services — a Book tab, a services screen, a search
> that should span everything:
>
> ```typescript
> getProducts({ query: { productType: 'booking' } }); // services only
> getProducts({ query: { productType: { $in: ['simple', 'variable', 'booking'] } } }); // both
> ```
>
> Any query that names `productType` is used exactly as written — the default exclusion switches
> off entirely, so `{ $ne: 'booking' }` also means what it says.

> **Products not sold in this channel are excluded unless `includeUnlisted: true` (or the query names the
> channel's flag).** The flag follows the host channel: `notSoldInPos` on a till, `notSoldOnline` on a
> storefront. Such a product is left out of the grid, name search and sku/barcode search. With
> `includeUnlisted: true` it is returned, but it still cannot be sold: `addProductToCart` and
> `addBookingToCart` refuse a product or a variant with the flag. Variants with the flag are stripped
> from `variants[]`, and a product whose every variant has it is left out too (also only without
> `includeUnlisted`).

> A variant sold by measure carries `unitId` (and a resolved `unit`), and its `inventory[].stock` is ALREADY in that selling unit — the host converts its base-unit ledger before the variant reaches you. Show it as `${stock} ${unit.abbreviation}`; never divide or multiply it by `unit.ratioToBase`.

## Parameters

### `GetProductsParams`

```typescript
interface GetProductsParams {
  query?: {
    name?: string | { $regex?: string; $options?: string };
    sku?: string | { $regex?: string; $options?: string };
    status?: GetProductsStatus | { $in?: GetProductsStatus[]; $ne?: GetProductsStatus }; // 'active' | 'inactive' | 'draft'
    /** `simple` | `variable` | `booking`. Naming it switches off the bookable-service exclusion. */
    productType?: string | { $in?: string[]; $ne?: string };
    categories?: string | { $in?: string[] };
    tags?: string | { $in?: string[] };
    supplier?: string;
    externalId?: string;
    /** Where the product came from (an integration's name). */
    source?: string | { $in?: string[] };
    /** Automatic tax type key set on the product itself. */
    taxType?: string | { $in?: string[] };
    /** `true` = flagged only; `false` = not flagged (missing counts). Switches off the default exclusion. */
    notSoldInPos?: boolean;
    /** `true` = flagged only; `false` = sold online (missing counts). */
    notSoldOnline?: boolean;
    [key: string]: any;
  };
  /** Also return products with the channel's flag (`notSoldInPos` on a till, `notSoldOnline` on a storefront). Defaults to false. */
  includeUnlisted?: boolean;
  /** Orders every match before paging. */
  sort?: { field: 'name' | 'sku' | 'barcode' | 'createdAt'; direction?: 'asc' | 'desc' };
  /** POS only: read this outlet's catalogue instead of the station's own. */
  outletId?: string;
  /** POS only: only products with a variant marked unavailable at one of these outlets. */
  unavailableAt?: string | string[];
  offset?: number;
  limit?: number;
}
```

#### `query` (optional)

A query object to filter products. The actual supported query operators depend on the database implementation (MongoDB/mongoose vs LokiJS/IndexedDB).

**Note — status.** Leave `query.status` out and only `active` products are returned, as before. Name it and it is used as written (POS only), so a product list can show inactive and draft products too. It takes one status (`active`, `inactive`, `draft`), `{ $in: [...] }` or `{ $ne: ... }`. Any other value is refused. On a website only active products are ever returned.

```typescript
getProducts({ query: { status: 'inactive' } }); // inactive only
getProducts({ query: { status: { $in: ['active', 'inactive', 'draft'] } }, sort: { field: 'status' } }); // all, by status
```

`addProductToCart` does not check a product's status, so a flow that lists inactive or draft products decides itself whether staff can sell them.

**Note:** When `query.sku` (or a `sku` field inside a `$or` branch) is supplied, the handler also matches it against variant SKUs and against the product's `barcode` field (case-insensitive) — not just the product-level `sku` field. This means a scanned barcode or a variant-level SKU will still return the parent product.

**Note — sales-channel filters.** `query.notSoldInPos` and `query.notSoldOnline` are optional product-level filters with one rule: `true` returns only products with the flag set, `false` returns only products without it — a missing field counts as `false`, and almost every product has none. Leave them out for the default behaviour. Naming the channel's flag (either value) replaces its default exclusion — `notSoldInPos` on a till, `notSoldOnline` on a storefront — so on a till `{ notSoldInPos: true }` returns them without `includeUnlisted`.

```typescript
getProducts({ query: { notSoldOnline: false } }); // sold online (flag missing or false)
getProducts({ query: { notSoldInPos: true } }); // only products not sold at the POS
```

#### `includeUnlisted` (optional)

`true` also returns products with the channel's flag (`notSoldInPos` on a till, `notSoldOnline` on a storefront), keeps flagged variants in `variants[]` and keeps products whose every variant is flagged. Defaults to `false`. It does not make them sellable — `addProductToCart` and `addBookingToCart` still refuse them. Without it, the variant stripping applies whatever the query says.

#### `sort` (optional)

Orders every matching product before `offset` and `limit` are applied, so page 2 continues where page 1 stopped.

```typescript
getProducts({ sort: { field: 'name' }, limit: 50, offset: 50 }); // second page, A to Z
getProducts({ sort: { field: 'createdAt', direction: 'desc' } }); // newest first
```

- `field` is `name`, `sku`, `barcode`, `status` or `createdAt`. `direction` is `asc` (default) or `desc`.
- The product's own field is read. A variable product keeps its SKUs and barcodes on its variants, so it usually has none of its own.
- Text ignores case, and `Item 2` comes before `Item 10`. On a POS a product without the field comes last in either direction.
- `status` orders active, draft, inactive. Only active products are returned unless `query.status` asks for the others, so sort by status together with it.
- On a website the Final POS public API sorts by `name`, `sku`, `barcode` and `createdAt`, and `total` comes back. There a product without a SKU or barcode comes first ascending and last descending. A sort by `status` is answered from the host's local copy, with no `total` (a website only lists active products).

#### `query.source` and `query.taxType` (optional)

The same filters as Manage's product list. `source` is where the product came from (an integration's name). `taxType` is the automatic tax type key set on the product itself; a product that inherits its type from a category is not matched. Each takes one value or `{ $in: [...] }`.

```typescript
getProducts({ query: { taxType: { $in: ['food', 'alcohol'] } } });
```

#### `outletId` (optional, POS only)

Reads the catalogue of another outlet instead of the station's own: the products assigned to that outlet and not hidden there, with `variant.unavailable` and `variant.stockAtOutlet` read for it. Use an `_id` from `getOutlets`. Left out = the station's outlet, as before. The cart still sells from the station's own outlet.

#### `unavailableAt` (optional, POS only)

Only products with at least one variant marked unavailable ("sold out", see `setVariantUnavailable`) at one of these outlets. One outlet id or a list. Combine it with `outletId` to list what is sold out at another outlet:

```typescript
getProducts({ outletId, unavailableAt: outletId });
```

On a website `outletId` and `unavailableAt` are refused: a storefront reads its own outlet.

#### `offset` (optional)

The number of items to skip. Defaults to 0.

#### `limit` (optional)

The maximum number of items to return. Defaults to 100.

**On a website, at most 250 per call.** A website asks the Final POS public API, which rejects a `limit` above 250 (`POST /v1/storefront/products`, documented at api.finalpos.com). The host then answers from its local copy instead, with no `total` and possibly missing the newest products. Page with `offset` and read `total` rather than asking for everything at once. A POS reads its local database and has no cap.

**Note:** The handler automatically excludes deleted products.

## Response

Each variant carries `stockAtOutlet` (FT-289): the active outlet's stock, read the way `addProductToCart` reads it — the number a sale is checked against (0 when the outlet has no stock row). Show it when `manageStock` is true and bound a quantity stepper with it; do not sum `inventory[]` (it holds every outlet).

### `GetProductsResponse`

```typescript
interface GetProductsResponse {
  products: CFProduct[];
  total?: number;
  timestamp: string;
}
```

#### `products` ([CFProduct](../../types/README.md#cfproduct)[])

Array of product objects matching the query. The actual structure may vary depending on the database implementation (MongoDB/mongoose vs LokiJS/IndexedDB).

**Tip:** You can import [`CFProduct`](../../types/README.md#cfproduct) and [`CFProductVariant`](../../types/README.md#cfproductvariant) types directly from the library:

```typescript
import { type CFProduct, type CFProductVariant } from '@final-commerce/command-frame';
```

See the [Real Data Examples](#real-data-examples) section below for actual product and variant object structures.

**Composite products** (`productType: 'composite'`) carry `composite: CFComposite` — `null` on every other product.
It is the whole picker, decided by the host: `parts[]` (`name`, `required`, `min`, `max`) → `items[]` (`name`, `cost` =
what one pick adds on top of the composite's price — its upcharge × quantity (B31), `unavailable` = null or `'deleted' | 'inactive' | 'hidden' | 'empty' | 'out_of_stock' | 'by_date' | 'fully_booked' | 'marked_sold_out'`, `choices[]` = the variants a pick may
name), plus
`available` (false = show the composite Unavailable; `fromPrice` is then null when nothing is left to price), `basePrice` (the composite's own price, set by the merchant, in every tax mode) and
`fromPrice` (the "from" price for the card).

_At the till's outlet_ (catalog-visibility, per product): a composite hidden there is not returned at all (and
`addProductToCart` / `getCompositePrice` refuse it: "<name> is not sold at this outlet"); an item whose product is hidden
there is left out of its part; a category item keeps only the products sold there — none left → `unavailable: 'empty'`;
an Optional part with nothing to pick there is not offered; a required part with nothing to pick makes the composite
`available: false`, and the host's refusal names that part ("Drink: nothing can be picked at this outlet"). A pick of an
item not offered is refused ("Composite item <id> is not offered here"). `'hidden'` stays in the type for the back office (an item hidden at an outlet), but the till leaves such items out —
a flow never receives it. A hide or show
arrives as `products` / `catalog-visibility-changed` — refetch.

_Stock at the till's outlet_ (B35): an item whose variant is tracked, not on backorder, and short of one pick's
quantity (in its pool's base units — `stockVariantId` shares a shelf) is `unavailable: 'out_of_stock'` — show it
"Sold out"; it cannot be picked. A category item is in stock while any of its products is (its `choices` are those). A unit-sold, tracked choice carries
`stockLeft` — how much its shelf still serves here, in its own unit, floored at the unit's precision (`availableIn`,
B36e): show "2.35 kg left". Absent when sold by the piece or untracked; never compute it.
Untracked variants are always in stock. A required part with nothing in stock makes the composite unavailable. At
`addProductToCart` / `getCompositePrice`, and again at the first payment, the host adds up what the whole cart takes
from each shelf (pick × item × line, plain lines on the same pool included) and refuses "<item>: only N left". A stock
move arrives as `products` / `inventory-changed` — refetch.

_Bookable items_ (B41): an item whose product is bookable is judged by seats, never stock. `composite.needsDate` is
true when the composite offers one, inside an inner composite too (BOM 1.7): show "By date" instead of a ready-to-add
state. Until a date and time is chosen such an item reads `unavailable: 'by_date'` — it still has its `choices` and
does NOT make the composite unavailable.
Ask `getCompositeAvailability` for the start times free for all of them, then `getCompositePrice` /
`addProductToCart` with `compositeSlot: { startAt }`; there an item without enough seats reads `'fully_booked'`.
A category item never hands out bookables.

_A composite inside a composite_ (BOM): an item whose variant is a composite's carries `composite` — that composite's
own `parts`, `basePrice`, `fromPrice` and `defaultPick`s, decided by the host; render it one layer down and collect
one list of picks per unit (see `addProductToCart`). The outer `fromPrice` already counts the inner one's cheapest
picks. An item whose composite holds, at some depth, the composite it sits in reads `unavailable: 'contains_itself'`
(a loop in the data): it is not offered. A category item never hands out a composite.

Each part's `defaultPick` (`{ itemId, variantId }`) is the pick to show
preselected (B29 = D36): only on a required "pick 1" part (`required`, `min = max = 1`) — its cheapest available item
(lowest `cost`, ties to the first listed); `null` on every other part, and when the cheapest is a category item. Parts
without a default show how many picks they still need (`getCompositePrice().missing`); parts in `fullPartIds` take no more. A part with `max = 1` is a
radio: picking another item replaces the pick. Show these; do not recompute prices, availability or defaults. Send the picks with
`addProductToCart({ variantId, composite: [{ itemId, variantId, quantity? }] })`.

#### `total` (number, optional)

Total number of products matching the query, ignoring `offset`/`limit`. Optional: kaching returns it on a website (from the server's count) and omits it on a POS.

#### `timestamp` (string)

ISO 8601 timestamp string (e.g., `"2024-01-01T00:00:00.000Z"`) indicating when the response was generated by the handler.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';
```

## Usage Examples

### Basic Query

Get all products (up to default limit of 100):

```typescript
import { command } from '@final-commerce/command-frame';

const result = await command.getProducts();
console.log(result.products);
```

### With Pagination

Get 50 products starting from index 0:

```typescript
const result = await command.getProducts({
  limit: 50,
  offset: 0,
});
```

### Filtered Query

Get products by name (case-insensitive regex):

```typescript
const result = await command.getProducts({
  query: {
    name: { $regex: 'coffee', $options: 'i' },
  },
});
```

## Real Data Examples

### Example Response

```json
{
  "products": [
    {
      "_id": "691df9c6c478bada1fb23d31",
      "name": "Final Coffee ",
      "description": "Premium roasted coffee beans",
      "shortDescription": "Best coffee in town",
      "productType": "variable",
      "source": "standalone",
      "companyId": "691df9c4c478bada1fb23bff",
      "minPrice": 1000,
      "maxPrice": 1000,
      "taxTable": "tax_standard",
      "categories": [
        {
          "name": "Beverages",
          "externalId": "cat_beverages"
        }
      ],
      "attributes": [
        {
          "name": "Size",
          "values": ["Regular", "Large"]
        }
      ],
      "tags": ["hot", "drink"],
      "supplier": "Coffee Co.",
      "sku": "COFFEE-MAIN",
      "variants": [
        {
          "_id": "691df9c6c478bada1fb23d55",
          "productId": "691df9c6c478bada1fb23d31",
          "price": 1000,
          "salePrice": 0,
          "isOnSale": false,
          "sku": "COFFEE-1",
          "manageStock": true,
          "externalId": "ext_coffee_1",
          "inventory": [
            {
              "warehouse": "main",
              "outletId": "outlet_1",
              "stock": 100
            }
          ],
          "attributes": [
            {
              "name": "Size",
              "value": "Regular"
            }
          ],
          "isDeleted": false
        }
      ],
      "isDeleted": false,
      "createdAt": "2024-12-03T10:00:00.000Z",
      "updatedAt": "2024-12-03T10:00:00.000Z"
    },
    {
      "_id": "691df9c6c478bada1fb23d32",
      "name": "Cool Shirt",
      "productType": "variable",
      "source": "standalone",
      "companyId": "691df9c4c478bada1fb23bff",
      "minPrice": 2000,
      "maxPrice": 2000,
      "variants": [
        {
          "_id": "691df9c6c478bada1fb23d56",
          "productId": "691df9c6c478bada1fb23d32",
          "price": 2000,
          "sku": "SHIRT-1",
          "isDeleted": false
        }
      ],
      "isDeleted": false,
      "createdAt": "2024-12-03T10:00:00.000Z",
      "updatedAt": "2024-12-03T10:00:00.000Z"
    },
    {
      "_id": "691df9c6c478bada1fb23d33",
      "name": "Final Juice",
      "productType": "variable",
      "source": "standalone",
      "companyId": "691df9c4c478bada1fb23bff",
      "minPrice": 2300,
      "maxPrice": 4200,
      "variants": [
        {
          "_id": "691df9c6c478bada1fb23d57",
          "productId": "691df9c6c478bada1fb23d33",
          "price": 2300,
          "sku": "JUICE-S",
          "isDeleted": false
        },
        {
          "_id": "691df9c6c478bada1fb23d58",
          "productId": "691df9c6c478bada1fb23d33",
          "price": 4200,
          "sku": "JUICE-L",
          "isDeleted": false
        }
      ],
      "isDeleted": false,
      "createdAt": "2024-12-03T10:00:00.000Z",
      "updatedAt": "2024-12-03T10:00:00.000Z"
    }
  ],
  "timestamp": "2025-12-04T19:23:45.123Z"
}
```

### Example Product with Variants

```json
{
  "_id": "691df9c6c478bada1fb23d31",
  "name": "Final Coffee ",
  "description": "Premium roasted coffee beans",
  "shortDescription": "Best coffee in town",
  "productType": "variable",
  "source": "standalone",
  "companyId": "691df9c4c478bada1fb23bff",
  "minPrice": 1000,
  "maxPrice": 1000,
  "taxTable": "tax_standard",
  "images": [
    "https://storage.googleapis.com/attachments-dev-1/67e3f8092d38e6eb3c4cbbc6/1759858638421_CoffeSwagShop-600x600.png"
  ],
  "categories": [
    {
      "name": "Beverages",
      "externalId": "cat_beverages"
    }
  ],
  "attributes": [
    {
      "name": "Size",
      "values": ["Regular", "Large"]
    }
  ],
  "tags": ["hot", "drink"],
  "supplier": "Coffee Co.",
  "sku": "COFFEE-MAIN",
  "variants": [
    {
      "_id": "691df9c6c478bada1fb23d55",
      "productId": "691df9c6c478bada1fb23d31",
      "price": 1000,
      "salePrice": 0,
      "isOnSale": false,
      "barcode": "123456789",
      "costPrice": 500,
      "manageStock": true,
      "externalId": "ext_coffee_1",
      "inventory": [
        {
          "warehouse": "main",
          "outletId": "outlet_1",
          "stock": 100
        }
      ],
      "allowBackorder": false,
      "images": [
        "https://storage.googleapis.com/attachments-dev-1/67e3f8092d38e6eb3c4cbbc6/1759858638421_CoffeSwagShop-600x600.png"
      ],
      "attributes": [
        {
          "name": "Size",
          "value": "Regular"
        }
      ],
      "metadata": [
        {
          "key": "roast_level",
          "value": "medium"
        }
      ],
      "isDeleted": false,
      "createdAt": "2024-12-03T10:00:00.000Z",
      "updatedAt": "2024-12-03T10:00:00.000Z"
    }
  ],
  "isDeleted": false,
  "createdAt": "2024-12-03T10:00:00.000Z",
  "updatedAt": "2024-12-03T10:00:00.000Z"
}
```

## Product Structure Reference

The structure shown above matches the `CFProduct` type (an alias of `FullProduct` from `@final-commerce/common/pos-types`) that this command's contract returns — it is a fixed, typed shape, not `any`. The same canonical shape applies regardless of the underlying database implementation (MongoDB/mongoose vs LokiJS/IndexedDB).

Key fields:

- **Attributes**: Product attributes with name and values array.
- **Metadata**: Array of key-value pairs for custom data.
- **Variants**: Product variants with their own pricing, inventory, and attributes.
- **Inventory**: Variant inventory is tracked per outlet in the `inventory` array.
- **Unavailable**: `variant.unavailable` is `true` when the variant is marked "can't be sold here right now" at the active outlet (`setVariantUnavailable`). Independent of stock — show it as unavailable and don't offer add-to-cart; `addProductToCart` refuses it with `reason: 'Marked unavailable'`.
- **ID fields**: Products and variants are keyed by `_id` (string).
- **Pricing**: `price`, `salePrice`, `costPrice`, `minPrice`, and `maxPrice` are integers in minor currency units (e.g. cents for USD) — not decimal strings.

### Stock on a measured variant is already in the selling unit

A variant sold by measure carries `unitId` (and a resolved `unit` object — see the
add-product-to-cart docs). Its `inventory[].stock` arrives ALREADY converted: the host's
ledger counts base units (grams, millilitres), but its resolver turns that into whole
servable selling units (`availableIn`) before the variant reaches an extension:

```typescript
// unit = { abbreviation: "kg", ratioToBase: 1000, precision: 3 }
// inventory[0].stock = 100   ← kilograms, not grams
const label = `${stock} ${unit.abbreviation}`; // "100 kg"
```

Never divide or multiply `stock` by `unit.ratioToBase` — the conversion already happened,
and doing it again is a thousand-fold error. A variant with no `unitId` is sold by the
piece and `stock` is the plain count.

## Error Handling

If no products match the query, the handler returns an empty array — this is a normal empty result, not an error:

```typescript
{
    products: [],
    timestamp: "2024-01-01T00:00:00.000Z"
}
```

The handler throws when `sort`, `query.status`, `outletId` or `unavailableAt` is malformed (an unknown sort field, an unknown status, an id that is not a string), and when `outletId` or `unavailableAt` is sent on a website.

The handler does not catch or swallow errors. If the underlying query fails (e.g. a database or sync error), the returned promise rejects and the error propagates to the caller.

## Notes

- Results are limited to 100 products per request by default; a website accepts at most 250 per request
- Deleted products (`isDeleted: true`) are automatically excluded
- Only products with `status: 'active'` are returned unless `query.status` names other statuses (POS only)
- Products with the channel's flag (`notSoldInPos` on a till, `notSoldOnline` on a storefront) are excluded unless `includeUnlisted: true`; so are products whose every variant has it, and flagged variants are stripped from `variants[]`
- Results are scoped to the currently active outlet, or to `outletId` when it is sent: products not assigned to that outlet, or explicitly hidden there via catalog visibility, are excluded
- Variants are included in the response; soft-deleted variants (sync tombstones) are stripped out before the response is returned

### Composite choices carry their modifiers

`composite.parts[].items[].choices[].modifiers` is the picked product's own modifier menu (same shape as
`product.modifiers`, resolved by the host). Offer it inside the picker and send the answers as
`composite[].modifiers`. A choice whose required modifier has nothing sold at this outlet is left out; an item with no
choice left is `unavailable: 'empty'`.
