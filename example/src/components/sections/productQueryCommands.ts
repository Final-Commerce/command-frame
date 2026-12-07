import { renderClient as command, type GetProductsParams } from '@final-commerce/command-frame';
import { jsonCommand } from './jsonCommand';

// getProducts with the options a product list needs. Replace the ids before running.
export const PRODUCT_QUERY_COMMANDS = [
  jsonCommand<GetProductsParams>({
    key: 'getProducts.sort',
    title: 'Get Products: sorted',
    description:
      'Orders every match before paging, so the second page continues the first. field is name, sku, barcode, status or createdAt; direction is asc or desc. A product without the field comes last.',
    sample: { sort: { field: 'name', direction: 'asc' }, limit: 20, offset: 0 },
    call: command.getProducts,
  }),
  jsonCommand<GetProductsParams>({
    key: 'getProducts.status',
    title: 'Get Products: inactive and draft, by status',
    description:
      'POS only. Without query.status only active products come back. Name it and it is used as written: one status (active, inactive, draft), { $in: [...] } or { $ne: ... }. Sort by status orders active, draft, inactive.',
    sample: {
      query: { status: { $in: ['active', 'inactive', 'draft'] } },
      sort: { field: 'status', direction: 'asc' },
    },
    call: command.getProducts,
  }),
  jsonCommand<GetProductsParams>({
    key: 'getProducts.filters',
    title: 'Get Products: source and tax type',
    description:
      "Manage's product list filters. source is where the product came from; taxType is the automatic tax type key set on the product itself. Each takes one value or { $in: [...] }.",
    sample: { query: { taxType: { $in: ['TAX_TYPE_KEY'] } }, sort: { field: 'createdAt', direction: 'desc' } },
    call: command.getProducts,
  }),
  jsonCommand<GetProductsParams>({
    key: 'getProducts.outlet',
    title: 'Get Products: another outlet, sold out',
    description:
      "POS only. outletId reads another outlet's catalogue instead of this station's. unavailableAt keeps only products with a variant marked unavailable (sold out) at one of the outlets given. Use an _id from Get Outlets.",
    sample: { outletId: 'OUTLET_ID', unavailableAt: ['OUTLET_ID'] },
    call: command.getProducts,
  }),
];
