import { commandFrameClient } from '../../client';
import type { CompleteCheckout, CompleteCheckoutResponse } from './types';

export const completeCheckout: CompleteCheckout = async (): Promise<CompleteCheckoutResponse> => {
  return await commandFrameClient.call<undefined, CompleteCheckoutResponse>('completeCheckout', undefined);
};
