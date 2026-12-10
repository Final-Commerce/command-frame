/**
 * Get tip settings — the tips setting this station runs on, as the POS resolved it: the station's
 * own setting, else its outlet's, else the running flow's, else the company's, else the built-in
 * default. The POS's own tip prompt reads the same value, so a flow that collects tips itself can
 * follow it: show its tip step only when `enabled`, offering the same presets.
 */

/**
 * One configured tip preset: a percentage of the subtotal or a fixed amount, told apart by `kind`.
 * Pass it on as `tip: { amount }` — for a percent preset, work the amount out from the subtotal.
 */
export type CFTipPreset = CFPercentTipPreset | CFAmountTipPreset;

export interface CFPercentTipPreset {
  kind: 'percent';
  /** Whole percentage, 1–100. */
  percent: number;
  /** The label configured for it ("Great"). Absent when none was saved: show your own copy (e.g. "18%"). */
  label?: string;
}

export interface CFAmountTipPreset {
  kind: 'amount';
  /** Fixed tip in integer MINOR currency units (200 = $2.00). */
  amount: number;
  /** The label configured for it. Absent when none was saved: show your own copy (e.g. "$2"). */
  label?: string;
}

export interface GetTipSettingsResponse {
  success: boolean;
  /** Tips are switched on for this station. When false the POS never asks for a tip. */
  enabled: boolean;
  /** The configured presets, in order (normally three). */
  presets: CFTipPreset[];
  /** Label for "no tip", when one was saved. */
  noTipLabel?: string;
  /** Label for a custom tip, when one was saved. */
  customTipLabel?: string;
  timestamp: string;
}

export type GetTipSettings = () => Promise<GetTipSettingsResponse>;
