/**
 * Get cash transactions action
 * Calls the getCashTransactions action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetCashTransactions, GetCashTransactionsParams, GetCashTransactionsResponse } from './types';

export const getCashTransactions: GetCashTransactions = async (
  params?: GetCashTransactionsParams,
): Promise<GetCashTransactionsResponse> => {
  return await commandFrameClient.call<GetCashTransactionsParams | undefined, GetCashTransactionsResponse>(
    'getCashTransactions',
    params,
  );
};
