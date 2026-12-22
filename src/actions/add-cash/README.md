# addCash

Records cash put into the drawer, such as a float top-up, in the cash ledger of the open register session.

**Action label:** a control whose press calls `addCash` carries `data-final-action="add-cash"`.

It writes the same ledger entry station home writes for "Add cash": the POS fills in the time, the staff member, the station and the session, and works out the new drawer balance. The entry shows in station home's Cash Drawer screen and in the Hub like any other.

It does not open the drawer. Call [openCashDrawer](../open-cash-drawer/README.md) as well if the drawer should open.

## Parameters

```typescript
{
  amount: number; // integer minor units, above 0 (2000 = $20.00)
  note?: string;  // optional reason shown next to the entry
}
```

## Response

```typescript
{
  success: boolean;
  entry: CashEntry; // the ledger entry that was recorded
  balance: number; // expected cash in the drawer after it, integer minor units
  timestamp: string;
}
```

`CashEntry` is described in [getCashTransactions](../get-cash-transactions/README.md).

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { balance } = await command.addCash({ amount: 5000, note: 'Float top-up' });
```

## Notes

- Works offline. The entry is saved on the station and synced when the connection is back.
- The flow does no arithmetic. Show `balance` as returned.

## Error Handling

Throws when:

- `amount` is missing, not a whole number, or not above 0
- `note` is not a string
- the station has no open register session
- no staff member is signed in
