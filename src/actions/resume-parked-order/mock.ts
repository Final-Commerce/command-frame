import { ResumeParkedOrder, ResumeParkedOrderParams, ResumeParkedOrderResponse } from './types';
import { MOCK_PARKED_ORDERS, MOCK_CART, MOCK_PRODUCTS, resetMockCart, mockPublishEvent } from '../../demo/database';
import type { CFActiveOrder } from '../../CommonTypes';

/**
 * Best-effort Order -> MOCK_CART mapping shared by the resume mocks.
 */
export const restoreMockCartFromOrder = (orderToResume: CFActiveOrder): void => {
  resetMockCart();

  MOCK_CART.customer = orderToResume.customer as any; // Cast if needed

  MOCK_CART.products = orderToResume.lineItems.map(
    (li) =>
      ({
        id: li.productId,
        name: li.name,
        quantity: li.quantity,
        price: li.price,
        internalId: li.internalId || li.productId,
        variantId: li.variantId,
        sku: li.sku,
        images: [li.image],
        stock: 100,
        taxTableId: '',
        attributes: li.attributes,
      }) as any,
  );

  MOCK_CART.nonRevenueItems = (orderToResume.nonRevenueItems ?? []).map((line) => ({ ...line }));
  if (orderToResume.summary.payoutTotal != null) MOCK_CART.payoutTotal = orderToResume.summary.payoutTotal;
  MOCK_CART.subtotal = orderToResume.summary.subtotalAfterFees;
  MOCK_CART.total = orderToResume.summary.total;
  MOCK_CART.amountToBeCharged = Math.max(0, MOCK_CART.total);
  MOCK_CART.remainingBalance = Math.max(0, MOCK_CART.total);
};

export const mockResumeParkedOrder: ResumeParkedOrder = async (
  params?: ResumeParkedOrderParams,
): Promise<ResumeParkedOrderResponse> => {
  console.log('[Mock] resumeParkedOrder called', params);

  const orderId = params?.orderId;
  let orderToResume = null;
  let index = -1;

  if (orderId) {
    index = MOCK_PARKED_ORDERS.findIndex((o) => o._id === orderId);
    if (index !== -1) orderToResume = MOCK_PARKED_ORDERS[index];
  } else {
    // Resume last if no ID
    if (MOCK_PARKED_ORDERS.length > 0) {
      index = MOCK_PARKED_ORDERS.length - 1;
      orderToResume = MOCK_PARKED_ORDERS[index];
    }
  }

  if (!orderToResume) {
    throw new Error('Parked order not found');
  }

  // Same refusal and text as the host, before anything is restored: the parked order stays.
  const notSoldNames = orderToResume.lineItems
    .filter((li) =>
      MOCK_PRODUCTS.some((p) => p.variants.some((v) => v._id === li.variantId && (p.notSoldInPos || v.notSoldInPos))),
    )
    .map((li) => li.name);
  if (notSoldNames.length) throw new Error(`${notSoldNames.join(', ')} is not sold in POS`);

  restoreMockCartFromOrder(orderToResume);

  // Remove from parked
  MOCK_PARKED_ORDERS.splice(index, 1);

  // Refresh the restored cart and the order lists.
  mockPublishEvent('cart', 'parked-order-resumed', { orderId });
  mockPublishEvent('orders', 'parked-order-resumed', { orderId });

  return {
    success: true,
    order: orderToResume,
    timestamp: new Date().toISOString(),
  };
};
