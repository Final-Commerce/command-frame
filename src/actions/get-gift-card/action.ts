import { commandFrameClient } from '../../client';
import type { GetGiftCard, GetGiftCardParams, GetGiftCardResponse } from './types';

export const getGiftCard: GetGiftCard = async (params?: GetGiftCardParams): Promise<GetGiftCardResponse> => {
  return await commandFrameClient.call<GetGiftCardParams, GetGiftCardResponse>('getGiftCard', params);
};
