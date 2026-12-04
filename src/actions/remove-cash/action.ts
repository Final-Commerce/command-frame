/**
 * Remove cash action
 * Calls the removeCash action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { RemoveCash, RemoveCashParams, RemoveCashResponse } from './types';

export const removeCash: RemoveCash = async (params: RemoveCashParams): Promise<RemoveCashResponse> => {
  return await commandFrameClient.call<RemoveCashParams, RemoveCashResponse>('removeCash', params);
};
