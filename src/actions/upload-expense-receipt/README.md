# uploadExpenseReceipt

Stores a receipt photo or PDF for an expense. It returns the receipt's id, which you pass in `receiptIds` of [recordExpense](../record-expense/README.md).

**Action label:** a control whose press calls `uploadExpenseReceipt` carries `data-final-action="upload-expense-receipt"`.

The file is saved by the server, not on the station, so this command needs a connection. Receipts are private: the response has no URL.

## Parameters

```typescript
{
  base64: string; // file content, no data URL prefix, at most 20 MB
  filename: string; // .jpg, .jpeg, .png, .webp, .heic, .heif or .pdf
  mimeType?: string; // optional, the server reads the type from the extension
}
```

## Response

```typescript
{
  success: boolean;
  receipt: {
    _id: string; // pass it in receiptIds of recordExpense
    name: string;
    mimeType: string;
    size: number; // bytes
    createdAt: string;
  }
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { receipt } = await command.uploadExpenseReceipt({ base64, filename: 'gas.jpg' });

await command.recordExpense({
  spentOn: '2026-12-07',
  grossAmountMinor: 6437,
  defaultCategoryKey: 'fuel',
  receiptIds: [receipt._id],
});
```

## Notes

- One file per call. An expense takes several receipts: upload each one, then send all the ids.
- A receipt that is never used in `recordExpense` stays unattached. It is not shown anywhere.
- The signed-in user of the station needs the Expenses permission.

## Error Handling

Throws when:

- the station is offline
- `base64` or `filename` is missing, or `base64` is not valid base64
- the server refuses the file: the type is not JPG, PNG, WebP, HEIC or PDF, it is larger than 20 MB, or the signed-in user may not record expenses. The server's message is passed on.
