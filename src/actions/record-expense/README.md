# recordExpense

Records an expense: money the store spent outside the POS (driver gas, rent, supplies). It is the same record Manage's Expenses page saves, so it shows up there right away.

**Action label:** a control whose press calls `recordExpense` carries `data-final-action="record-expense"`.

The expense is saved by the server, not on the station, so this command needs a connection. The server applies the same rules as Manage's expense form.

## Parameters

```typescript
{
  spentOn: string; // 'YYYY-MM-DD', the store's local day, never in the future
  grossAmountMinor: number; // amount paid, tax included, integer minor units, at least 1
  categoryId?: string; // a company category, OR
  defaultCategoryKey?: string; // a built-in category
  payee?: string; // at most 120 characters
  paymentMethod?: string;
  description?: string; // at most 1000 characters
  taxAmountMinor?: number; // tax part of the amount, integer minor units, below grossAmountMinor
  taxRateId?: string;
  outletId?: string; // left out = all outlets
  refNumber?: string; // at most 60 characters
  receiptIds?: string[]; // receipts from uploadExpenseReceipt
}
```

Send exactly one of `categoryId` and `defaultCategoryKey`. Read both lists, and the payment method names, with [getExpenseOptions](../get-expense-options/README.md).

## Response

```typescript
{
  success: boolean;
  expense: CFExpense; // the saved expense, with _id, currency, minorUnits, createdBy, createdAt, updatedAt
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { defaultCategories } = await command.getExpenseOptions();
const { outlet } = await command.getActiveOutlet();

const { expense } = await command.recordExpense({
  spentOn: '2026-12-07',
  grossAmountMinor: 6437,
  defaultCategoryKey: defaultCategories[0].key,
  payee: 'Shell',
  paymentMethod: 'Cash',
  outletId: outlet?.id,
});
```

## Notes

- Amounts are integer minor units. The command does not compute tax: send `taxAmountMinor` yourself, or leave it out.
- `createdBy` is the user the station is signed in as, and that user's role needs the Expenses permission. It is not the employee who entered their PIN on the till.
- An expense paid from the cash drawer does not change the cash ledger. Call [removeCash](../remove-cash/README.md) too when cash left the drawer.
- To attach a receipt photo or PDF, upload it first with [uploadExpenseReceipt](../upload-expense-receipt/README.md) and send its id in `receiptIds`.

## Error Handling

Throws when:

- the station is offline
- a required field is missing or malformed, or both or neither category fields are sent
- the server refuses the expense: the day is in the future, the tax is not below the amount, the category is turned off or not found, the tax rate or outlet is not this company's, a receipt is not found or already belongs to another expense, or the signed-in user may not record expenses. The server's message is passed on.
