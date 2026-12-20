import type { TaxException } from '@final-commerce/common';
import { CFProduct } from '../../CommonTypes';

/**
 * A province tax exception as sent: turns some automatic out-of-province taxes off for one ship-to
 * province, e.g. `{ place: 'CA-QC', skip: ['CA-QC-QST'] }`. Common's `TaxException` without `setBy` and
 * `setAt`, which the host adds. `place` is a province code `CA-XX` with automatic rates in the tax table;
 * `skip` lists tax codes charged there, at least one, no repeats; `reason` is at most 200 characters.
 */
export type CFTaxExceptionInput = Omit<TaxException, 'setBy' | 'setAt' | 'reason'> & { reason?: string | null };

/**
 * Product fields an update may change: the updatable fields of the data-layer `Product` (what public-api's
 * generated UpdateDto takes). Only the fields sent change. Server-owned fields (`productType`, `source`,
 * `currency`, `minorUnits`, `minPrice`, `maxPrice`) are never sent.
 */
export interface SaveProductUpdateFields {
  name?: string;
  description?: string;
  shortDescription?: string;
  categories?: string[];
  /** `null` clears it: no tax table means not taxed. */
  taxTable?: string | null;
  images?: string[];
  status?: 'active' | 'inactive' | 'draft';
  /** On a product with one variant these are that variant's fields. */
  sku?: string;
  barcode?: string;
  tags?: string[];
  /** Hidden from the till / from the website. */
  notSoldInPos?: boolean;
  notSoldOnline?: boolean;
  /** Key of an active automatic tax type, e.g. `standard` or `basic_food`. `null` clears it. */
  taxType?: string | null;
  /** Replaces the whole list. `null` or `[]` clears it. */
  taxExceptions?: CFTaxExceptionInput[] | null;
  /** A live variant of this product, shown first. */
  defaultVariantId?: string;
}

/**
 * Product fields of a create: `name` is required (the data-layer `Product` requires it). Nothing can be cleared
 * yet, so no `null`s. `status` defaults to `active`.
 */
export interface SaveProductCreateFields extends Omit<
  SaveProductUpdateFields,
  'name' | 'taxTable' | 'taxType' | 'taxExceptions' | 'defaultVariantId'
> {
  name: string;
  taxTable?: string;
  taxType?: string;
  taxExceptions?: CFTaxExceptionInput[];
  /** The `_id` of one of `variants.add`, shown first. */
  defaultVariantId?: string;
}

/** A new variant. */
export interface SaveProductVariantInput {
  /** Optional client id, so `defaultVariantId` or a sibling's `stockVariantId` can name it. */
  _id?: string;
  /** A label for hosts that show one. The data-layer `Variant` has no name: a variant needs a name or attributes. */
  name?: string;
  sku?: string;
  barcode?: string;
  /** Integer minor units. */
  price: number;
  costPrice?: number;
  salePrice?: number;
  images?: string[];
  manageStock?: boolean;
  allowBackorder?: boolean;
  /** Opening stock per active outlet, written as sent (no stock movement is recorded). Other outlets start at 0. */
  inventory?: { outletId: string; stock: number }[];
  attributes?: { name: string; value: string }[];
  isOnSale?: boolean;
  notSoldInPos?: boolean;
  notSoldOnline?: boolean;
  /** Selling unit; absent = by the piece (`EA`). */
  unitId?: string;
  /** Draw stock from this sibling variant (same product, same unit family, one hop). */
  stockVariantId?: string;
}

/**
 * The fields of one variant an update may change: the updatable fields of the data-layer `Variant`, plus
 * `manageStock` (kept on its stock rows). `productId`, `currency`, `minorUnits` and `costPriceUpdatedAt` are the
 * server's and are refused. `costPrice: null` clears the cost; `stockVariantId: null` makes the variant hold its
 * own stock again.
 */
