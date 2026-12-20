import type { GetCashDrawerSetting, GetCashDrawerSettingResponse } from './types';

export const mockGetCashDrawerSetting: GetCashDrawerSetting = (): Promise<GetCashDrawerSettingResponse> => {
  console.log('[Mock] getCashDrawerSetting called');

  return Promise.resolve({
    success: true,
    policy: 'everySale',
    timestamp: new Date().toISOString(),
  });
};
