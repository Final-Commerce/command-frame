import { MOCK_GIFT_CARD_SETTINGS } from '../../demo/database';
import type { GetGiftCardSettings, GetGiftCardSettingsResponse } from './types';

// The demo company's settings: three presets, and an amount may be typed.
export const mockGetGiftCardSettings: GetGiftCardSettings = async (): Promise<GetGiftCardSettingsResponse> => {
  console.log('[Mock] getGiftCardSettings called');
  return {
    success: true,
    presetAmounts: [...MOCK_GIFT_CARD_SETTINGS.presetAmounts],
    allowCustomAmount: MOCK_GIFT_CARD_SETTINGS.allowCustomAmount,
    maxAmount: MOCK_GIFT_CARD_SETTINGS.maxAmount,
    timestamp: new Date().toISOString(),
  };
};
