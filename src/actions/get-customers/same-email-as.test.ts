import { describe, it, expect } from 'vitest';
import { mockGetCustomers } from './mock';

describe('getCustomers mock — sameEmailAs', () => {
  it('finds the customer whatever the letter case and spaces, as the host does', async () => {
    const { customers } = await mockGetCustomers({ sameEmailAs: ' Giuseppe@Example.com ' });
    expect(customers.map(({ _id }) => _id)).toEqual(['cust_giuseppe']);
  });

  it('answers none for an email no customer has', async () => {
    expect((await mockGetCustomers({ sameEmailAs: 'new.buyer@example.com' })).customers).toEqual([]);
  });

  it('refuses it mixed with a query, as the host does', async () => {
    await expect(mockGetCustomers({ sameEmailAs: 'giuseppe@example.com', limit: 1 })).rejects.toThrow(
      'getCustomers: sameEmailAs takes no query, offset or limit',
    );
  });
});
