import type { CFProductSetupRecord, CFProductSetupType } from './records';
import type { SaveProductSetup, SaveProductSetupParams, SaveProductSetupResponse } from './types';
import { mockId, readMockRecord, writeMockRecord } from './mockStore';

/** The record a create starts from: the type's own id field and its defaults. The host fills these on a till. */
function newRecord(type: CFProductSetupType, id: string, fields: object): object {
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

const recordId = (type: CFProductSetupType, record: object): string => {
  const { unitId, familyId, _id } = record as { unitId?: string; familyId?: string; _id?: string };
  return (type === 'unit' ? unitId : type === 'unitFamily' ? familyId : _id) ?? '';
};

/** Mock of saveProductSetup: an in-memory store, none of the host's rules. */
export const mockSaveProductSetup: SaveProductSetup = async <T extends CFProductSetupType>(
  params: SaveProductSetupParams<T>,
): Promise<SaveProductSetupResponse<T>> => {
  console.log('[Mock] saveProductSetup called', params);
  const { type } = params;
  let record: object;
  if (params.id === undefined) {
    record = newRecord(type, mockId(), params.fields);
  } else {
    const existing = readMockRecord(type, params.id);
    if (!existing) throw new Error(`saveProductSetup: ${type} ${params.id} not found`);
    record = { ...existing, ...params.fields };
  }
  writeMockRecord(type, recordId(type, record), record as CFProductSetupRecord<T>);
  return { success: true, type, record: record as CFProductSetupRecord<T>, timestamp: new Date().toISOString() };
};
