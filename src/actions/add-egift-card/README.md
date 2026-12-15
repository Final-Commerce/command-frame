# addEgiftCard

Adds an e-gift card to the cart: a gift card that is emailed to someone instead of handed over. The line carries
the amount and who the card is for. Nothing else happens here.

Once the **paid order** reaches the server, the server gives the card a 16-digit number, puts the amount on it and
emails it to the recipient, with the number, the balance and a barcode. The card is then a gift card like any
other: `getGiftCard` finds it and `redeemGiftCard` spends it, at every outlet of the company. A person may type the
number with the spaces the email shows; both commands find it either way.

This works **offline**: it only changes the cart. The card is made and emailed when the order has synced, so a
sale made offline is emailed once the till is connected again.

The amount is not revenue: it is a liability until the card is spent. An e-gift line is not refundable. Voiding the
order before the card is issued means no card is issued; a card that was already emailed stays valid.

The flow never sees the card number and must not make one up. Do not use `addNonRevenueItem` for an e-gift card:
this command writes the line the server reads.

## Parameters

- `amount` (number, required): what to put on the card, in integer MINOR currency units (e.g. `5000` = $50.00).
- `recipientEmail` (string, required): where the card is sent. The host trims and lower-cases it. Ask the cashier
  to read the address back to the customer: a typo sends the card to a stranger.
- `recipientName` (string, optional): shown in the email's greeting. At most 100 characters.
- `senderName` (string, optional): "{senderName} sent you a gift card". At most 100 characters.
- `message` (string, optional): the buyer's note. At most 500 characters, counted as a person counts them (an
  emoji is one). Longer text is cut, so show a counter.
- `label` (string, optional): shown on the cart line and the receipt. Defaults to
  `"E-gift card for <recipient name, or email>"`.

## Response

```typescript
| { success: true; externalId: string; amount: number; recipientEmail: string; label: string; timestamp: string }
| { success: false; code: GiftCardRefusalCode; reason: string; timestamp: string }
```

`externalId` is the cart line's id. Remove the line with `removeNonRevenueItem({ externalId })`. A cart may hold
several e-gift lines: each becomes its own card and its own email.

## On a website

The command is available on a published website (the storefront channel), where the shopper buys the card for
someone themselves. It works the same way, under tighter rules, because nobody stands between a stranger and the
card:

- The company has to turn gift cards on for its website first (back office, Gift cards settings). Until it
  does, `getGiftCardSettings` answers `onlineEnabled: false` and this command refuses with `not-available`:
  hide the e-gift form.
- One card holds at most 500.00 (`50000`). `getGiftCardSettings` answers this as `maxAmount`.
- One order holds at most 5 e-gift cards (`maxPerOrder`). Adding a sixth is refused with `too-many-in-cart`.
- The company's settings still decide the amounts: its presets that fit under the cap, and a typed amount only
  when the company allows one.
- The line is removed with `removeNonRevenueItem({ externalId })`, which a website can call too.
- `startCheckout` sends the line with the order. The server checks the amount and the address again; the page's
  own check is only there to tell the shopper early.
- The card is issued and emailed only once the order is paid. An order that is never paid issues nothing.
- An order holding an e-gift card always asks the bank to verify the cardholder (3-D Secure), so the shopper may
  be sent to their bank before the payment completes.

`getGiftCard`, `redeemGiftCard` and `addGiftCardLoad` are not available on a website.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { presetAmounts, allowCustomAmount } = await command.getGiftCardSettings();
// ...render the amounts, the recipient and the optional "from" fields...

const line = await command.addEgiftCard({ amount: 5000, recipientEmail, recipientName, senderName, message });
if (!line.success) showMessage(line.reason);
else showMessage(`E-gift card added. It is emailed to ${line.recipientEmail} once the order is paid.`);
// ...then take payment with any tender.
```

Call it once per tap: disable the button while the call is in flight.

## Refusals

The command does not throw. It resolves `{ success: false, code, reason }` with one of:

| `code`                    | When                                                                                                                                                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid-amount`          | Not a positive whole number of minor units; not one of the company's preset amounts when it does not allow a typed amount (see `getGiftCardSettings`); or more than 10,000.00 (`1000000`), on a website more than 500.00 (`50000`). |
| `invalid-recipient-email` | Missing, or not one email address.                                                                                                                                                                                                  |
| `too-many-in-cart`        | On a website: the order already holds the most e-gift cards allowed (`maxPerOrder` from `getGiftCardSettings`).                                                                                                                     |
| `not-available`           | On a website: the company has not turned gift cards on for its website (`onlineEnabled` from `getGiftCardSettings`).                                                                                                                |
| `error`                   | Anything else, such as a cart that can no longer be edited.                                                                                                                                                                         |
