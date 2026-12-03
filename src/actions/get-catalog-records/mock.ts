import { listMockRecords } from '../save-catalog-record/mockStore';
import type {
  CFListableCatalogRecordType,
  GetCatalogRecords,
  GetCatalogRecordsParams,
  GetCatalogRecordsResponse,
} from './types';

const idOf = (record: object): string => {
  const { unitId, familyId, _id } = record as { unitId?: string; familyId?: string; _id?: string };
  return unitId ?? familyId ?? _id ?? '';
};

/** Mock of getCatalogRecords: the in-memory store, plus the seeded units and families. */
export const mockGetCatalogRecords: GetCatalogRecords = async <T extends CFListableCatalogRecordType>(
  params: GetCatalogRecordsParams<T>,
): Promise<GetCatalogRecordsResponse<T>> => {
  console.log('[Mock] getCatalogRecords called', params);
  const all = listMockRecords(params.type);
  const records = params.ids ? all.filter((r) => params.ids!.includes(idOf(r))) : all;
  return { success: true, type: params.type, records, timestamp: new Date().toISOString() };
};
