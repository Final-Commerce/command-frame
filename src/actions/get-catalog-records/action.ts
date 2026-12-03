import { commandFrameClient } from '../../client';
import type {
  CFListableCatalogRecordType,
  GetCatalogRecords,
  GetCatalogRecordsParams,
  GetCatalogRecordsResponse,
} from './types';

export const getCatalogRecords: GetCatalogRecords = async <T extends CFListableCatalogRecordType>(
  params: GetCatalogRecordsParams<T>,
) => {
  return await commandFrameClient.call<GetCatalogRecordsParams<T>, GetCatalogRecordsResponse<T>>(
    'getCatalogRecords',
    params,
  );
};
