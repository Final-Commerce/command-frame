# getGiftCardSettings

What the company sells gift cards for: the amounts to offer as buttons, whether staff may type another amount, and
the most a card can be loaded with. Call it when the sell screen opens.

The company sets these in the back office (Gift cards → Settings). The till reads its own copy of the company, so
this works **offline** and never refuses. A company that has not saved any settings gets 25.00, 50.00 and 100.00
and may type an amount.

## Parameters

None.

## Response

```typescript
{
  success: true;
  presetAmounts: number[]; // integer MINOR units, smallest first; may be empty
  allowCustomAmount: boolean;
  maxAmount: number; // integer MINOR units
  maxPerOrder?: number; // on a website only: the most e-gift cards one order may hold
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const settings = await command.getGiftCardSettings();
// One button per preset; a free amount field only when it is allowed.
const buttons = settings.presetAmounts;
const showAmountField = settings.allowCustomAmount;

const line = await command.addGiftCardLoad({ cardNumber, amount: buttons[0] });
```

## What the host enforces

The settings are not only for display. `addGiftCardLoad` refuses with `invalid-amount`:

- an amount that is not a preset, when `allowCustomAmount` is false;
- an amount above `maxAmount`, or a reload that would take the card above it.

So render from this command and let `addGiftCardLoad` have the last word; do not copy the rules into the flow.

## On a website

The command is available on a published website (the storefront channel), where it answers what a shopper may
buy an e-gift card for:

- `onlineEnabled` says whether the company sells and takes gift cards on its website at all. It is off until
  the company turns it on in the back office. When it is `false`, hide the gift-card parts of the page.
- `maxAmount` is the online cap for one card, 500.00 (`50000`), not the till's limit.
- `presetAmounts` holds the company's presets that fit under that cap. A preset above it is not offered.
- `allowCustomAmount` follows the company's setting. It is true when no preset fits, as on the till: otherwise
  nothing could be bought.
- `maxPerOrder` is the most e-gift cards one order may hold: 5.

`addEgiftCard` enforces all of it and refuses with `not-available`, `invalid-amount` or `too-many-in-cart`. The line is removed
with `removeNonRevenueItem`. The card is issued and emailed only once the order is paid, and an order holding an
e-gift card always asks the bank to verify the cardholder. The server checks the amount again when the order is
written, so render from this command and do not copy the rules into the flow.
