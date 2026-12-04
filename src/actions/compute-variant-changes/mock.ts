import { CFProductVariant } from '../../CommonTypes';
import type { CFVariantChanges } from '../save-product/types';
import { ComputeVariantChanges, ComputeVariantChangesParams, ComputeVariantChangesResponse } from './types';

type Attribute = { name: string; value: string };

const sameAttributes = (a: Attribute[], b: Attribute[]): boolean => {
  const key = (attrs: Attribute[]) =>
    attrs
      .map((x) => `${x.name}:${x.value}`)
      .sort()
      .join('|');
  return key(a) === key(b);
};

/** A variant read as `CFVariantChanges`: an absent field reads as its default, so absent and default never differ. */
const asChanges = (v: CFProductVariant): Required<Omit<CFVariantChanges, 'price' | 'salePrice'>> => ({
  sku: v.sku ?? '',
  barcode: v.barcode ?? '',
  costPrice: v.costPrice ?? null,
  isOnSale: v.isOnSale ?? false,
  images: v.images ?? [],
  attributes: (v.attributes ?? []).map((a) => ({ name: a.name, value: a.value ?? '' })),
  allowBackorder: v.allowBackorder ?? false,
  notSoldInPos: v.notSoldInPos ?? false,
  notSoldOnline: v.notSoldOnline ?? false,
  manageStock: v.manageStock ?? false,
  unitId: v.unitId || 'EA',
  stockVariantId: v.stockVariantId || null,
});

const diff = (original: CFProductVariant, edited: CFProductVariant): CFVariantChanges => {
  const was = asChanges(original);
  const now = asChanges(edited);
  const changes: CFVariantChanges = {};
  if (typeof edited.price === 'number' && edited.price !== original.price) changes.price = edited.price;
  if (typeof edited.salePrice === 'number' && edited.salePrice !== original.salePrice) {
    changes.salePrice = edited.salePrice;
  }
  if (now.sku !== was.sku) changes.sku = now.sku;
  if (now.barcode !== was.barcode) changes.barcode = now.barcode;
  if (now.costPrice !== was.costPrice) changes.costPrice = now.costPrice;
  if (now.isOnSale !== was.isOnSale) changes.isOnSale = now.isOnSale;
  if (now.images.join('|') !== was.images.join('|')) changes.images = now.images;
  if (!sameAttributes(now.attributes, was.attributes)) changes.attributes = now.attributes;
  if (now.allowBackorder !== was.allowBackorder) changes.allowBackorder = now.allowBackorder;
  if (now.notSoldInPos !== was.notSoldInPos) changes.notSoldInPos = now.notSoldInPos;
  if (now.notSoldOnline !== was.notSoldOnline) changes.notSoldOnline = now.notSoldOnline;
  if (now.manageStock !== was.manageStock) changes.manageStock = now.manageStock;
  if (now.unitId !== was.unitId) changes.unitId = now.unitId;
  if (now.stockVariantId !== was.stockVariantId) changes.stockVariantId = now.stockVariantId;
  return changes;
};

export const mockComputeVariantChanges: ComputeVariantChanges = async (
  params: ComputeVariantChangesParams,
): Promise<ComputeVariantChangesResponse> => {
  console.log('[Mock] computeVariantChanges called', params);

  const originalById = new Map(params.original.map((v) => [v._id, v]));
  const changes: ComputeVariantChangesResponse['changes'] = [];
  for (const edited of params.edited) {
    const original = originalById.get(edited._id);
    if (!original) continue;
    const fieldChanges = diff(original, edited);
    if (Object.keys(fieldChanges).length > 0) changes.push({ _id: edited._id, changes: fieldChanges });
  }

  return { success: true, changes, timestamp: new Date().toISOString() };
};
