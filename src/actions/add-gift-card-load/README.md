# addGiftCardLoad

Adds a gift-card sale or reload to the cart: a line for the amount, naming the card it loads. Gift cards belong to
the company and work at every outlet of it.

Nothing is put on the card here. The card is credited by the server when the **paid order** reaches it, as a new
card if the number is new and as a reload if the card exists. The flow does not say which: use `getGiftCard` first
if you want to show the customer whether the card exists and what it holds.

This works **offline**: it only changes the cart. A card sold while the till is offline can be spent on that till
straight away; other tills see it once the order has synced.

The amount is not revenue: it is a liability until the card is spent. A gift-card line is not refundable.

## Parameters

- `cardNumber` (string, required): as typed or scanned. The host trims it and otherwise keeps it exactly.
- `amount` (number, required): what to put on the card, in integer MINOR currency units (e.g. `5000` = $50.00).
- `label` (string, optional): shown on the cart line and the receipt. Defaults to `"Gift card <number>"`.

## Response

```typescript
| { success: true; externalId: string; cardNumber: string; amount: number; label: string; timestamp: string }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

`externalId` is the cart line's id. Remove the line with `removeNonRevenueItem({ externalId })`.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const line = await command.addGiftCardLoad({ cardNumber, amount: 5000 });
if (!line.success) showMessage(line.reason);
// ...then take payment with any tender. The card is credited once the order is paid in full.
```

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                | When                                                                                                                                                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid-card-number` | Empty, not text, or longer than 64 characters.                                                                                                                                                                                                                                                    |
| `invalid-amount`      | Not a positive whole number of minor units; not one of the company's preset amounts when it does not allow a typed amount (see `getGiftCardSettings`); more than 10,000.00 (`1000000`); or a reload that would take the card over 10,000.00. In the last case `balance` says what the card holds. |
| `already-in-cart`     | The cart already has a line for this card. Remove it to change the amount.                                                                                                                                                                                                                        |
| `error`               | Anything else, such as a cart that can no longer be edited.                                                                                                                                                                                                                                       |
