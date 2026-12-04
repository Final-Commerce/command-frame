import { ExtensionPayment, ExtensionPaymentParams, ExtensionPaymentResponse } from './types';
import { MOCK_ORDERS } from '../../demo/database';

export const mockExtensionPayment: ExtensionPayment = async (
  params?: ExtensionPaymentParams,
): Promise<ExtensionPaymentResponse> => {
  const paymentType = params?.paymentType ?? 'redeem';
  // Same rule as the host: a tip is 0 ("no tip": no prompt, nothing recorded) or a positive integer.
  const tip = params?.tip?.amount ?? 0;
  if (params?.tip !== undefined && (!Number.isInteger(tip) || tip < 0)) {
    throw new Error(`${paymentType}Payment: tip.amount must be 0 (no tip) or a positive integer (minor units)`);
  }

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
