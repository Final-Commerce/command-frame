import type { AddCustomPayoutParams, AddCustomPayoutResponse } from '../add-custom-payout/types';

// Edit Custom Payout Types
export interface EditCustomPayoutParams extends Partial<AddCustomPayoutParams> {
  /** The line to change: the `externalId` returned by `addCustomPayout`. */
  externalId: string;
  /** An empty string takes the reference off the line. */
  reference?: string;
}

/** The line after the edit. */
export type EditCustomPayoutResponse = AddCustomPayoutResponse;

export type EditCustomPayout = (params?: EditCustomPayoutParams) => Promise<EditCustomPayoutResponse>;
