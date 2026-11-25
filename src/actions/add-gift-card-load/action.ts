import { commandFrameClient } from '../../client';
import type { AddGiftCardLoad, AddGiftCardLoadParams, AddGiftCardLoadResponse } from './types';

export const addGiftCardLoad: AddGiftCardLoad = async (
  params?: AddGiftCardLoadParams,
): Promise<AddGiftCardLoadResponse> => {
  return await commandFrameClient.call<AddGiftCardLoadParams, AddGiftCardLoadResponse>('addGiftCardLoad', params);
};
