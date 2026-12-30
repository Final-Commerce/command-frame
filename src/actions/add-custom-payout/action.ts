/**
 * Add custom payout action
 * Calls the addCustomPayout action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { AddCustomPayout, AddCustomPayoutParams, AddCustomPayoutResponse } from './types';

export const addCustomPayout: AddCustomPayout = async (
  params?: AddCustomPayoutParams,
): Promise<AddCustomPayoutResponse> => {
  return await commandFrameClient.call<AddCustomPayoutParams, AddCustomPayoutResponse>('addCustomPayout', params);
};
