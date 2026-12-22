/**
 * Add cash action
 * Calls the addCash action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { AddCash, AddCashParams, AddCashResponse } from './types';

export const addCash: AddCash = async (params: AddCashParams): Promise<AddCashResponse> => {
  return await commandFrameClient.call<AddCashParams, AddCashResponse>('addCash', params);
};
