import { commandFrameClient } from '../../client';
import type {
  StartSubscriptionCheckout,
  StartSubscriptionCheckoutParams,
  StartSubscriptionCheckoutResponse,
} from './types';

export const startSubscriptionCheckout: StartSubscriptionCheckout = async (
  params: StartSubscriptionCheckoutParams,
): Promise<StartSubscriptionCheckoutResponse> => {
  return await commandFrameClient.call<StartSubscriptionCheckoutParams, StartSubscriptionCheckoutResponse>(
    'startSubscriptionCheckout',
    params,
  );
};
