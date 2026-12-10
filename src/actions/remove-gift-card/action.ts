import { commandFrameClient } from '../../client';
import type { RemoveGiftCard, RemoveGiftCardParams, RemoveGiftCardResponse } from './types';

export const removeGiftCard: RemoveGiftCard = async (
  params?: RemoveGiftCardParams,
): Promise<RemoveGiftCardResponse> => {
  return await commandFrameClient.call<RemoveGiftCardParams, RemoveGiftCardResponse>('removeGiftCard', params);
};
