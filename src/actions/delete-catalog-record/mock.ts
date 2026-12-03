import { deleteMockRecord } from '../save-catalog-record/mockStore';
import type {
  CFDeletableCatalogRecordType,
  DeleteCatalogRecord,
  DeleteCatalogRecordParams,
  DeleteCatalogRecordResponse,
} from './types';

/** Mock of deleteCatalogRecord: flags the record in the in-memory store. */
export const mockDeleteCatalogRecord: DeleteCatalogRecord = async <T extends CFDeletableCatalogRecordType>(
  params: DeleteCatalogRecordParams<T>,
): Promise<DeleteCatalogRecordResponse<T>> => {
  console.log('[Mock] deleteCatalogRecord called', params);
  if (!deleteMockRecord(params.type, params.id)) {
    throw new Error(`deleteCatalogRecord: ${params.type} ${params.id} not found`);
  }
  return { success: true, type: params.type as T, id: params.id, timestamp: new Date().toISOString() };
};
