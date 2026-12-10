import { MOCK_CASH_ENTRIES, MOCK_SESSION } from '../../demo/database';
import { GetCashTransactions, GetCashTransactionsParams, GetCashTransactionsResponse } from './types';

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 500;

/** Refused, as the host refuses it: a value that is not a whole number in range. */
const wholeNumber = (name: string, value: number | undefined, min: number, max: number, fallback: number): number => {
  if (value === undefined) return fallback;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`getCashTransactions: ${name} must be a whole number from ${min} to ${max}`);
  }
  return value;
};

export const mockGetCashTransactions: GetCashTransactions = async (
  params?: GetCashTransactionsParams,
): Promise<GetCashTransactionsResponse> => {
  console.log('[Mock] getCashTransactions called', params);

  const limit = wholeNumber('limit', params?.limit, 1, MAX_LIMIT, DEFAULT_LIMIT);
  const offset = wholeNumber('offset', params?.offset, 0, Number.MAX_SAFE_INTEGER, 0);
  if (params?.sessionId !== undefined && (typeof params.sessionId !== 'string' || !params.sessionId)) {
    throw new Error('getCashTransactions: sessionId must be a non-empty string');
  }

  const sessionId = params?.sessionId ?? MOCK_SESSION.id;
  const all = MOCK_CASH_ENTRIES.filter((entry) => entry.sessionId === sessionId);

  return {
    success: true,
    entries: all.slice(offset, offset + limit),
    total: all.length,
    sessionId,
    timestamp: new Date().toISOString(),
  };
};
