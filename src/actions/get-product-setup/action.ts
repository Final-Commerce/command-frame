import { commandFrameClient } from '../../client';
import type {
  CFListableProductSetupType,
  GetProductSetup,
  GetProductSetupParams,
  GetProductSetupResponse,
} from './types';

export const getProductSetup: GetProductSetup = async <T extends CFListableProductSetupType>(
  params: GetProductSetupParams<T>,
) => {
  return await commandFrameClient.call<GetProductSetupParams<T>, GetProductSetupResponse<T>>('getProductSetup', params);
};
