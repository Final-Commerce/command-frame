import { PaymentStatus } from '@final-commerce/common/pos-types';
import {
  ResendSubscriptionPaymentLink,
  ResendSubscriptionPaymentLinkParams,
  ResendSubscriptionPaymentLinkResponse,
} from './types';

export const mockResendSubscriptionPaymentLink: ResendSubscriptionPaymentLink = async (
  params: ResendSubscriptionPaymentLinkParams,
): Promise<ResendSubscriptionPaymentLinkResponse> => {
  console.log('[Mock] resendSubscriptionPaymentLink called', params);
  const timestamp = new Date().toISOString();
  // Same refusal and text as the host. The server's checks (is the link still live) are not copied.
  if (!params?.subscriptionId) return { success: false, reason: 'subscriptionId is required', timestamp };
  return {
    success: true,
    firstPayment: {
      status: PaymentStatus.LINK_READY,
      paymentLink: {
        url: `https://mock.finalpos.dev/pay/${params.subscriptionId}`,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
      delivery: { email: 'sent' },
    },
    timestamp,
  };
};
