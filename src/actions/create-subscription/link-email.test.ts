import { describe, it, expect } from 'vitest';
import { mockCreateSubscription } from './mock';

const PARAMS = { planId: 'plan_paste_week', picksSnapshot: [], firstPayment: { method: 'link' as const } };

describe('createSubscription mock — linkEmail', () => {
  it("answers the customer's own email the link went to; no email has to be sent", async () => {
    const result = await mockCreateSubscription({ ...PARAMS, customerId: 'cust_sofia' });
    expect(result).toMatchObject({ success: true, linkEmail: 'sofia@example.com' });
  });

  it('refuses a customer it has no email for when none is typed, with the host text', async () => {
    const result = await mockCreateSubscription({ ...PARAMS, customerId: 'cust_unknown' });
    expect(result).toMatchObject({
      success: false,
      reason: 'The customer has no email: type the email the link goes to',
    });
  });
});
