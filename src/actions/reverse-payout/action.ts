/**
 * Reverse payout action
 * Calls the reversePayout action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { ReversePayout, ReversePayoutParams, ReversePayoutResponse } from './types';

export const reversePayout: ReversePayout = async (params?: ReversePayoutParams): Promise<ReversePayoutResponse> => {
  return await commandFrameClient.call<ReversePayoutParams, ReversePayoutResponse>('reversePayout', params);
};
