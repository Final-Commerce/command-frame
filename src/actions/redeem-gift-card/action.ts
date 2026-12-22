import { commandFrameClient } from '../../client';
import type { RedeemGiftCard, RedeemGiftCardParams, RedeemGiftCardResponse } from './types';

export const redeemGiftCard: RedeemGiftCard = async (
  params?: RedeemGiftCardParams,
): Promise<RedeemGiftCardResponse> => {
  return await commandFrameClient.call<RedeemGiftCardParams, RedeemGiftCardResponse>('redeemGiftCard', params);
};
