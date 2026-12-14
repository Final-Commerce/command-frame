import { TerminalPayment, TerminalPaymentParams, TerminalPaymentResponse } from './types';
import { applyMockPayment, assertMockPaymentNotDeclined, assertValidMockTip, MOCK_CART } from '../../demo/database';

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
  assertValidMockTip('terminalPayment', params?.tip);
  const tip = params?.tip?.amount ?? 0;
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
    // A payment for part of the balance leaves the sale open (no order yet), as the host answers it.
    saleFinalized: !!order,
    remainingBalance: order ? 0 : MOCK_CART.remainingBalance ?? 0,
  };
};
