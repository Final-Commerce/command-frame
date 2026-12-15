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
   *
   * On a website this is the online cap for one e-gift card (50000 = 500.00), which is lower than
   * the till's limit, and `presetAmounts` holds only the presets that fit under it.
   */
  maxAmount: number;
  /** On a website: the most e-gift cards one order may hold. Absent on a till, which has no such limit. */
  maxPerOrder?: number;
  /**
   * On a website: whether the company sells and takes gift cards on its website at all (it is off
   * until the company turns it on in the back office). When `false`, hide the gift-card parts of
   * the page: `addEgiftCard` refuses with `not-available`. Absent on a till.
   */
  onlineEnabled?: boolean;
  timestamp: string;
}

export type GetGiftCardSettings = () => Promise<GetGiftCardSettingsResponse>;