export interface CFVariantChanges {
  sku?: string;
  barcode?: string;
  /** Integer minor units. */
  price?: number;
  costPrice?: number | null;
  salePrice?: number;
  isOnSale?: boolean;
  images?: string[];
  attributes?: { name: string; value: string }[];
  allowBackorder?: boolean;
  notSoldInPos?: boolean;
  notSoldOnline?: boolean;
  manageStock?: boolean;
  unitId?: string;
  stockVariantId?: string | null;
}

/** One pick rule of a composite, as hub-api's composite save takes it. */
export interface SaveCompositePartInput {
  /** A saved part being kept. Absent = a new part. */
  _id?: string;
  name?: string;
  required: boolean;
  /** Minimum picks, 0 or more. */
  min: number;
  /** Maximum picks, at least 1 and at least `min`. */
  max: number;
  /** At least one. Array order is the order shown. */
  items: SaveCompositeItemInput[];
}

/** One choice inside a part: exactly one of `variantId` or `categoryId`. */
export interface SaveCompositeItemInput {
  variantId?: string;
  categoryId?: string;
  /** Units per pick, in the variant's selling unit. Whole for a category, a composite or a by-the-piece variant. */
  quantity: number;
  /** Upcharge per unit, integer minor units, 0 or more. */
  extraCharge: number;
}

/** Booking setup of a booking product. */
export interface SaveProductBookingInput {
  /** The shared rule set. On an update `null` detaches it. */
  bookingRulesId?: string | null;
  /** Replaces the resources that can serve this product. At least one. */
  resourceIds?: string[];
}

/** A new product: no `productId`. `fields.name` is required, and `price` too unless it is `variable`. */
export interface SaveProductCreateParams {
  productId?: undefined;
  /** Default: `variable` when `variants.add` is sent, else `simple`. Fixed once created. */
  type?: 'simple' | 'variable' | 'booking' | 'composite';
  fields: SaveProductCreateFields;
  /** The one variant of a simple, booking or composite product. Integer minor units. */
  price?: number;
  costPrice?: number;
  salePrice?: number;
  manageStock?: boolean;
  /** Variable products: the variants to create. */
  variants?: { add: SaveProductVariantInput[] };
  /** Absent = sold at every outlet. An array = sold at exactly these outlets; `[]` hides it everywhere. */
  outlets?: string[];
  /** Booking products. */
  booking?: SaveProductBookingInput;
  /** Composite products: required, with at least one part. */
  composite?: { parts: SaveCompositePartInput[] };
}

/** A change to an existing product: only what is sent changes. The product type never changes. */
export interface SaveProductUpdateParams {
  productId: string;
  type?: undefined;
  fields?: SaveProductUpdateFields;
  /** Shortcuts for a product with one variant (simple, booking, composite): they change that variant. */
  price?: number;
  /** `null` clears the cost. */
  costPrice?: number | null;
  salePrice?: number;
  manageStock?: boolean;
  /** Variable products. Additions dense-seed inventory at every active outlet. */
  variants?: {
    add?: SaveProductVariantInput[];
    change?: { _id: string; changes: CFVariantChanges }[];
    /** Soft-deletes the variants and their inventory rows. */
    remove?: string[];
  };
  /** Absent = leave as is. An array = sold at exactly these outlets; `[]` hides it everywhere, as on create. */
  outlets?: string[];
  /** Booking products. */
  booking?: SaveProductBookingInput;
  /** Composite products: replaces every part and item. */
  composite?: { parts: SaveCompositePartInput[] };
}

/** Without `productId` a product is created; with one, only what is sent changes. */
export type SaveProductParams = SaveProductCreateParams | SaveProductUpdateParams;

export interface SaveProductResponse {
  success: boolean;
  product: CFProduct;
  /** Variant ids written, per bucket. */
  added: string[];
  changed: string[];
  deleted: string[];
  timestamp: string;
}

export type SaveProduct = (params: SaveProductParams) => Promise<SaveProductResponse>;
