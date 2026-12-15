import { commandFrameClient } from '../../client';
import type { ApplyGiftCard, ApplyGiftCardParams, ApplyGiftCardResponse } from './types';

export const applyGiftCard: ApplyGiftCard = async (params?: ApplyGiftCardParams): Promise<ApplyGiftCardResponse> => {
  return await commandFrameClient.call<ApplyGiftCardParams, ApplyGiftCardResponse>('applyGiftCard', params);
};
