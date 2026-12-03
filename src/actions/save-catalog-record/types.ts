import type { CFCatalogRecord, CFCatalogRecordType, CFCatalogRecords } from './records';

/** Without `id` a record of `type` is created from `fields`; with one, only the fields sent change. */
export type SaveCatalogRecordParams<T extends CFCatalogRecordType = CFCatalogRecordType> = {
  [K in T]:
    | { type: K; id?: undefined; fields: CFCatalogRecords[K]['create'] }
    | { type: K; id: string; fields: CFCatalogRecords[K]['edit'] };
}[T];

export interface SaveCatalogRecordResponse<T extends CFCatalogRecordType = CFCatalogRecordType> {
  success: boolean;
  type: T;
  /** The record as saved. */
  record: CFCatalogRecord<T>;
  timestamp: string;
}

export type SaveCatalogRecord = <T extends CFCatalogRecordType>(
  params: SaveCatalogRecordParams<T>,
) => Promise<SaveCatalogRecordResponse<T>>;
