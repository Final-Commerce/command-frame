import type { CFCatalogRecordType } from '../save-catalog-record/records';

/** Units have no delete of their own (same as hub-api): they go with their family. */
export type CFDeletableCatalogRecordType = Exclude<CFCatalogRecordType, 'unit'>;

/** Soft delete. A booking rule set still used by products can move them to `replacementId` first. */
export type DeleteCatalogRecordParams<T extends CFDeletableCatalogRecordType = CFDeletableCatalogRecordType> = {
  [K in T]: K extends 'bookingRuleSet'
    ? { type: K; id: string; /** The rule set its products move to. */ replacementId?: string }
    : { type: K; id: string };
}[T];

export interface DeleteCatalogRecordResponse<T extends CFDeletableCatalogRecordType = CFDeletableCatalogRecordType> {
  success: boolean;
  type: T;
  id: string;
  timestamp: string;
}

export type DeleteCatalogRecord = <T extends CFDeletableCatalogRecordType>(
  params: DeleteCatalogRecordParams<T>,
) => Promise<DeleteCatalogRecordResponse<T>>;
