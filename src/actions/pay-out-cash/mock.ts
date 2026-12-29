import {
  createOrderFromCart,
  MOCK_CART,
  mockCashBalance,
  mockPublishEvent,
  mockRecordCashEntry,
} from '../../demo/database';
import { mockGetCashRoundingAmount } from '../get-cash-rounding-amount/mock';
import type { PayOutCash, PayOutCashParams, PayOutCashResponse } from './types';

export const mockPayOutCash: PayOutCash = async (params?: PayOutCashParams): Promise<PayOutCashResponse> => {
  console.log('[Mock] payOutCash called', params);

  const amountOwed = -MOCK_CART.total;
  if (!(amountOwed > 0)) {
    throw new Error('NOTHING_TO_PAY_OUT: this cart does not owe the customer any cash');
  }
  const { roundedAmount, cashRounding } = await mockGetCashRoundingAmount({ amount: amountOwed });
  const inDrawer = mockCashBalance();
  if (inDrawer < roundedAmount) {
    throw new Error(
      `NOT_ENOUGH_CASH: the drawer holds ${(inDrawer / 100).toFixed(2)} and ${(roundedAmount / 100).toFixed(2)} is needed`,
    );
  }

  const order = createOrderFromCart('cash', -roundedAmount, 'cash');
  // Same sign rule as the host: amount − cashRounding = the order total.
  if (cashRounding) order.paymentMethods[0].cashRounding = -cashRounding;
  const balance = roundedAmount > 0 ? mockRecordCashEntry('customer-payout', roundedAmount).balance : inDrawer;
  mockPublishEvent('payments', 'payment-done', { order });

  return {
    success: true,
    amountOwed,
    cashPaid: roundedAmount,
    cashRounding,
    order,
    balance,
    timestamp: new Date().toISOString(),
  };
};
