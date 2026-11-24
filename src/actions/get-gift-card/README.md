# getGiftCard

Looks up a gift card by its number and answers with its balance. Gift cards belong to the company and work at
every outlet of it.

The balance lives on the server only, so this **needs a connection**. "No such card" and "could not reach the
server" are different answers, and neither is ever answered as a zero balance.

## Parameters

- `cardNumber` (string, required): as typed or scanned. The host trims it and otherwise matches it exactly.

## Response

```typescript
| { success: true; card: { cardNumber: string; balance: number }; timestamp: string }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

`balance` is in integer MINOR currency units (e.g. `1575` = $15.75). An empty card is a card with `balance: 0`.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const answer = await command.getGiftCard({ cardNumber });
if (answer.success) {
  showBalance(answer.card.balance);
} else if (answer.code === 'not-found') {
  showMessage('No gift card has that number.');
} else if (answer.code === 'offline') {
  showMessage('Gift cards need a connection.');
} else {
  showMessage(answer.reason);
}
```

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                | When                                                      |
| --------------------- | --------------------------------------------------------- |
| `invalid-card-number` | Empty, not text, or longer than 64 characters.            |
| `not-found`           | No card has that number.                                  |
| `offline`             | The device is offline or the server could not be reached. |
| `error`               | Anything else; `reason` carries the host's message.       |
