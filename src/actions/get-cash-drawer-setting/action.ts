/**
 * Get cash drawer setting action
 * Calls the getCashDrawerSetting action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetCashDrawerSetting, GetCashDrawerSettingResponse } from './types';

export const getCashDrawerSetting: GetCashDrawerSetting = async (): Promise<GetCashDrawerSettingResponse> => {
  return await commandFrameClient.call<undefined, GetCashDrawerSettingResponse>('getCashDrawerSetting', undefined);
};
