/**
 * Get cash drawer balance action
 * Calls the getCashDrawerBalance action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetCashDrawerBalance, GetCashDrawerBalanceResponse } from './types';

export const getCashDrawerBalance: GetCashDrawerBalance = async (): Promise<GetCashDrawerBalanceResponse> => {
  return await commandFrameClient.call<undefined, GetCashDrawerBalanceResponse>('getCashDrawerBalance', undefined);
};
