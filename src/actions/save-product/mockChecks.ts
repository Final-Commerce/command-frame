import { CFProduct } from '../../CommonTypes';
import { MOCK_OUTLETS, MOCK_PRODUCTS } from '../../demo/database';
import { SaveProductParams, SaveProductUpdateParams } from './types';

const CMD = 'saveProduct';

/** Integer minor units, 0 or more. `null` is refused unless `nullable`; absent is refused only when `required`. */
const assertMinor = (
  label: string,
  value: number | null | undefined,
  opts: { required?: boolean; nullable?: boolean } = {},
): void => {
  if (value === undefined || (value === null && opts.nullable)) {
    if (opts.required) throw new Error(`${CMD}: ${label} (integer minor units ≥ 0) is required`);
    return;
  }
  if (value === null || !Number.isInteger(value) || value < 0) {
    throw new Error(`${CMD}: ${label} must be an integer ≥ 0 (minor currency units)`);
  }
};

/** What the host refuses before anything is written, for the parts the mock simulates. */
export const assertSaveProductParams = (params: SaveProductParams, existing: CFProduct | undefined): void => {
  // A create only sends `add`; read both shapes as the update's.
  const variantSet: SaveProductUpdateParams['variants'] = params.variants;
  const adds = variantSet?.add ?? [];

  if (!existing) {
    const type = params.type ?? (adds.length > 0 ? 'variable' : 'simple');
    if (!params.fields?.name?.trim()) throw new Error(`${CMD}: fields.name is required to create a product`);
    if (variantSet?.change?.length || variantSet?.remove?.length) {
      throw new Error(`${CMD}: a new product has no variants to change or remove`);
    }
    if (type === 'variable' && adds.length === 0) throw new Error(`${CMD}: a variable product needs variants.add`);
    if (type !== 'variable' && adds.length === 0) assertMinor('price', params.price, { required: true });
  }
  assertMinor('price', params.price);
  assertMinor('costPrice', params.costPrice, { nullable: true });
  assertMinor('salePrice', params.salePrice);

  const knownVariantIds = new Set(MOCK_PRODUCTS.flatMap((p) => p.variants.map((v) => v._id)));
  adds.forEach((v, i) => {
    const who = v.name?.trim() || `#${i + 1}`;
    assertMinor(`variant ${who} price`, v.price, { required: true });
    assertMinor(`variant ${who} costPrice`, v.costPrice);
    assertMinor(`variant ${who} salePrice`, v.salePrice);
    if (v._id && knownVariantIds.has(v._id)) throw new Error(`${CMD}: variant ${v._id} already exists`);
    if (v._id) knownVariantIds.add(v._id);
  });

  const hasMoney = [params.price, params.costPrice, params.salePrice, params.manageStock].some((x) => x !== undefined);
  if (existing && hasMoney && (existing.variants.length !== 1 || adds.length > 0)) {
    throw new Error(`${CMD}: this product has several variants: use variants.change`);
  }

  const owned = new Set(existing?.variants.map((v) => v._id) ?? []);
  for (const { _id, changes } of variantSet?.change ?? []) {
    assertMinor(`variant ${_id} price`, changes.price);
    assertMinor(`variant ${_id} costPrice`, changes.costPrice, { nullable: true });
    assertMinor(`variant ${_id} salePrice`, changes.salePrice);
  }
  for (const id of [...(variantSet?.change ?? []).map((c) => c._id), ...(variantSet?.remove ?? [])]) {
    if (!owned.has(id)) throw new Error(`${CMD}: variant ${id} does not belong to product ${params.productId}`);
  }

  const outlets = new Set(MOCK_OUTLETS.map((o) => o.id));
  for (const id of params.outlets ?? []) {
    if (!outlets.has(id)) throw new Error(`${CMD}: ${id} is not an active outlet`);
  }
};
