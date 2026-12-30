/**
 * Edit custom payout action
 * Calls the editCustomPayout action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { EditCustomPayout, EditCustomPayoutParams, EditCustomPayoutResponse } from './types';

export const editCustomPayout: EditCustomPayout = async (
  params?: EditCustomPayoutParams,
): Promise<EditCustomPayoutResponse> => {
  return await commandFrameClient.call<EditCustomPayoutParams, EditCustomPayoutResponse>('editCustomPayout', params);
};
