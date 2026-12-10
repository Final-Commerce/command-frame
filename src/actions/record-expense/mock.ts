import type { RecordExpense, RecordExpenseParams, RecordExpenseResponse } from './types';

export const mockRecordExpense: RecordExpense = (params: RecordExpenseParams): Promise<RecordExpenseResponse> => {
  console.log('[Mock] recordExpense called', params);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(params?.spentOn ?? '')) {
    throw new Error('recordExpense: spentOn must be YYYY-MM-DD');
  }
  if (!Number.isInteger(params.grossAmountMinor) || params.grossAmountMinor < 1) {
    throw new Error('recordExpense: grossAmountMinor must be a whole number of minor units, at least 1');
  }
  if ((params.categoryId === undefined) === (params.defaultCategoryKey === undefined)) {
    throw new Error('recordExpense: pass exactly one of categoryId or defaultCategoryKey');
  }

  const now = new Date().toISOString();
  // The stored expense does not list its receipts.
  const fields = { ...params };
  delete fields.receiptIds;
  return Promise.resolve({
    success: true,
    expense: {
      ...fields,
      _id: `mock_expense_${Date.now()}`,
      currency: 'USD',
      minorUnits: 2,
      createdBy: 'mock_user_1',
      createdAt: now,
      updatedAt: now,
    },
    timestamp: now,
  });
};
