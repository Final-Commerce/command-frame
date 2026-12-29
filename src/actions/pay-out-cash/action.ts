/**
 * Pay out cash action
 * Calls the payOutCash action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { PayOutCash, PayOutCashParams, PayOutCashResponse } from './types';

export const payOutCash: PayOutCash = async (params?: PayOutCashParams): Promise<PayOutCashResponse> => {
  return await commandFrameClient.call<PayOutCashParams | undefined, PayOutCashResponse>('payOutCash', params);
};
