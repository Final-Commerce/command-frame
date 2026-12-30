# editCustomPayout

Changes a payout line in the cart, such as the number of bottles returned. The line is the one [addCustomPayout](../add-custom-payout/README.md) made; only the fields you pass are changed.

**Action label:** a control whose press calls `editCustomPayout` carries `data-final-action="edit-custom-payout"`.

## Parameters

| Field        | Type               | Required | Description                                                                 |
| :----------- | :----------------- | :------- | :-------------------------------------------------------------------------- |
| `externalId` | `string`           | Yes      | The line to change: the `externalId` returned by `addCustomPayout`.         |
| `label`      | `string`           | No       | The new name.                                                               |
| `price`      | `number \| string` | No       | What the customer gets for each one, a positive integer in minor units.     |
| `quantity`   | `number`           | No       | How many. A positive integer.                                               |
| `reference`  | `string`           | No       | The new reference number. An empty string takes the reference off the line. |

## Response

The same as [addCustomPayout](../add-custom-payout/README.md#response), with the line as it is after the edit.

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { externalId } = await command.addCustomPayout({ label: 'Bottle return', price: 10, quantity: 24 });
// One more bottle turned up:
await command.editCustomPayout({ externalId, quantity: 25 });
```

A reversal ([reversePayout](../reverse-payout/README.md)) cannot be edited. To take a line off, use [removeNonRevenueItem](../remove-non-revenue-item/README.md).

## Errors

The call rejects and the line is left as it was:

- `INVALID_PAYOUT: …` — the line is not a payout in this cart, or a value is not as described above.
- `PAYOUT_ALREADY_PAID: …` — a payout with this `reference` is already on this order, or was paid out on an earlier one. The text names that order: show it to the cashier.

## Paid orders

Refused while the order in this cart has any payment on it, like every change to its items. Check `itemsLocked` from [`getCurrentCart`](../get-current-cart/README.md) to disable the control up front.
