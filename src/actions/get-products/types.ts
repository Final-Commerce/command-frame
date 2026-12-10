import { CFProduct } from '../../CommonTypes';

// Get Products Types

/** Product fields `getProducts` can order by. `status` orders active, draft, inactive; it needs `query.status` to return more than active products. */
export type GetProductsSortField = 'name' | 'sku' | 'barcode' | 'status' | 'createdAt';

/** A product's status. */
export type GetProductsStatus = 'active' | 'inactive' | 'draft';

export interface GetProductsSort {
  field: GetProductsSortField;
  /** Default `asc`. */
  direction?: 'asc' | 'desc';
}

export interface GetProductsParams {
  /**
   * MongoDB-like query object.
   *
   * BOOKABLE SERVICES ARE EXCLUDED unless this query mentions `productType`. A service is not
   * catalogue stock: it is sold by claiming a time with `addBookingToCart`, and
   * `addProductToCart` refuses it. Returned by default it appeared in ordinary product grids,
   * where the obvious gesture took the money and reserved nothing.
   *
   * Ask for them explicitly when the user actually wants services — a "Book" tab, a services
   * screen, a search across everything:
   *
   *   getProducts({ query: { productType: 'booking' } })   // services only
   *   getProducts({ query: { productType: { $in: ['simple', 'variable', 'booking'] } } })  // both
   *
   * Any query naming `productType` is used exactly as written.
   *
   * On a website the query runs on the server: at most 50 categories and 50 tags in one query, and a
   * name/sku search of at most 128 characters. Past that the server refuses and the host answers from
   * its local copy instead.
   */
  query?: {
    // MongoDB query fields
    name?: string | { $regex?: string; $options?: string };
    sku?: string | { $regex?: string; $options?: string };
    /**
     * Left out, only `active` products are returned. Named, it is used as written (POS only), so a product
     * list can show inactive and draft products: one status, `{ $in: [...] }` or `{ $ne: ... }`. On a website
     * only active products are ever returned.
     */
    status?: GetProductsStatus | { $in?: GetProductsStatus[]; $ne?: GetProductsStatus };
    /**
     * `simple` | `variable` | `booking` | `composite`. Naming it at all switches OFF the default exclusion
     * of bookable services — including `{ $ne: 'booking' }`, which then means what it says.
     */
    productType?: string | { $in?: string[]; $ne?: string };
    categories?: string | { $in?: string[] };
    tags?: string | { $in?: string[] };
    supplier?: string;
    externalId?: string;
    /** Where the product came from, as Manage's Source filter reads it (an integration's name). */
    source?: string | { $in?: string[] };
    /** Automatic tax type key set on the product itself. A type inherited from a category is not matched. */
    taxType?: string | { $in?: string[] };
    /**
     * Product-level flag filter. `true` = only products flagged `notSoldInPos`; `false` = only
     * products NOT flagged (a missing field counts as not flagged). On a till, naming it switches off
     * the default exclusion, so `true` works without `includeUnlisted`.
     */
    notSoldInPos?: boolean;
    /** Product-level flag filter: `true` = flagged `notSoldOnline`; `false` = sold online (missing counts). On a storefront, naming it switches off the default exclusion. */
    notSoldOnline?: boolean;
    // Text search (searches across name, sku)
    // This is handled by the handler, not directly in query
    [key: string]: any;
  };
  /**
   * The sales-channel flag follows the host channel: `notSoldInPos` on a till, `notSoldOnline` on a
   * storefront. Products with that flag are left out unless this is `true` (default `false`) or the
   * query names that flag. They still cannot be sold: `addProductToCart` / `addBookingToCart` refuse a
   * product or a variant with it. Without it, flagged variants are also stripped from `variants[]`
   * and a product whose every variant is flagged is left out — whatever the query says.
   */
  includeUnlisted?: boolean;
  /**
   * Orders every matching product before `offset` and `limit` are applied, so pages follow one order.
   * The product's own field is read (a variable product's variant SKUs are not) and text ignores case.
   * On a POS a product without the field comes last in either direction. Left out = the host's own order.
   * On a website the server sorts by `name`, `sku`, `barcode` and `createdAt` (a product without a SKU or
   * barcode comes first ascending, last descending); `status` is answered from the host's local copy,
   * with no `total`.
   */
  sort?: GetProductsSort;
  /**
   * POS only. Read the catalogue of this outlet instead of the station's own: products assigned to it and
   * not hidden there, with `variant.unavailable` and `variant.stockAtOutlet` read for it. Refused on a website.
   */
  outletId?: string;
  /**
   * POS only. Only products with at least one variant marked unavailable ("sold out", see
   * setVariantUnavailable) at one of these outlets. Refused on a website.
   */
  unavailableAt?: string | string[];
  /** Defaults to 0. */
  offset?: number;
  /** Defaults to 100. On a website at most 250: the public API refuses more and the host falls back to its local copy. */
  limit?: number;
}

export interface GetProductsResponse {
  products: CFProduct[];
  /** Total number of products matching the query, ignoring offset/limit. Returned on a website; a POS omits it. */
  total?: number;
  timestamp: string;
}

export type GetProducts = (params?: GetProductsParams) => Promise<GetProductsResponse>;
