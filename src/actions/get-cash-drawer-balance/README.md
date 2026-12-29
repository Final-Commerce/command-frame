# getCashDrawerBalance

Returns the cash the drawer should hold now, for the open register session.

**Action label:** a control whose press calls `getCashDrawerBalance` carries `data-final-action="get-cash-drawer-balance"`.

The balance is the session's opening amount plus and minus every cash entry since: cash sales, cash refunds, cash added, cash removed and cash given to customers ([payOutCash](../pay-out-cash/README.md)). The POS computes it. It is the same figure station home shows as the current balance.

## Parameters

None

## Response

```typescript
{
  success: boolean;
  balance: number | null; // integer minor units; null when there is no open session
  openingAmount: number | null; // integer minor units
  currency: string | null;
  sessionId: string | null;
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { balance, currency } = await command.getCashDrawerBalance();
```

## Notes

- With no open session every field except `success` and `timestamp` is null. It does not throw.
- Works offline.

## Error Handling

None
