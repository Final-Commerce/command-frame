/**
 * Get tip settings — read-only: the tips setting this station runs on, as the POS resolved it.
 */

import { commandFrameClient } from '../../client';
import type { GetTipSettings, GetTipSettingsResponse } from './types';

export const getTipSettings: GetTipSettings = async (): Promise<GetTipSettingsResponse> => {
  return await commandFrameClient.call<undefined, GetTipSettingsResponse>('getTipSettings');
};
