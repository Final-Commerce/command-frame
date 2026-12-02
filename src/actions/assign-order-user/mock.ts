import { applyAssignment, applyTipShares, defaultAssignmentCredit } from '@final-commerce/common';
import type { AssignOrderUser, AssignOrderUserParams, AssignOrderUserResponse } from './types';
import {
  MOCK_ORDERS,
  MOCK_ORDER_STATUSES,
  MOCK_PARKED_ORDERS,
  MOCK_USERS,
  mockPublishEvent,
} from '../../demo/database';

export const mockAssignOrderUser: AssignOrderUser = async (
  params: AssignOrderUserParams,
): Promise<AssignOrderUserResponse> => {
  console.log('[Mock] assignOrderUser called', params);

  if (!params?.orderId) {
    throw new Error('assignOrderUser: the demo has no live-cart order — pass an orderId');
  }
  if (params.userId !== null && typeof params.userId !== 'string') {
    throw new Error('assignOrderUser: userId must be a user id or null');
  }

  const credit = params.credit;
  if (credit != null && (!Array.isArray(credit) || credit.some((kind) => kind !== 'sales' && kind !== 'tips'))) {
    throw new Error("assignOrderUser: credit must be null or a list of 'sales' / 'tips'");
  }

  if (params.mode !== undefined && params.mode !== 'replace' && params.mode !== 'add') {
    throw new Error("assignOrderUser: mode must be 'replace' or 'add'");
  }
  if (params.unassign && params.userId === null) {
    throw new Error('assignOrderUser: unassign needs the userId to unassign');
  }

  const order = [...MOCK_ORDERS, ...MOCK_PARKED_ORDERS].find((o) => o._id === params.orderId);
  if (!order) {
    throw new Error(`Order with ID ${params.orderId} not found`);
  }

  if (params.userId !== null && !params.unassign && !MOCK_USERS.some((u) => u.id === params.userId)) {
    throw new Error(`User with ID ${params.userId} not found`);
  }
  order.assignedUser = applyAssignment(order, {
    userId: params.userId,
    label: params.label,
    mode: params.mode,
    unassign: params.unassign,
    credit: params.credit,
    defaultCredit: defaultAssignmentCredit(MOCK_ORDER_STATUSES, params.label),
    at: new Date().toISOString(),
  });
  // Tip credit lives on the payments: recompute every tip's shares, as the register does.
  const tips = applyTipShares(order, order.paymentMethods);
  if (tips.changed) order.paymentMethods = tips.paymentMethods;

  mockPublishEvent('orders', 'order-updated', { order });

  return {
    success: true,
    orderId: order._id!,
    assignedUser: order.assignedUser,
    timestamp: new Date().toISOString(),
  };
};
