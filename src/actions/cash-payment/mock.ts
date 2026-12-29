import { CashPayment, CashPaymentParams, CashPaymentResponse } from './types';
import { applyMockPayment, MOCK_CART, mockTipError, mockPaymentOutcome } from '../../demo/database';

export const mockCashPayment: CashPayment = async (params: CashPaymentParams): Promise<CashPaymentResponse> => {
  console.log('[Mock] cashPayment called', params);

  const fail = (reason: string): CashPaymentResponse => {
    console.warn(`[Mock] cashPayment rejected: ${reason}`);
    return {
      success: false,
      amount: 0,
      tip: 0,
      openChangeCalculator: params?.openChangeCalculator ?? false,
      change: 0,
      cashRounding: 0,
      paymentType: 'cash',
      order: null,
      timestamp: new Date().toISOString(),
      saleFinalized: false,
      remainingBalance: 0,
    };
  };

  // Contract: `amount` is required, integer MINOR currency units — same
  // scale as the mock cart's totals, so comparisons are direct.
  if (params?.amount === undefined || params.amount === null) {
    return fail('amount is required (integer minor currency units)');
  }
  if (MOCK_CART.total < 0) return fail('CASH_OWED_TO_CUSTOMER: this order owes the customer cash; use payOutCash');
  const balanceDue = MOCK_CART.amountToBeCharged ?? MOCK_CART.total;
  if (params.amount > balanceDue) {
    return fail(`amount ${params.amount} exceeds balance due ${balanceDue}`);
  }

  // A tip rides on top of `amount`, checked by the host's rule (mockTipError).
  const tipError = mockTipError(params.tip);
  if (tipError) return fail(tipError);
  const tip = params.tip?.amount ?? 0;
  const charge = params.amount + tip;

  // Flow-owned tender: compute change here (no rounding in the mock).
  let change = 0;
  if (params.tenderedAmount !== undefined) {
    if (params.tenderedAmount < charge) {
      return fail(`tenderedAmount ${params.tenderedAmount} is less than the charge ${charge}`);
    }
    change = params.tenderedAmount - charge;
  } else if (params.openChangeCalculator) {
    // Deprecated legacy path: simulate the POS-owned change calculator.
    try {
      const input = window.prompt(
        `Amount due: $${(charge / 100).toFixed(2)}\nEnter amount tendered (dollars):`,
        (charge / 100).toFixed(2),
      );
      if (input === null) return fail('cancelled');
      const tendered = parseFloat(input);
      if (!isNaN(tendered)) change = Math.round(tendered * 100) - charge;
    } catch (e) {
      console.warn('Could not open prompt/alert (possibly in non-interactive environment)', e);
    }
  }

  const order = applyMockPayment(params.amount, 'cash', 'cash', params.tip);

  return {
    success: true,
    amount: params.amount,
    tip,
    openChangeCalculator: params.openChangeCalculator ?? false,
    change,
    tenderedAmount: params.tenderedAmount,
    cashRounding: 0,
    paymentType: 'cash',
    order,
    timestamp: new Date().toISOString(),
    // A payment for part of the balance leaves the sale open (no order yet), as the host answers it.
    ...mockPaymentOutcome('cashPayment', order),
  };
};
