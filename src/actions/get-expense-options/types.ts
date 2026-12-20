import type { ExpenseDefaultCategoryKey } from '@final-commerce/common';

/** A built-in expense category: always available. Sent to recordExpense as `defaultCategoryKey`. */
export interface CFExpenseDefaultCategory {
  key: ExpenseDefaultCategoryKey;
  name: string;
}

/** A category the company added. Sent to recordExpense as `categoryId`. */
export interface CFExpenseOwnCategory {
  _id: string;
  name: string;
  /** Off = kept on past expenses, but recordExpense refuses it. */
  active: boolean;
}

export interface GetExpenseOptionsResponse {
  success: boolean;
  defaultCategories: CFExpenseDefaultCategory[];
  ownCategories: CFExpenseOwnCategory[];
  /** Payment method names: the built-in presets, then the company's own. */
  paymentMethods: string[];
  timestamp: string;
}

export type GetExpenseOptions = () => Promise<GetExpenseOptionsResponse>;
