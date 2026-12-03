import type { CFCatalogRecord, CFCatalogRecordType } from '../save-catalog-record/records';

/** Categories are read with `getCategories`. */
export type CFListableCatalogRecordType = Exclude<CFCatalogRecordType, 'category'>;

export interface GetCatalogRecordsParams<T extends CFListableCatalogRecordType = CFListableCatalogRecordType> {
  type: T;
  /** Only these records. Omit for all of them. */
  ids?: string[];
}

export interface GetCatalogRecordsResponse<T extends CFListableCatalogRecordType = CFListableCatalogRecordType> {
  success: boolean;
  type: T;
  /** Live records. Units and unit families include the seeded ones, which have `companyId: null`. */
  records: CFCatalogRecord<T>[];
  timestamp: string;
}

export type GetCatalogRecords = <T extends CFListableCatalogRecordType>(
  params: GetCatalogRecordsParams<T>,
) => Promise<GetCatalogRecordsResponse<T>>;
