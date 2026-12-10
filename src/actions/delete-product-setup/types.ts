import type { CFProductSetupType } from '../save-product-setup/records';

/** Units have no delete of their own (same as hub-api): they go with their family. */
export type CFDeletableProductSetupType = Exclude<CFProductSetupType, 'unit'>;

/** Soft delete. A booking rule set still used by products can move them to `replacementId` first. */
export type DeleteProductSetupParams<T extends CFDeletableProductSetupType = CFDeletableProductSetupType> = {
  [K in T]: K extends 'bookingRuleSet'
    ? { type: K; id: string; /** The rule set its products move to. */ replacementId?: string }
    : { type: K; id: string };
}[T];

export interface DeleteProductSetupResponse<T extends CFDeletableProductSetupType = CFDeletableProductSetupType> {
  success: boolean;
  type: T;
  id: string;
  timestamp: string;
}

export type DeleteProductSetup = <T extends CFDeletableProductSetupType>(
  params: DeleteProductSetupParams<T>,
) => Promise<DeleteProductSetupResponse<T>>;
