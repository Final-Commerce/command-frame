# removeCash

Records cash taken out of the drawer, such as a cash drop, in the cash ledger of the open register session.

**Action label:** a control whose press calls `removeCash` carries `data-final-action="remove-cash"`.

It writes the same ledger entry station home writes for "Remove cash": the POS fills in the time, the staff member, the station and the session, and works out the new drawer balance. The entry shows in station home's Cash Drawer screen and in the Hub like any other.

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

const { balance } = await command.removeCash({ amount: 2000, note: 'Bank drop' });
```

For money given to a customer (a lottery prize, a bottle deposit), use [addCustomerPayout](../add-customer-payout/README.md) and [payOutCash](../pay-out-cash/README.md) instead: those are on the order and the receipt, and take the cash off the drawer themselves.

```typescript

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

The amount is not checked against the drawer balance, the same as station home: the ledger records what staff did, and the balance can go below zero if the count was already off.
