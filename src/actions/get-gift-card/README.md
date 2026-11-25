# getGiftCard

Looks up a gift card by its number and answers with its balance. Gift cards belong to the company and work at
every outlet of it.

The server is asked first, and its answer is the truth at that moment. When the server cannot be reached, the
host answers from the **till's own copy** of the card and says so with `offline: true`: that balance is as of the
till's last sync, plus what this till did since, and another till may have changed the card meanwhile. Say so on
screen.

"No such card" and "could not reach the server" are different answers, and neither is ever answered as a zero
balance.

## Parameters

- `cardNumber` (string, required): as typed or scanned. The host trims it and otherwise matches it exactly.

## Response

```typescript
| { success: true; card: { cardNumber: string; balance: number }; offline: boolean; timestamp: string }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

`balance` is in integer MINOR currency units (e.g. `1575` = $15.75). An empty card is a card with `balance: 0`.
A balance below zero means the card was overdrawn while a till was offline.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const answer = await command.getGiftCard({ cardNumber });
if (answer.success) {
  showBalance(answer.card.balance, { mayBeOutOfDate: answer.offline });
} else if (answer.code === 'not-found') {
  showMessage('No gift card has that number.');
} else if (answer.code === 'offline') {
  showMessage('This till is offline and does not know that card.');
} else {
  showMessage(answer.reason);
}
```

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                | When                                                                   |
| --------------------- | ---------------------------------------------------------------------- |
| `invalid-card-number` | Empty, not text, or longer than 64 characters.                         |
| `not-found`           | No card has that number.                                               |
| `offline`             | The server could not be reached and this till has no copy of the card. |
| `error`               | Anything else; `reason` carries the host's message.                    |
