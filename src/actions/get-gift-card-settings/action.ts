import { commandFrameClient } from '../../client';
import type { GetGiftCardSettings, GetGiftCardSettingsResponse } from './types';

export const getGiftCardSettings: GetGiftCardSettings = async (): Promise<GetGiftCardSettingsResponse> => {
  return await commandFrameClient.call<undefined, GetGiftCardSettingsResponse>('getGiftCardSettings', undefined);
};
