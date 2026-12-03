import { renderClient as command } from '@final-commerce/command-frame';
import { jsonCommand } from './jsonCommand';
import { JsonCommandList } from './JsonCommandList';

interface VariantSetupSectionProps {
  isInIframe: boolean;
}

const COMMANDS = [
  jsonCommand({
    key: 'getProductVariants',
    title: 'Get Product Variants',
    description: 'Returns the variants of one product. Removed variants are left out unless includeDeleted is true.',
    sample: { productId: 'PRODUCT_ID', includeDeleted: false },
    call: command.getProductVariants,
  }),
  jsonCommand({
    key: 'saveProduct.variants',
    title: 'Save Product: variants',
    description:
      "Adds, changes and removes variants of one product. Adding the first variant to a simple product turns it into a variable product. stockVariantId makes a variant sell from a sibling's stock (same unit family); null gives it its own stock again.",
    sample: {
      productId: 'PRODUCT_ID',
      variants: {
        add: [],
        change: [
          { _id: 'VARIANT_ID', changes: { price: 1499, sku: 'NEW-SKU', isOnSale: false } },
          { _id: 'SINGLE_VARIANT_ID', changes: { stockVariantId: 'CASE_VARIANT_ID' } },
        ],
        remove: [],
      },
    },
    call: command.saveProduct,
  }),
  jsonCommand({
    key: 'previewVariants',
    title: 'Preview Variants',
    description:
      'Works out the variants that a set of options gives (every Size with every Colour), without saving anything. Existing variants keep their values.',
    sample: {
      selectedOptions: [
        { name: 'Size', values: ['S', 'M'] },
        { name: 'Colour', values: ['Black', 'White'] },
      ],
      existingVariants: [],
      defaults: { price: 2500, outletIds: [] },
    },
    call: command.previewVariants,
  }),
  jsonCommand({
    key: 'computeVariantChanges',
    title: 'Compute Variant Changes',
    description:
      'Compares the variants as loaded with the variants as edited and returns only the fields that changed on each, ready for variants.change in Save Product. Saves nothing.',
    sample: { original: [], edited: [] },
    call: command.computeVariantChanges,
  }),
];

export function VariantSetupSection({ isInIframe }: VariantSetupSectionProps) {
  return <JsonCommandList isInIframe={isInIframe} commands={COMMANDS} />;
}
