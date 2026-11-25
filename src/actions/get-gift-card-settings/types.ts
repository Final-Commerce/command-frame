export interface GetGiftCardSettingsResponse {
  success: true;
  /**
   * The amounts the company sells gift cards for, to offer as buttons: integer MINOR currency
   * units (e.g. 2500 = $25.00), each one once, smallest first. May be empty.
   */
  presetAmounts: number[];
  /**
   * Whether staff may type an amount that is not a preset. When false, `addGiftCardLoad` refuses
   * any other amount. Always true when there are no presets.
   */
  allowCustomAmount: boolean;
  /**
   * The most that can be loaded at once, and the most a card may be loaded up to, in integer
   * MINOR currency units. `addGiftCardLoad` refuses more.
   */
  maxAmount: number;
  timestamp: string;
}

export type GetGiftCardSettings = () => Promise<GetGiftCardSettingsResponse>;
