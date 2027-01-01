import { afterEach, describe, expect, it, vi } from 'vitest';
import { commandFrameClient } from '../../client';
import { MANAGE_MOCKS } from '../../projects/manage/mocks';
import { WEBSITE_ACTIONS } from '../../projects/render/website-actions';
import { cancelSubscriptionWithRefund } from './action';
import { mockCancelSubscriptionWithRefund } from './mock';
import type { CancelSubscriptionWithRefundParams } from './types';

const PARAMS: CancelSubscriptionWithRefundParams = { subscriptionId: 'sub_1', stockAction: 'REFUND_DAMAGE' };

afterEach(() => vi.restoreAllMocks());

describe('cancelSubscriptionWithRefund', () => {
  it('waits 5 minutes: a person confirms it in the host', async () => {
    const answer = { success: true, timestamp: '2027-01-01T00:00:00.000Z' };
    const call = vi.spyOn(commandFrameClient, 'call').mockResolvedValue(answer);
    await expect(cancelSubscriptionWithRefund(PARAMS)).resolves.toEqual(answer);
    expect(call).toHaveBeenCalledWith('cancelSubscriptionWithRefund', PARAMS, 300_000);
  });

  it('is not a website command: a shopper cannot refund themselves', () => {
    expect(WEBSITE_ACTIONS as readonly string[]).not.toContain('cancelSubscriptionWithRefund');
  });
});

describe('cancelSubscriptionWithRefund mock', () => {
  it('is the Manage mock and accepts both stock choices', async () => {
    expect(MANAGE_MOCKS.cancelSubscriptionWithRefund).toBe(mockCancelSubscriptionWithRefund);
    for (const stockAction of ['RESTOCK', 'REFUND_DAMAGE'] as const) {
      await expect(mockCancelSubscriptionWithRefund({ ...PARAMS, stockAction })).resolves.toMatchObject({
        success: true,
      });
    }
  });

  it('refuses without the subscription', async () => {
    const result = await mockCancelSubscriptionWithRefund({ ...PARAMS, subscriptionId: '' });
    expect(result).toMatchObject({ success: false, reason: 'subscriptionId is required' });
  });

  it.each([undefined, 'REFUND_RESTOCK'])('refuses the stock choice %s: there is no default', async (stockAction) => {
    const params = { subscriptionId: 'sub_1', stockAction } as unknown as CancelSubscriptionWithRefundParams;
    const result = await mockCancelSubscriptionWithRefund(params);
    expect(result).toMatchObject({ success: false, reason: 'stockAction must be RESTOCK or REFUND_DAMAGE' });
  });
});
