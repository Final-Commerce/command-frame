# getCashTransactions

Returns the cash ledger of a register session, newest first.

**Action label:** a control whose press calls `getCashTransactions` carries `data-final-action="get-cash-transactions"`.

The ledger holds every cash movement of the session: cash sales, cash refunds, cash added, cash removed, cash given to customers ([payOutCash](../pay-out-cash/README.md)), and logged drawer openings. Each entry carries the drawer balance right after it, as the POS computed it.

## Parameters

```typescript
{
  sessionId?: string; // defaults to the open session on this station
  limit?: number;     // page size, default 100, maximum 500
  offset?: number;    // entries to skip, default 0
}
```

## Response

```typescript
{
  success: boolean;
  entries: CashEntry[];
  total: number;            // cash entries in the session, ignoring paging
  sessionId: string | null; // null when there is no open session and none was given
  timestamp: string;
}

interface CashEntry {
  id: string;
  type: 'sale' | 'refund' | 'add' | 'withdrawal' | 'customer-payout' | 'payout-reversal' | 'cash-drawer-opened';
  amount: number;            // integer minor units, never negative; the direction is given by type
  balance: number;           // expected cash in the drawer right after this entry
  currency: string;
  note: string | null;
  employeeId: string | null; // resolve the name with getUsers
  orderId: string | null;
  refundId: string | null;
  sessionId: string;
  createdAt: string;         // ISO 8601
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { entries } = await command.getCashTransactions();
const removed = entries.filter((entry) => entry.type === 'withdrawal');
```

## Notes

- With no open session and no `sessionId`, the response is an empty list with `sessionId: null`. It does not throw.
- Works offline: it reads the station's own data.
- Card and other non-cash payments are not in this list.

## Error Handling

Throws when `limit` or `offset` is not a whole number, `limit` is below 1 or above 500, or `offset` is below 0.
