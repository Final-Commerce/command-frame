import { describe, it, expect } from 'vitest';
import { mockGetSubscriptionPlans } from './mock';

describe('getSubscriptionPlans mock — termGroupId', () => {
  it('serves one plan with two terms: the same termGroupId and the same lines, each term its own price and period', async () => {
    const { plans } = await mockGetSubscriptionPlans();
    const [weekly, everyTwoWeeks] = plans;

    expect(weekly.termGroupId).toBe('term_group_paste');
    expect(everyTwoWeeks.termGroupId).toBe(weekly.termGroupId);
    expect(everyTwoWeeks.lines).toEqual(weekly.lines);
    expect(everyTwoWeeks.recurring).not.toEqual(weekly.recurring);
    expect(everyTwoWeeks.unitAmount).not.toBe(weekly.unitAmount);
  });
});
