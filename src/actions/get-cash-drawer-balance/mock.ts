import { MOCK_SESSION, mockCashBalance } from '../../demo/database';
import { GetCashDrawerBalance, GetCashDrawerBalanceResponse } from './types';

export const mockGetCashDrawerBalance: GetCashDrawerBalance = (): Promise<GetCashDrawerBalanceResponse> => {
  console.log('[Mock] getCashDrawerBalance called');

  return Promise.resolve({
    success: true,
    balance: mockCashBalance(),
    openingAmount: Number(MOCK_SESSION.openingAmount) || 0,
    currency: MOCK_SESSION.currency ?? null,
    sessionId: MOCK_SESSION.id,
    timestamp: new Date().toISOString(),
  });
};
