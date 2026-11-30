# getShipmentLabels

Links to print a shipment's labels, one per parcel, plus the customs form when the carrier made
one. The links expire after about five minutes: ask again right before printing instead of keeping
them.

**Till only.** A published website refuses it.

## Parameters

`params: GetShipmentLabelsParams`

| Parameter    | Type     | Required | Description                         |
| :----------- | :------- | :------- | :---------------------------------- |
| `shipmentId` | `string` | `true`   | A `shipmentId` from `getShipments`. |

## Response

```typescript
interface GetShipmentLabelsResponse {
  success: boolean;
  labels: { parcel: number; trackingNumber: string | null; format: 'pdf' | 'zpl'; url: string }[];
  customsDocument?: string; // a short-lived link to the customs form
  reason?: 'offline' | 'not_found' | 'no_label' | 'failed'; // present when success is false
}
```

## Example

```typescript
const { success, labels, customsDocument, reason } = await renderClient.getShipmentLabels({ shipmentId });
if (!success) return showMessage(reason === 'no_label' ? 'Buy the label in the Hub first.' : 'Labels did not load.');

labels.forEach((label) => openForPrinting(label.url, label.format));
if (customsDocument) openForPrinting(customsDocument, 'pdf');
```

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- `zpl` labels are for thermal label printers; `pdf` opens anywhere.
