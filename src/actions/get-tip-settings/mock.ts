import type { GetTipSettings, GetTipSettingsResponse } from './types';

/**
 * The POS's built-in default when no level sets tips: on, 15 / 18 / 25 %. Labels are left unset,
 * as the POS leaves default-only labels unset. Set `MOCK_TIP_SETTINGS.enabled = false` in a test or
 * a demo to see a flow with tips switched off.
 */
export const MOCK_TIP_SETTINGS: { enabled: boolean; presets: GetTipSettingsResponse['presets'] } = {
  enabled: true,
  presets: [
    { kind: 'percent', percent: 15 },
    { kind: 'percent', percent: 18 },
    { kind: 'percent', percent: 25 },
  ],
};

export const mockGetTipSettings: GetTipSettings = async (): Promise<GetTipSettingsResponse> => {
  console.log('[Mock] getTipSettings called');
  return {
    success: true,
    enabled: MOCK_TIP_SETTINGS.enabled,
    presets: MOCK_TIP_SETTINGS.presets.map((p) => ({ ...p })),
    timestamp: new Date().toISOString(),
  };
};
