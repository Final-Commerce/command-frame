# voidShipmentLabel

Cancels the shipment's label with the carrier. The shipment waits for a label again. A voided label
must not be used.

Needs the Orders right on the active user's role, as in Hub. Online only.

**Till only.** A published website refuses it.

## Parameters

`params: VoidShipmentLabelParams`

| Parameter    | Type     | Required | Description                         |
| :----------- | :------- | :------- | :---------------------------------- |
| `shipmentId` | `string` | `true`   | A `shipmentId` from `getShipments`. |

## Response

```typescript
interface VoidShipmentLabelResponse {
  success: boolean;
  shipment?: ShipmentView; // as in getShipments, without its label
  reason?: 'offline' | 'not_found' | 'refused' | 'no_permission' | 'failed'; // present when success is false
  message?: string; // with refused: Hub's sentence, ready to show
}
```

## Example

```typescript
const { success, reason, message } = await renderClient.voidShipmentLabel({ shipmentId });
if (success) return reloadShipments();
if (reason === 'failed') return showMessage('No answer. Check the shipment before trying again.');
showMessage(message ?? 'The label was not voided.');
```

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- `refused` with a `message` when the carrier will not cancel it (already picked up, too late), or when
  the carrier did not answer and the label may or may not be cancelled.
