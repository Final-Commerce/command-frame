import type { CFCatalogRecord, CFCatalogRecordType } from './records';
import type { SaveCatalogRecord, SaveCatalogRecordParams, SaveCatalogRecordResponse } from './types';
import { mockId, readMockRecord, writeMockRecord } from './mockStore';

/** The record a create starts from: the type's own id field and its defaults. The host fills these on a till. */
function newRecord(type: CFCatalogRecordType, id: string, fields: object): object {
  switch (type) {
    case 'unit': {
      const { abbreviation } = fields as { abbreviation: string };
      return { companyId: 'mock_company', ...fields, unitId: `${abbreviation.toLowerCase()}-${id}` };
    }
    case 'unitFamily': {
      const { name } = fields as { name: string };
      return { companyId: 'mock_company', ...fields, familyId: `${name.toLowerCase()}-mock_company` };
    }
    case 'modifier':
      return { choices: [], categories: [], ...fields, _id: id };
    case 'bookingResource':
      return { status: 'active', outlets: [], ...fields, _id: id };
    default:
      return { ...fields, _id: id };
  }
}

const recordId = (type: CFCatalogRecordType, record: object): string => {
  const { unitId, familyId, _id } = record as { unitId?: string; familyId?: string; _id?: string };
  return (type === 'unit' ? unitId : type === 'unitFamily' ? familyId : _id) ?? '';
};

/** Mock of saveCatalogRecord: an in-memory store, none of the host's rules. */
export const mockSaveCatalogRecord: SaveCatalogRecord = async <T extends CFCatalogRecordType>(
  params: SaveCatalogRecordParams<T>,
): Promise<SaveCatalogRecordResponse<T>> => {
  console.log('[Mock] saveCatalogRecord called', params);
  const { type } = params;
  let record: object;
  if (params.id === undefined) {
    record = newRecord(type, mockId(), params.fields);
  } else {
    const existing = readMockRecord(type, params.id);
    if (!existing) throw new Error(`saveCatalogRecord: ${type} ${params.id} not found`);
    record = { ...existing, ...params.fields };
  }
  writeMockRecord(type, recordId(type, record), record as CFCatalogRecord<T>);
  return { success: true, type, record: record as CFCatalogRecord<T>, timestamp: new Date().toISOString() };
};
