import { CFProduct, CFProductType, CFProductVariant, CurrencyCode } from '../../CommonTypes';
import { MOCK_COMPANY, MOCK_OUTLETS, MOCK_PRODUCTS, safeSerialize } from '../../demo/database';
import { assertSaveProductParams } from './mockChecks';
import {
  SaveProduct,
  SaveProductUpdateFields,
  SaveProductParams,
  SaveProductResponse,
  SaveProductUpdateParams,
  SaveProductVariantInput,
  CFVariantChanges,
} from './types';

const TYPES = {
  simple: CFProductType.SIMPLE,
  variable: CFProductType.VARIABLE,
  booking: CFProductType.BOOKING,
  composite: CFProductType.COMPOSITE,
};

// Inventory is dense-seeded across ALL active outlets at 0, never only the outlets the caller listed.
const newVariant = (input: SaveProductVariantInput, index: number): CFProductVariant => {
  const _id = input._id || `mock_variant_${Date.now()}_${index}`;
  return {
    _id,
    sku: input.sku || '',
    barcode: input.barcode,
    price: input.price,
    costPrice: input.costPrice,
    salePrice: input.salePrice ?? 0,
    isOnSale: input.isOnSale ?? false,
    manageStock: input.manageStock ?? false,
    allowBackorder: input.allowBackorder ?? false,
    externalId: `ext_${_id}`,
    images: input.images || [],
    attributes: input.attributes || [],
    metadata: [],
    inventory: MOCK_OUTLETS.map((o) => {
      const opening = input.inventory?.find((i) => i.outletId === o.id);
      return { warehouse: 'main', outletId: o.id, stock: opening?.stock ?? 0 };
    }),
  };
};

// `null` clears the cost or the stock source: absent on the returned variant.
const changeVariant = (variant: CFProductVariant, changes: CFVariantChanges): CFProductVariant => {
  const { costPrice, stockVariantId, ...rest } = changes;
  return {
    ...variant,
    ...rest,
    ...(costPrice !== undefined ? { costPrice: costPrice ?? undefined } : {}),
    ...(stockVariantId !== undefined ? { stockVariantId: stockVariantId ?? undefined } : {}),
  };
};

const applyFields = (product: CFProduct, fields: SaveProductUpdateFields): CFProduct => ({
  ...product,
  name: fields.name ?? product.name,
  description: fields.description ?? product.description,
  shortDescription: fields.shortDescription ?? product.shortDescription,
  categories: fields.categories ? fields.categories.map((c) => ({ name: c, externalId: c })) : product.categories,
  // CFProduct.taxTable is a string: a cleared table reads as ''.
  taxTable: fields.taxTable !== undefined ? (fields.taxTable ?? '') : product.taxTable,
  images: fields.images ?? product.images,
  status: fields.status ?? product.status,
  sku: fields.sku ?? product.sku,
  tags: fields.tags ?? product.tags,
});

/** Mock of the one product save. Booking links, composite parts and outlet visibility are checked lightly and not simulated. */
export const mockSaveProduct: SaveProduct = async (params: SaveProductParams): Promise<SaveProductResponse> => {
  console.log('[Mock] saveProduct called', params);

  const existing = params.productId ? MOCK_PRODUCTS.find((p) => p._id === params.productId) : undefined;
  if (params.productId && !existing) throw new Error(`saveProduct: product ${params.productId} not found`);
  assertSaveProductParams(params, existing);

  // A create only sends `add`; read both shapes as the update's.
  const variantSet: SaveProductUpdateParams['variants'] = params.variants;
  const additions = variantSet?.add ?? [];
  const removed = (variantSet?.remove ?? []).filter((id) => existing?.variants.some((v) => v._id === id));
  const shortcut: CFVariantChanges = {
    ...(params.price !== undefined ? { price: params.price } : {}),
    ...(params.costPrice !== undefined ? { costPrice: params.costPrice } : {}),
    ...(params.salePrice !== undefined ? { salePrice: params.salePrice } : {}),
    ...(params.manageStock !== undefined ? { manageStock: params.manageStock } : {}),
  };

  let product: CFProduct;
  let added: string[];
  let changed: string[] = [];
  if (!existing) {
    const type = params.type ?? (additions.length > 0 ? 'variable' : 'simple');
    const inputs: SaveProductVariantInput[] =
      additions.length > 0
        ? additions
        : [
            {
              name: params.fields?.name ?? '',
              price: params.price ?? 0, // checked above: required when there is no variants.add
              costPrice: params.costPrice ?? undefined,
              salePrice: params.salePrice,
              manageStock: params.manageStock,
              sku: params.fields?.sku,
              barcode: params.fields?.barcode,
            },
          ];
    const variants = inputs.map(newVariant);
    const productId = 'mock_product_' + Date.now();
    product = applyFields(
      {
        _id: productId,
        companyId: MOCK_COMPANY.id!,
        externalId: `ext_${productId}`,
        currency: CurrencyCode.USD,
        minorUnits: 2,
        name: '',
        categories: [],
        taxTable: '',
        images: [],
        status: 'active',
        tags: [],
        productType: TYPES[type],
        attributes: [],
        variants,
      },
      params.fields ?? {},
    );
    added = variants.map((v) => v._id);
    MOCK_PRODUCTS.push(product);
  } else {
    const live = existing.variants.filter((v) => !removed.includes(v._id));
    const only = existing.variants.length === 1 ? existing.variants[0]._id : undefined;
    const changes = [...(variantSet?.change ?? [])];
    if (only && Object.keys(shortcut).length > 0) changes.push({ _id: only, changes: shortcut });
    const fresh = additions.map(newVariant);
    product = applyFields(
      {
        ...existing,
        productType: fresh.length > 0 ? CFProductType.VARIABLE : existing.productType,
        variants: [
          ...live.map((v) =>
            changes.filter((c) => c._id === v._id).reduce((acc, c) => changeVariant(acc, c.changes), v),
          ),
          ...fresh,
        ],
      },
      params.fields ?? {},
    );
    added = fresh.map((v) => v._id);
    changed = [...new Set(changes.map((c) => c._id).filter((id) => live.some((v) => v._id === id)))];
    MOCK_PRODUCTS[MOCK_PRODUCTS.indexOf(existing)] = product;
  }

  return {
    success: true,
    product: safeSerialize(product),
    added,
    changed,
    deleted: removed,
    timestamp: new Date().toISOString(),
  };
};
