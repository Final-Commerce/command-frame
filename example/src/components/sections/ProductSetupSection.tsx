import { renderClient as command } from '@final-commerce/command-frame';
import { jsonCommand } from './jsonCommand';
import { JsonCommandList } from './JsonCommandList';

interface ProductSetupSectionProps {
  isInIframe: boolean;
}

// Money is always in integer minor units: 1299 is $12.99. Replace the ids with real ones from
// getProducts / getCategories / getOutlets before running.
const COMMANDS = [
  jsonCommand({
    key: 'saveProduct.create',
    title: 'Save Product: create',
    description:
      'Creates a product of any type. Leave productId out. A simple product takes price, which becomes its one variant; a variable product takes variants.add. inventory on a variant is its opening stock per outlet. taxType must be an active automatic tax type. outlets limits where it is sold.',
    sample: {
      type: 'variable' as const,
      fields: {
        name: 'House Blend Coffee',
        description: 'Medium roast, whole bean',
        status: 'active' as const,
        taxType: 'basic_food',
        notSoldOnline: false,
      },
      variants: {
        add: [
          {
            name: '250 g',
            sku: 'HB-250',
            price: 1299,
            costPrice: 600,
            manageStock: true,
            inventory: [{ outletId: 'OUTLET_ID', stock: 24 }],
            attributes: [{ name: 'Size', value: '250 g' }],
          },
          {
            name: '1 kg',
            sku: 'HB-1000',
            price: 3999,
            costPrice: 2100,
            manageStock: true,
            attributes: [{ name: 'Size', value: '1 kg' }],
          },
        ],
      },
    },
    call: command.saveProduct,
  }),
  jsonCommand({
    key: 'saveProduct.edit',
    title: 'Save Product: edit',
    description:
      'Changes a product: send only what changes. null clears taxTable, taxType or taxExceptions. price, costPrice, salePrice and manageStock change the one variant of a simple product. outlets sets exactly where it is sold. Everything is saved or nothing is.',
    sample: {
      productId: 'PRODUCT_ID',
      fields: {
        name: 'House Blend Coffee (new bag)',
        tags: ['seasonal'],
        taxExceptions: [{ place: 'CA-QC', skip: ['CA-QC-QST'], reason: 'Not taxable in Quebec' }],
      },
      price: 1399,
      outlets: ['OUTLET_ID'],
    },
    call: command.saveProduct,
  }),
  jsonCommand({
    key: 'saveProduct.composite',
    title: 'Save Product: composite',
    description:
      'Creates a composite: a product sold as picks from parts. Each part needs min <= max and at least one item; each item names exactly one variant or category. On an edit, send a part with its _id to keep it; parts left out are removed.',
    sample: {
      type: 'composite' as const,
      fields: { name: 'Lunch Meal' },
      price: 1299,
      composite: {
        parts: [
          {
            name: 'Main',
            required: true,
            min: 1,
            max: 1,
            items: [{ variantId: 'VARIANT_ID', quantity: 1, extraCharge: 0 }],
          },
          {
            name: 'Drink',
            required: false,
            min: 0,
            max: 1,
            items: [{ categoryId: 'CATEGORY_ID', quantity: 1, extraCharge: 150 }],
          },
        ],
      },
    },
    call: command.saveProduct,
  }),
  jsonCommand({
    key: 'saveProduct.booking',
    title: 'Save Product: booking',
    description:
      'Creates a bookable product with its shared rule set and the resources that can serve it. Each resource must work in at least one outlet the product is sold at.',
    sample: {
      type: 'booking' as const,
      fields: { name: 'Massage, 60 min' },
      price: 9000,
      booking: { bookingRulesId: 'BOOKING_RULES_ID', resourceIds: ['RESOURCE_ID'] },
    },
    call: command.saveProduct,
  }),
  jsonCommand({
    key: 'deleteProduct',
    title: 'Delete Product',
    description:
      'Removes the product and all of its variants from sale; a composite also loses its parts. Stock rows are kept. Refused while a booking is still ahead of it.',
    sample: { productId: 'PRODUCT_ID' },
    call: command.deleteProduct,
  }),
  jsonCommand({
    key: 'getProductVisibility',
    title: 'Get Product Visibility',
    description: 'Returns the outlets a product is sold at and the ones it is hidden from.',
    sample: { productId: 'PRODUCT_ID' },
    call: command.getProductVisibility,
  }),
];

export function ProductSetupSection({ isInIframe }: ProductSetupSectionProps) {
  return <JsonCommandList isInIframe={isInIframe} commands={COMMANDS} />;
}
