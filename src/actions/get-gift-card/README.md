# getGiftCard

Looks up a gift card by its number and answers with its balance. Gift cards belong to the company and work at
every outlet of it.

The server is asked first, and its answer is the truth at that moment. When the server cannot be reached, the
host answers from the **till's own copy** of the card and says so with `offline: true`: that balance is as of the
till's last sync, plus what this till did since, and another till may have changed the card meanwhile. Say so on
screen.

"No such card" and "could not reach the server" are different answers, and neither is ever answered as a zero
balance.

A number may be typed with spaces: an e-gift card's email shows its 16 digits in groups of four. The card is found
by the number as given, then by the same number without spaces, and the answer carries the card's stored number.

## Parameters

- `cardNumber` (string, required): as typed or scanned. The host trims it and otherwise matches it exactly.
- `pin` (string, optional): on a website, the card's PIN, for a card that has one. A till ignores it.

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

## On a website

The command is available on a published website (the storefront channel), where the shopper asks about their
own card. Nobody stands between a stranger and the card there, so the server answers under tighter rules:

- The company has to turn gift cards on for its website first. Until it does, the command refuses with
  `not-available` (`onlineEnabled` from `getGiftCardSettings` says so up front).
- A card that has a PIN is only answered with it. An e-gift card's email shows its PIN. Show a PIN field next
  to the number and send what the shopper typed as `pin`.
- A card with no PIN is only answered when its number is 12 characters or longer. A shorter number is an
  in-store card and is refused like a card that does not exist.
- Every refusal about the card is `not-found`: a wrong number, a wrong or missing PIN, a locked card and an
  in-store card all read the same. Say "No gift card matches that number and PIN", never which part was wrong.
- A card locks for 15 minutes after 5 wrong PINs, and a visitor who tries too often is refused with
  `too-many-attempts`.
- `offline` is always `false` on success: a website has no copy of the cards and is never answered from one.
- `card.cardNumber` is the number as the shopper typed it, trimmed.

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                | When                                                                    |
| --------------------- | ----------------------------------------------------------------------- |
| `invalid-card-number` | Empty, not text, or longer than 64 characters.                          |
| `not-found`           | No card has that number.                                                |
| `offline`             | The server could not be reached and this till has no copy of the card.  |
| `not-available`       | On a website: the company has not turned gift cards on for its website. |
| `too-many-attempts`   | On a website: too many tries; ask the shopper to wait a few minutes.    |
| `error`               | Anything else; `reason` carries the host's message.                     |
