import type { ExpenseDefaultCategoryKey } from '@final-commerce/common';

/**
 * An expense to record: money the store spent outside the POS (driver gas, rent, supplies). The same
 * fields Manage's expense form saves (hub-api `CreateExpenseDto`).
 */
export interface RecordExpenseParams {
  /** Day the money was spent, in the store's time zone, as `YYYY-MM-DD`. Never in the future. */
  spentOn: string;
  /** Amount paid, tax included, in integer MINOR currency units (e.g. 6437 = $64.37). At least 1. */
  grossAmountMinor: number;
  /** A category the company added (`ownCategories[]._id` of getExpenseOptions). Send this OR `defaultCategoryKey`. */
  categoryId?: string;
  /** A built-in category (`defaultCategories[].key` of getExpenseOptions). Send this OR `categoryId`. */
  defaultCategoryKey?: ExpenseDefaultCategoryKey;
  /** Who was paid, free text, at most 120 characters. */
  payee?: string;
  /** A name from `paymentMethods` of getExpenseOptions. */
  paymentMethod?: string;
  /** Free text, at most 1000 characters. */
  description?: string;
  /** Tax part of `grossAmountMinor`, in integer MINOR units. Below `grossAmountMinor`. The caller computes it. */
  taxAmountMinor?: number;
  /** The store's tax rate the tax was computed with. */
  taxRateId?: string;
  /** Outlet the expense belongs to. Left out = all outlets, as in Manage. */
  outletId?: string;
  /** Reference number from the receipt or invoice, at most 60 characters. */
  refNumber?: string;
  /** Receipts to attach: `receipt._id` of uploadExpenseReceipt. Each one belongs to a single expense. */
  receiptIds?: string[];
}

/** An expense as the server stored it. */
export interface CFExpense {
  _id: string;
  spentOn: string;
  /** Integer minor units, tax included. */
  grossAmountMinor: number;
  taxAmountMinor?: number;
  /** Stamped from company settings when the expense was recorded. */
  currency: string;
  minorUnits: number;
  categoryId?: string;
  defaultCategoryKey?: ExpenseDefaultCategoryKey;
  payee?: string;
  paymentMethod?: string;
  description?: string;
  taxRateId?: string;
  outletId?: string;
  refNumber?: string;
  /** The user the station is signed in as. */
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecordExpenseResponse {
  success: boolean;
  expense: CFExpense;
  timestamp: string;
}

export type RecordExpense = (params: RecordExpenseParams) => Promise<RecordExpenseResponse>;
