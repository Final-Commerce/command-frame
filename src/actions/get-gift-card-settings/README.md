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
