import { EXPENSE_DEFAULT_CATEGORIES, EXPENSE_PAYMENT_METHOD_PRESETS } from '@final-commerce/common';
import type { GetExpenseOptions, GetExpenseOptionsResponse } from './types';

export const mockGetExpenseOptions: GetExpenseOptions = (): Promise<GetExpenseOptionsResponse> => {
  console.log('[Mock] getExpenseOptions called');

  return Promise.resolve({
    success: true,
    defaultCategories: EXPENSE_DEFAULT_CATEGORIES.map(({ key, name }) => ({ key, name })),
    ownCategories: [{ _id: 'mock_expense_category_1', name: 'Staff lunches', active: true }],
    paymentMethods: [...EXPENSE_PAYMENT_METHOD_PRESETS],
    timestamp: new Date().toISOString(),
  });
};
