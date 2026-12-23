// Resend Subscription Payment Link Types
import type { SubscriptionFirstPayment } from '../create-subscription/types';

export interface ResendSubscriptionPaymentLinkParams {
  /** The subscription `createSubscription` made with method `link`. */
  subscriptionId: string;
}

export interface ResendSubscriptionPaymentLinkResponse {
  /** False when the host or the server refused (e.g. the link is no longer live); `reason` says why. */
  success: boolean;
  reason?: string;
  /** The same live link, and where it went this time. Absent when refused. */
  firstPayment?: SubscriptionFirstPayment;
  timestamp: string;
}

export type ResendSubscriptionPaymentLink = (
  params: ResendSubscriptionPaymentLinkParams,
) => Promise<ResendSubscriptionPaymentLinkResponse>;
