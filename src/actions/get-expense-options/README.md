# getExpenseOptions

Returns what an expense form needs to offer: the expense categories and the payment method names. Use it before [recordExpense](../record-expense/README.md).

**Action label:** a control whose press calls `getExpenseOptions` carries `data-final-action="get-expense-options"`.

## Parameters

None

## Response

```typescript
{
  success: boolean;
  defaultCategories: { key: string; name: string }[]; // built-in, always available
  ownCategories: { _id: string; name: string; active: boolean }[]; // added by the company
  paymentMethods: string[]; // the built-in presets, then the company's own
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { defaultCategories, ownCategories, paymentMethods } = await command.getExpenseOptions();
const pickable = ownCategories.filter((category) => category.active);
```

## Notes

- A built-in category goes to `recordExpense` as `defaultCategoryKey`, a company category as `categoryId`.
- A company category with `active: false` is kept on past expenses, but `recordExpense` refuses it. Do not offer it.
- The lists come from the server, so this command needs a connection.

## Error Handling

Throws when the station is offline, or when the signed-in user may not read expenses.
