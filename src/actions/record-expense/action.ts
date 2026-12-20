/**
 * Record expense action
 * Calls the recordExpense action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { RecordExpense, RecordExpenseParams, RecordExpenseResponse } from './types';

export const recordExpense: RecordExpense = async (params: RecordExpenseParams): Promise<RecordExpenseResponse> => {
  return await commandFrameClient.call<RecordExpenseParams, RecordExpenseResponse>('recordExpense', params);
};
