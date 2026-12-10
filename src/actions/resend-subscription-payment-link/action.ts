import { commandFrameClient } from '../../client';
import type {
  ResendSubscriptionPaymentLink,
  ResendSubscriptionPaymentLinkParams,
  ResendSubscriptionPaymentLinkResponse,
} from './types';

export const resendSubscriptionPaymentLink: ResendSubscriptionPaymentLink = async (
  params: ResendSubscriptionPaymentLinkParams,
): Promise<ResendSubscriptionPaymentLinkResponse> => {
  return await commandFrameClient.call<ResendSubscriptionPaymentLinkParams, ResendSubscriptionPaymentLinkResponse>(
    'resendSubscriptionPaymentLink',
    params,
  );
};
