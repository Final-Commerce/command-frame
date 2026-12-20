import { renderClient as command } from '@final-commerce/command-frame';
import { jsonCommand } from './jsonCommand';
import { JsonCommandList } from './JsonCommandList';

interface StockSectionProps {
  isInIframe: boolean;
}

const COMMANDS = [
  jsonCommand({
    key: 'getInventory',
    title: 'Get Inventory',
    description:
      'Returns the stock rows of a product: one per variant and outlet. Narrow it with variantId or outletId.',
    sample: { productId: 'PRODUCT_ID' },
    call: command.getInventory,
  }),
  jsonCommand({
    key: 'adjustInventory',
    title: 'Adjust Inventory',
    description:
      "Changes the stock of one variant at this station's outlet and records why. add / subtract change it by amount, set recounts it. The reason must match: STOCK_RECEIVED adds, DAMAGE / THEFT / LOSS subtract, INVENTORY_RECOUNT sets.",
    sample: {
      variantId: 'VARIANT_ID',
      amount: '12',
      stockType: 'add' as const,
      specificAction: 'STOCK_RECEIVED' as const,
    },
    call: command.adjustInventory,
  }),
  jsonCommand({
    key: 'getStockHistory',
    title: 'Get Stock History',
    description: 'Lists the stock movements of a product, newest first, with the count after each one.',
    sample: { productId: 'PRODUCT_ID', limit: 20, offset: 0 },
    call: command.getStockHistory,
  }),
];

export function StockSection({ isInIframe }: StockSectionProps) {
  return <JsonCommandList isInIframe={isInIframe} commands={COMMANDS} />;
}
