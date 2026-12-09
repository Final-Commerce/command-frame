import { ExtensionPayment, ExtensionPaymentParams, ExtensionPaymentResponse } from './types';
import { assertValidMockTip, MOCK_ORDERS } from '../../demo/database';

export const mockExtensionPayment: ExtensionPayment = async (
  params?: ExtensionPaymentParams,
): Promise<ExtensionPaymentResponse> => {
  const paymentType = params?.paymentType ?? 'redeem';
  assertValidMockTip(`${paymentType}Payment`, params?.tip);
  const tip = params?.tip?.amount ?? 0;

  return {
    success: true,
    amount: params?.amount ?? null,
    tip,
    paymentType,
    order: MOCK_ORDERS[0],
    timestamp: new Date().toISOString(),
    change: 0,
    cashRounding: 0,
    saleFinalized: true,
    remainingBalance: 0,
  };
};
