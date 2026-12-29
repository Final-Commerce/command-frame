# createShipmentLabel

Makes the shipment's label with the carrier, for the carrier and service the shopper chose and paid
for at checkout. The store is not charged. Then print it with `getShipmentLabels`.

Needs the Orders right on the active user's role, as in Hub. Online only.

**Till only.** A published website refuses it.

## Parameters

`params: CreateShipmentLabelParams`

| Parameter            | Type                                   | Required | Description                                                                                      |
| :------------------- | :------------------------------------- | :------- | :----------------------------------------------------------------------------------------------- |
| `shipmentId`         | `string`                               | `true`   | A `shipmentId` from `getShipments`.                                                              |
| `confirmReplacement` | `{ carrier: string; service: string }` | `false`  | Only when `getShipmentLabelPrice` answered `serviceChanged`: the carrier and service it offered. |

## Response

```typescript
interface CreateShipmentLabelResponse {
  success: boolean;
  shipment?: ShipmentView; // as in getShipments, now with its label
  reason?: 'offline' | 'not_found' | 'refused' | 'no_permission' | 'failed'; // present when success is false
  message?: string; // with refused: Hub's sentence, ready to show
}
```

## Example

```typescript
const { success, shipment, reason, message } = await renderClient.createShipmentLabel({ shipmentId });
if (success) return printLabels(shipment.shipmentId);
if (reason === 'failed') return showMessage('No answer. Check the shipment before trying again.');
showMessage(message ?? 'The label was not made.');
```

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- `failed` means no clear answer came back, so a label may or may not exist. Read the shipment again
  with `getShipments` before another try. Hub itself refuses a second label while the first is unknown.
- `no_permission`: check first with `checkPermission({ permission: 'orders' })` to hide the button.
