/**
 * Add customer payout action
 * Calls the addCustomerPayout action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { AddCustomerPayout, AddCustomerPayoutParams, AddCustomerPayoutResponse } from './types';

export const addCustomerPayout: AddCustomerPayout = async (
  params: AddCustomerPayoutParams,
): Promise<AddCustomerPayoutResponse> => {
  return await commandFrameClient.call<AddCustomerPayoutParams, AddCustomerPayoutResponse>('addCustomerPayout', params);
};
