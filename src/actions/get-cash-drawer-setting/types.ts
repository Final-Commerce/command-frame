export interface GetCashDrawerSettingResponse {
  success: boolean;
  /**
   * The station's "When to open the cash drawer" printer setting. `null` when the station never
   * sent one (a browser station has no such setting).
   */
  policy: 'everySale' | 'never' | null;
  timestamp: string;
}

export type GetCashDrawerSetting = () => Promise<GetCashDrawerSettingResponse>;
