import { commandFrameClient } from '../../client';
import type { CFCatalogRecordType } from './records';
import type { SaveCatalogRecord, SaveCatalogRecordParams, SaveCatalogRecordResponse } from './types';

export const saveCatalogRecord: SaveCatalogRecord = async <T extends CFCatalogRecordType>(
  params: SaveCatalogRecordParams<T>,
) => {
  return await commandFrameClient.call<SaveCatalogRecordParams<T>, SaveCatalogRecordResponse<T>>(
    'saveCatalogRecord',
    params,
  );
};
