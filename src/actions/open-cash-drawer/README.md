# openCashDrawer

Opens the cash drawer (if connected to a compatible device).

**Action label:** a control whose press calls `openCashDrawer` carries `data-final-action="open-cash-drawer"`.

It can also write a "drawer opened" line in the cash ledger, so a no-sale opening can be audited later. That is off by default: right after a cash sale the sale itself is already in the ledger, and a second line would only be noise.

## Parameters

```typescript
{
  log?: boolean; // write a "drawer opened" ledger line. Default false
  note?: string; // reason shown next to the line. Passing a note implies log: true
}
```

All parameters are optional. `openCashDrawer()` with nothing behaves as before.

## Response

```typescript
{
  success: boolean;
  entry?: CashEntry | null; // the ledger line, or null when nothing was logged. Absent on hosts without logging
  timestamp: string;
}
```

`CashEntry` is described in [getCashTransactions](../get-cash-transactions/README.md).

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

// After a cash sale: just open it
await command.openCashDrawer();

// A "No sale" button: open it and leave a trace
await command.openCashDrawer({ note: 'No sale: change for a customer' });
```

## Notes

- Only works if a cash drawer is connected and configured
- May not work in web environments without native device support
- The drawer always opens first. If the station has no open register session there is no ledger to write to, so `entry` is null and the call still succeeds.
- The ledger line has amount 0 and does not change the drawer balance.

## Error Handling

Throws when `note` is not a string or `log` is not a boolean. Nothing is opened in that case.
