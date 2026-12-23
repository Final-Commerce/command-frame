import { PaymentStatus } from '@final-commerce/common/pos-types';
import { CreateSubscription, CreateSubscriptionParams, CreateSubscriptionResponse } from './types';
import { MOCK_CUSTOMERS, mockPublishEvent, resetMockCart } from '../../demo/database';

export const mockCreateSubscription: CreateSubscription = async (
  params: CreateSubscriptionParams,
): Promise<CreateSubscriptionResponse> => {
  console.log('[Mock] createSubscription called', params);
  const timestamp = new Date().toISOString();
  // Same refusals and texts as the host, resolved instead of thrown. The till's and the server's checks are not copied.
  if (!params?.customerId || !params.planId) {
    return { success: false, reason: 'customerId and planId are required', timestamp };
  }
  const quantity = params.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { success: false, reason: 'quantity must be a whole number from 1', timestamp };
  }
  const method = params.firstPayment?.method;
  if (method !== 'link') {
    return {
      success: false,
      reason: "firstPayment.method must be 'link': period 1 is not paid on the terminal",
      timestamp,
    };
  }
  // The link goes to the customer's email; one without gets the typed one saved, as on the till.
  const customer = MOCK_CUSTOMERS.find(({ _id }) => _id === params.customerId);
  const linkEmail = customer?.email || params.email?.trim();
  if (!linkEmail)
    return { success: false, reason: 'The customer has no email: type the email the link goes to', timestamp };
  if (customer && !customer.email) customer.email = linkEmail;
  // The till rings the plan up, makes the cart period 1's order and clears it; the mock prices nothing.
  resetMockCart();
  mockPublishEvent('cart', 'cart-created', {});
  return {
    success: true,
    subscriptionId: `sub_${Date.now()}`,
    status: 'incomplete',
    orderId: `order_${Date.now()}`,
    linkEmail,
    firstPayment: {
      status: PaymentStatus.LINK_READY,
      paymentLink: {
        url: `https://mock.finalpos.dev/pay/sub_${Date.now()}`,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
      delivery: { email: 'sent' },
    },
    timestamp,
  };
};
