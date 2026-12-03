import { commandFrameClient } from '../../client';

import type {
  CFDeletableCatalogRecordType,
  DeleteCatalogRecord,
  DeleteCatalogRecordParams,
  DeleteCatalogRecordResponse,
} from './types';

export const deleteCatalogRecord: DeleteCatalogRecord = async <T extends CFDeletableCatalogRecordType>(
  params: DeleteCatalogRecordParams<T>,
) => {
  return await commandFrameClient.call<DeleteCatalogRecordParams<T>, DeleteCatalogRecordResponse<T>>(
    'deleteCatalogRecord',
    params,
  );
};
