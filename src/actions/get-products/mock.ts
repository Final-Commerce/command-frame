import { GetProducts, GetProductsParams, GetProductsResponse } from './types';
import { MOCK_PRODUCTS, mockCompositeAtOutlet, mockHiddenProductIds, safeSerialize } from '../../demo/database';
import { resolveUnit } from '@final-commerce/common';

export const mockGetProducts: GetProducts = async (params?: GetProductsParams): Promise<GetProductsResponse> => {
  console.log('[Mock] getProducts called', params);

  // Simple filter simulation. Like the host: a product hidden at this outlet is left out, and a composite offers only
  // what is sold here.
  const hidden = mockHiddenProductIds();
  let products = MOCK_PRODUCTS.filter((p) => !hidden.has(p._id)).map((p) =>
    // B43: the host never hands a composite modifiers of its own.
    p.composite ? { ...p, modifiers: [], composite: mockCompositeAtOutlet(p.composite, hidden) } : p,
  );
  const query = params?.query || {};

  // Same rule as the real host: a bookable service is not catalogue stock and is left out unless
  // the query names `productType`. Mirrored here on purpose — a mock that hands back services the
  // device withholds is how a flow gets built around a grid that cannot exist.
  if (!JSON.stringify(query).includes('productType')) {
    products = products.filter((p) => (p as { productType?: string }).productType !== 'booking');
  }

  // Same as the host: `true` = flagged, `false` = not flagged (missing counts).
  for (const flag of ['notSoldInPos', 'notSoldOnline'] as const) {
    if (typeof query[flag] === 'boolean') products = products.filter((p) => !!p[flag] === query[flag]);
  }
  if (!params?.includeUnlisted) {
    // Same as the host: flagged variants are stripped, a product left with none is dropped.
    if (query.notSoldInPos === undefined) products = products.filter((p) => !p.notSoldInPos);
    products = products
      .filter((p) => !p.variants.length || p.variants.some((v) => !v.notSoldInPos))
      .map((p) => ({ ...p, variants: p.variants.filter((v) => !v.notSoldInPos) }));
  }

  if (query.searchValue) {
    const search = String(query.searchValue).toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(search) || p.sku?.toLowerCase().includes(search));
  }

  if (query.categories) {
    // Handle categories filter: { $in: [...] } or direct string
    const catFilter = query.categories;
    if (typeof catFilter === 'string') {
      products = products.filter((p) => (p.categories || []).some((c) => c.name === catFilter));
    } else if (typeof catFilter === 'object' && '$in' in catFilter) {
      const inList = (catFilter as any).$in as string[];
      products = products.filter((p) => (p.categories || []).some((c) => inList.includes(c.name)));
    } else if (typeof catFilter === 'object' && '$contains' in catFilter) {
      const containsVal = (catFilter as any).$contains as string;
      products = products.filter((p) => (p.categories || []).some((c) => c.name.includes(containsVal)));
    }
  }

  // Same as the host: active only, unless the query names a status.
  const status = query.status ?? 'active';
  products = products.filter((p) => {
    const own = (p as { status?: string }).status ?? 'active';
    if (typeof status === 'string') return own === status;
    return (!status.$in || (status.$in as string[]).includes(own)) && (status.$ne === undefined || own !== status.$ne);
  });

  // Same as the host: one value or `{ $in }`, on the product's own field.
  for (const field of ['source', 'taxType'] as const) {
    const wanted = query[field];
    if (wanted === undefined) continue;
    const values: string[] = typeof wanted === 'string' ? [wanted] : (wanted.$in ?? []);
    products = products.filter((p) => values.includes((p as Record<string, any>)[field]));
  }

  // Same as the host: the whole match is ordered before it is paged, and a product without the field comes last.
  if (params?.sort) {
    const { field, direction } = params.sort;
    const mult = direction === 'desc' ? -1 : 1;
    const read = (p: Record<string, any>): string => String(p[field] ?? '').trim();
    products = [...products].sort((a, b) => {
      const [x, y] = [read(a), read(b)];
      if (!x || !y) return x === y ? 0 : x ? -1 : 1;
      return x.localeCompare(y, undefined, { numeric: true, sensitivity: 'base' }) * mult;
    });
  }

  const total = products.length;
  const offset = params?.offset ?? 0;
  const limit = params?.limit ?? 100;
  const paged = products.slice(offset, offset + limit);

  // Mirror the real host's attachUnits: storage carries only `unitId`, the wire shape
  // adds the RESOLVED unit (abbreviation, ratioToBase, precision) so a card can label
  // stock and a quantity input can pick its step. Unresolvable ids pass through bare
  // rather than killing the page — same stance as the host's per-variant catch.
  const withUnits = safeSerialize(paged).map((product: any) => ({
    ...product,
    variants: (product.variants ?? []).map((variant: any) => {
      if (!variant.unitId) return variant;
      try {
        return { ...variant, unit: resolveUnit(variant.unitId) };
      } catch {
        return variant;
      }
    }),
  }));

  return {
    products: withUnits,
    total,
    timestamp: new Date().toISOString(),
  };
};
