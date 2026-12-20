import { mockRecordCashEntry } from '../../demo/database';
import { AddCash, AddCashParams, AddCashResponse } from './types';

export const mockAddCash: AddCash = (params: AddCashParams): Promise<AddCashResponse> => {
  console.log('[Mock] addCash called', params);

  if (!Number.isInteger(params?.amount) || params.amount <= 0) {
    throw new Error('addCash: amount must be a whole number of minor units above 0');
  }

  const entry = mockRecordCashEntry('add', params.amount, params.note);

  return Promise.resolve({
    success: true,
    entry,
    balance: entry.balance,
    timestamp: new Date().toISOString(),
  });
};
