import { deleteMockRecord } from '../save-product-setup/mockStore';
import type {
  CFDeletableProductSetupType,
  DeleteProductSetup,
  DeleteProductSetupParams,
  DeleteProductSetupResponse,
} from './types';

/** Mock of deleteProductSetup: flags the record in the in-memory store. */
export const mockDeleteProductSetup: DeleteProductSetup = async <T extends CFDeletableProductSetupType>(
  params: DeleteProductSetupParams<T>,
): Promise<DeleteProductSetupResponse<T>> => {
  console.log('[Mock] deleteProductSetup called', params);
  if (!deleteMockRecord(params.type, params.id)) {
    throw new Error(`deleteProductSetup: ${params.type} ${params.id} not found`);
  }
  return { success: true, type: params.type as T, id: params.id, timestamp: new Date().toISOString() };
};
