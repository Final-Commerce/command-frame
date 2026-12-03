import { CFProduct, CFProductVariant } from '../../CommonTypes';

/**
 * A province tax exception as sent: turns some automatic out-of-province taxes off for one ship-to
 * province, e.g. `{ place: 'CA-QC', skip: ['CA-QC-QST'] }`. The host adds `setBy` and `setAt`.
 */
export interface CFTaxExceptionInput {
  /** Province code `CA-XX` with automatic rates in the tax table. */
  place: string;
  /** Tax codes charged in that province, at least one, no repeats. */
  skip: string[];
  /** At most 200 characters. */
  reason?: string | null;
}

/** Product-level fields. On an update only the fields sent change. */
export interface SaveProductFields {
  /** Required on create. */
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
  /** A live variant of this product, shown first. On create, the `_id` of one of `variants.add`. */
  defaultVariantId?: string;
}

/** A new variant. */
export interface SaveProductVariantInput {
  /** Optional client id, so `defaultVariantId` or a sibling's `stockVariantId` can name it. */
  _id?: string;
  name: string;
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
 * The fields of one variant change. `costPrice: null` clears the cost; `stockVariantId: null` makes the
 * variant hold its own stock again.
 */
export type CFVariantChanges = Partial<Omit<CFProductVariant, '_id' | 'costPrice' | 'stockVariantId'>> & {
  costPrice?: number | null;
  stockVariantId?: string | null;
};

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

export interface SaveProductParams {
  /** The product to change. Absent = create a new product. */
  productId?: string;
  /** Create only. Default: `variable` when `variants.add` is sent, else `simple`. */
  type?: 'simple' | 'variable' | 'booking' | 'composite';
  fields?: SaveProductFields;
  /**
   * Shortcuts for a product with one variant (simple, booking, composite): they change that variant.
   * `price` is required when creating one.
   */
  price?: number;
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
  /** Absent = leave as is. An array (including `[]` = everywhere) = sold at exactly these outlets. */
  outlets?: string[];
  /** Booking products. */
  booking?: {
    /** The shared rule set. `null` detaches it. */
    bookingRulesId?: string | null;
    /** Replaces the resources that can serve this product. */
    resourceIds?: string[];
  };
  /** Composite products: replaces every part and item. Required when creating one. */
  composite?: { parts: SaveCompositePartInput[] };
}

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
