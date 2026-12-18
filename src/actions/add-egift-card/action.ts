import { commandFrameClient } from '../../client';
import type { AddEgiftCard, AddEgiftCardParams, AddEgiftCardResponse } from './types';

export const addEgiftCard: AddEgiftCard = async (params?: AddEgiftCardParams): Promise<AddEgiftCardResponse> => {
  return await commandFrameClient.call<AddEgiftCardParams, AddEgiftCardResponse>('addEgiftCard', params);
};
