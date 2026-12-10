import { commandFrameClient } from '../../client';
import type {
  AddSubscriptionPlanToCart,
  AddSubscriptionPlanToCartParams,
  AddSubscriptionPlanToCartResponse,
} from './types';

export const addSubscriptionPlanToCart: AddSubscriptionPlanToCart = async (
  params: AddSubscriptionPlanToCartParams,
): Promise<AddSubscriptionPlanToCartResponse> => {
  return await commandFrameClient.call<AddSubscriptionPlanToCartParams, AddSubscriptionPlanToCartResponse>(
    'addSubscriptionPlanToCart',
    params,
  );
};
