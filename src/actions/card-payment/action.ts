/**
 * Card payment action
 * Calls the cardPayment action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { CardPayment, CardPaymentParams, CardPaymentResponse } from './types';

export const cardPayment: CardPayment = async (params?: CardPaymentParams): Promise<CardPaymentResponse> => {
  return await commandFrameClient.call<CardPaymentParams, CardPaymentResponse>('cardPayment', params);
};
