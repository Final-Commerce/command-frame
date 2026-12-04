import { listMockRecords } from '../save-product-setup/mockStore';
import type {
  CFListableProductSetupType,
  GetProductSetup,
  GetProductSetupParams,
  GetProductSetupResponse,
} from './types';

const idOf = (record: object): string => {
  const { unitId, familyId, _id } = record as { unitId?: string; familyId?: string; _id?: string };
  return unitId ?? familyId ?? _id ?? '';
};

/** Mock of getProductSetup: the in-memory store, plus the seeded units and families. */
export const mockGetProductSetup: GetProductSetup = async <T extends CFListableProductSetupType>(
  params: GetProductSetupParams<T>,
): Promise<GetProductSetupResponse<T>> => {
  console.log('[Mock] getProductSetup called', params);
  const all = listMockRecords(params.type);
  const records = params.ids ? all.filter((r) => params.ids!.includes(idOf(r))) : all;
  return { success: true, type: params.type, records, timestamp: new Date().toISOString() };
};
