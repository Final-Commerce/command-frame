import { mockRecordCashEntry } from '../../demo/database';
import { RemoveCash, RemoveCashParams, RemoveCashResponse } from './types';

export const mockRemoveCash: RemoveCash = (params: RemoveCashParams): Promise<RemoveCashResponse> => {
  console.log('[Mock] removeCash called', params);

  if (!Number.isInteger(params?.amount) || params.amount <= 0) {
    throw new Error('removeCash: amount must be a whole number of minor units above 0');
  }

  const entry = mockRecordCashEntry('withdrawal', params.amount, params.note);

  return Promise.resolve({
    success: true,
    entry,
    balance: entry.balance,
    timestamp: new Date().toISOString(),
  });
};
