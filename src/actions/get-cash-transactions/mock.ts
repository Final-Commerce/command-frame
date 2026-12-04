import { MOCK_CASH_ENTRIES, MOCK_SESSION } from '../../demo/database';
import { GetCashTransactions, GetCashTransactionsParams, GetCashTransactionsResponse } from './types';

export const mockGetCashTransactions: GetCashTransactions = (
  params?: GetCashTransactionsParams,
): Promise<GetCashTransactionsResponse> => {
  console.log('[Mock] getCashTransactions called', params);

  const sessionId = params?.sessionId ?? MOCK_SESSION.id;
  const all = MOCK_CASH_ENTRIES.filter((entry) => entry.sessionId === sessionId);
  const offset = params?.offset ?? 0;
  const limit = Math.min(params?.limit ?? 100, 500);

  return Promise.resolve({
    success: true,
    entries: all.slice(offset, offset + limit),
    total: all.length,
    sessionId,
    timestamp: new Date().toISOString(),
  });
};
