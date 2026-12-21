# getGiftCard

Looks up a gift card by its number and answers with its balance. Gift cards belong to the company and work at
every outlet of it.

The server is asked first, and its answer is the truth at that moment. When the server cannot be reached, the
host answers from the **till's own copy** of the card and says so with `offline: true`: that balance is as of the
till's last sync, plus what this till did since, and another till may have changed the card meanwhile. Say so on
screen.

"No such card" and "could not reach the server" are different answers, and neither is ever answered as a zero
balance.

A number may be typed with spaces or hyphens: an e-gift card's email shows its 16 digits in groups of four, and a
printed card may show hyphens. The host matches and stores numbers without them (`normalizeGiftCardNumber` in
`@final-commerce/common`), so `5062 0290 0107 7174`, `5062-0290-0107-7174` and `5062029001077174` are one card, and
the answer carries the number as stored.

### Cards not sold yet

A shop that orders printed cards imports its supplier's list of numbers in the back office. Those cards exist but
are **not sold yet** (`status: 'unsold'`): they hold nothing and cannot be spent until a till sells one with
[`addGiftCardLoad`](../add-gift-card-load/README.md). A till's lookup answers them, so the sell screen can show
"Not sold yet". A card printed with a fixed value carries it as `faceValue`, and is sold for exactly that amount:
when `status === 'unsold' && faceValue`, show it as the amount instead of the preset buttons. A card keeps its
`faceValue` once sold, so check `status` too: a sold card is reloaded for any amount the company allows. Every
other card is `active`.

A card the shop has **locked** (lost or stolen, or a chargeback on the order that bought it) answers
`locked: true`: show it as locked. Its balance is still shown, but `redeemGiftCard` and `addGiftCardLoad` refuse
it with `card-locked` until the shop unlocks it in the back office. On a website a locked card is not found at all.

## Parameters

- `cardNumber` (string, required): as typed or scanned. The host trims it and otherwise matches it exactly.
- `pin` (string, optional): on a website, the card's PIN, for a card that has one. A till ignores it.

## Response

```typescript
| {
    success: true;
    card: {
      cardNumber: string;
      balance: number;
      status: 'active' | 'unsold'; // 'unsold': imported, not sold at a till yet
      faceValue?: number; // a printed card's fixed value; absent for an open card
      locked?: boolean; // true: the shop locked it; it cannot be spent or loaded here
    };
    offline: boolean;
    timestamp: string;
  }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

`balance` and `faceValue` are in integer MINOR currency units (e.g. `1575` = $15.75). An empty card is a card with
`balance: 0`. A balance below zero means the card was overdrawn while a till was offline. An unsold card always
holds `0`.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const answer = await command.getGiftCard({ cardNumber });
if (answer.success && answer.card.status === 'unsold') {
  showNotSoldYet(answer.card.faceValue); // sell it with addGiftCardLoad; a printed value is the only amount
} else if (answer.success) {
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
- A card needs a PIN to be used on a website, and is only answered with it. An e-gift card's email shows its
  PIN; a printed card's PIN comes from the shop's supplier. Show a PIN field next to the number and send what the
  shopper typed as `pin`. A card with no PIN is an in-store card: it is refused like a card that does not exist.
  Without a `pin` the command refuses at once, without asking the server.
- A card not sold yet is refused the same way: it is answered on a website only once a till has sold it, so
  `status` is always `active` there.
- Every refusal about the card is `not-found`: a wrong number, a wrong or missing PIN, a locked card, an in-store
  card and an unsold card all read the same. Say "No gift card matches that number and PIN", never which part was
  wrong.
- A card locks for 15 minutes after 5 wrong PINs, and a visitor who tries too often is refused with
  `too-many-attempts`.
- `offline` is always `false` on success: a website has no copy of the cards and is never answered from one.
- `card.cardNumber` is the number as the shopper typed it, trimmed.
- The mock (no host) cannot tell a till from a website: it answers the website way when the call sends a `pin`
  with something in it (an empty or blank `pin` is no PIN, as the host reads it) or a mock checkout has been
  started. The demo cards `GC-1000`, `GC-2000` and `GC-EMPTY` have the PINs
  `123456`, `200020` and `000000`.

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
