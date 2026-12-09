import { describe, it, expect, vi } from 'vitest';
import { assignOrderUser } from './action';
import { mockAssignOrderUser } from './mock';
import { mockGetOrders } from '../get-orders/mock';
import { MOCK_ORDERS, MOCK_ORDER_STATUSES, MOCK_USERS } from '../../demo/database';

vi.mock('../../client', () => ({
  commandFrameClient: {
    call: vi.fn(),
  },
}));

import { commandFrameClient } from '../../client';

const mockCall = vi.mocked(commandFrameClient).call;

describe('assignOrderUser action', () => {
  it('calls commandFrameClient with assignOrderUser and params', async () => {
    mockCall.mockResolvedValue({ success: true });

    await assignOrderUser({ orderId: 'o1', userId: 'u1' });

    expect(mockCall).toHaveBeenCalledWith('assignOrderUser', { orderId: 'o1', userId: 'u1' });
  });
});

describe('assignOrderUser mock', () => {
  it('assigns, keeps assignedAt on a repeat, filters, then unassigns', async () => {
    const first = await mockAssignOrderUser({ orderId: 'order_1004', userId: 'user_mario' });
    const [entry] = first.assignedUser;
    expect(entry.userId).toBe('user_mario');
    expect(Number.isNaN(Date.parse(entry.assignedAt))).toBe(false);

    const repeat = await mockAssignOrderUser({ orderId: 'order_1004', userId: 'user_mario' });
    expect(repeat.assignedUser).toEqual(first.assignedUser);

    const mine = await mockGetOrders({ assignedUserId: 'user_mario' });
    expect(mine.orders.map((o) => o._id)).toEqual(['order_1004']);

    const cleared = await mockAssignOrderUser({ orderId: 'order_1004', userId: null });
    expect(cleared.assignedUser).toHaveLength(1);
    expect(cleared.assignedUser[0].unassignedAt).toBeTruthy();
    expect((await mockGetOrders({ assignedUserId: 'user_mario' })).orders).toEqual([]);
  });

  it('keeps everyone who had the order, one current assignee per label', async () => {
    const [mario, luigi] = MOCK_USERS.map((u) => u.id);
    const [driverA, driverB, cook] = [luigi, mario, mario];
    await mockAssignOrderUser({ orderId: 'order_1003', userId: driverA, label: 'delivery' });
    await mockAssignOrderUser({ orderId: 'order_1003', userId: cook, label: 'kitchen' });
    const handedOver = await mockAssignOrderUser({ orderId: 'order_1003', userId: driverB, label: 'delivery' });

    expect(handedOver.assignedUser.map((a) => [a.userId, a.label, Boolean(a.unassignedAt)])).toEqual([
      [driverA, 'delivery', true],
      [cook, 'kitchen', false],
      [driverB, 'delivery', false],
    ]);

    const ids = async (params: Parameters<typeof mockGetOrders>[0]) =>
      (await mockGetOrders(params)).orders.map((o) => o._id).filter((id) => id === 'order_1003');
    expect(await ids({ assignedUserId: driverA })).toEqual([]);
    expect(await ids({ assignedUserId: driverB, assignedUserLabel: 'delivery' })).toEqual(['order_1003']);
    expect(await ids({ assignedUserId: driverA, assignedUserLabel: 'kitchen' })).toEqual([]);

    await mockAssignOrderUser({ orderId: 'order_1003', userId: null, label: 'delivery' });
    expect(await ids({ assignedUserId: null, assignedUserLabel: 'delivery' })).toEqual(['order_1003']);
    expect(await ids({ assignedUserId: null })).toEqual([]);
  });

  it('stores credit and splits the order’s tips between the tip-credited assignees', async () => {
    const order = MOCK_ORDERS.find((o) => o._id === 'order_1002')!;
    const saved = { paymentMethods: order.paymentMethods, assignedUser: order.assignedUser };
    const [mario, luigi] = MOCK_USERS.map((u) => u.id);
    order.paymentMethods = [
      { ...order.paymentMethods[0], tip: { amount: 661, percentage: 0.15, tipTo: 'cashier' } },
    ] as typeof order.paymentMethods;
    order.assignedUser = undefined;
    try {
      await mockAssignOrderUser({ orderId: 'order_1002', userId: mario, label: 'barber-1', credit: ['sales', 'tips'] });
      const both = await mockAssignOrderUser({
        orderId: 'order_1002',
        userId: luigi,
        label: 'barber-2',
        credit: ['tips'],
      });

      expect(both.assignedUser.map((a) => a.credit)).toEqual([['sales', 'tips'], ['tips']]);
      expect(order.paymentMethods[0].tip).toEqual({
        amount: 661,
        percentage: 0.15,
        tipTo: 'cashier',
        shares: [
          { userId: mario, amount: 331 },
          { userId: luigi, amount: 330 },
        ],
      });

      await mockAssignOrderUser({ orderId: 'order_1002', userId: null, label: 'barber-2' });
      expect(order.paymentMethods[0].tip?.shares).toEqual([{ userId: mario, amount: 661 }]);

      await mockAssignOrderUser({ orderId: 'order_1002', userId: null });
      expect(order.paymentMethods[0].tip?.shares).toBeNull();
    } finally {
      order.paymentMethods = saved.paymentMethods;
      order.assignedUser = saved.assignedUser;
    }
  });

  it('passes credit through to the host', async () => {
    mockCall.mockResolvedValue({ success: true });
    await assignOrderUser({ orderId: 'o1', userId: 'u1', label: 'delivery', credit: ['tips'] });
    expect(mockCall).toHaveBeenCalledWith('assignOrderUser', {
      orderId: 'o1',
      userId: 'u1',
      label: 'delivery',
      credit: ['tips'],
    });
  });

  it('adds several people to one label with mode add, and unassigns one of them', async () => {
    const [mario, luigi] = MOCK_USERS.map((u) => u.id);
    await mockAssignOrderUser({
      orderId: 'order_1004',
      userId: mario,
      label: 'serving',
      mode: 'add',
      credit: ['tips'],
    });
    const both = await mockAssignOrderUser({
      orderId: 'order_1004',
      userId: luigi,
      label: 'serving',
      mode: 'add',
      credit: ['tips'],
    });
    const current = (r: typeof both) =>
      r.assignedUser.filter((a) => !a.unassignedAt && a.label === 'serving').map((a) => a.userId);
    expect(current(both)).toEqual([mario, luigi]);

    const one = await mockAssignOrderUser({ orderId: 'order_1004', userId: mario, label: 'serving', unassign: true });
    expect(current(one)).toEqual([luigi]);
    await mockAssignOrderUser({ orderId: 'order_1004', userId: null, label: 'serving' });
  });

  it("gives a new assignment the label's status credit when the call names none", async () => {
    const [mario] = MOCK_USERS.map((u) => u.id);
    const saved = [...MOCK_ORDER_STATUSES];
    try {
      MOCK_ORDER_STATUSES.push({ id: 'status_x', key: 'serving', label: 'Serving', credit: 'sales_and_tips' });
      const r = await mockAssignOrderUser({ orderId: 'order_1004', userId: mario, label: 'serving' });
      expect(r.assignedUser.at(-1)).toMatchObject({ userId: mario, label: 'serving', credit: ['sales', 'tips'] });

      const kitchen = await mockAssignOrderUser({ orderId: 'order_1004', userId: mario, label: 'in-kitchen' });
      expect(kitchen.assignedUser.at(-1)?.credit).toBeUndefined();

      MOCK_ORDER_STATUSES.splice(0, MOCK_ORDER_STATUSES.length);
      // Credit is opt-in: a flow with no statuses gives nothing unless the call names credit.
      const noStatuses = await mockAssignOrderUser({ orderId: 'order_1004', userId: mario, label: 'barber-1' });
      expect(noStatuses.assignedUser.at(-1)?.credit).toBeUndefined();
    } finally {
      MOCK_ORDER_STATUSES.splice(0, MOCK_ORDER_STATUSES.length, ...saved);
      await mockAssignOrderUser({ orderId: 'order_1004', userId: null });
    }
  });

  it('rejects a bad mode and an unassign without a user', async () => {
    await expect(
      mockAssignOrderUser({ orderId: 'order_1004', userId: 'user_mario', mode: 'stack' as never }),
    ).rejects.toThrow("mode must be 'replace' or 'add'");
    await expect(mockAssignOrderUser({ orderId: 'order_1004', userId: null, unassign: true })).rejects.toThrow(
      'unassign needs the userId',
    );
  });

  it('rejects a credit that is not a list of sales / tips', async () => {
    await expect(
      mockAssignOrderUser({ orderId: 'order_1004', userId: 'user_mario', credit: ['commission'] as never }),
    ).rejects.toThrow('credit must be null or a list');
  });

  it('rejects an unknown user and an unknown order', async () => {
    await expect(mockAssignOrderUser({ orderId: 'order_1004', userId: 'nobody' })).rejects.toThrow(
      'User with ID nobody not found',
    );
    await expect(mockAssignOrderUser({ orderId: 'nope', userId: 'user_mario' })).rejects.toThrow(
      'Order with ID nope not found',
    );
  });
});
