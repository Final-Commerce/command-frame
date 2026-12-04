import { TerminalPayment, TerminalPaymentParams, TerminalPaymentResponse } from './types';
import { applyMockPayment, assertMockPaymentNotDeclined, MOCK_CART } from '../../demo/database';

export const mockTerminalPayment: TerminalPayment = async (
  params?: TerminalPaymentParams,
): Promise<TerminalPaymentResponse> => {
  console.log('[Mock] terminalPayment called', params);

  const connectionType = params?.paymentType || 'Cloud';
  assertMockPaymentNotDeclined('terminal', connectionType === 'Cloud');

  // Simulate terminal interaction
  window.alert(
    `Demo: Processing ${connectionType} Terminal Payment...\n(Please tap, insert, or swipe card on terminal)`,
  );

  const due = params?.amount ?? MOCK_CART.amountToBeCharged ?? MOCK_CART.total;
  // Same rule as the host: a tip is 0 ("no tip": no prompt, nothing recorded) or a positive integer.
  const tip = params?.tip?.amount ?? 0;
  if (params?.tip !== undefined && (!Number.isInteger(tip) || tip < 0)) {
    throw new Error('terminalPayment: tip.amount must be 0 (no tip) or a positive integer (minor units)');
  }
  const order = applyMockPayment(due, 'card', 'stripe_terminal', params?.tip);

  return {
    success: true,
    amount: due,
    tip,
    paymentType: 'terminal',
    order,
    timestamp: new Date().toISOString(),
    change: 0,
    cashRounding: 0,
    saleFinalized: true,
    remainingBalance: 0,
  };
};
