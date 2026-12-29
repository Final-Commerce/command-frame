# getShipmentLabels

Links to print a shipment's labels, one per parcel, plus the customs form when the carrier made
one. The links expire after about five minutes: ask again right before printing instead of keeping
them.

**Till only.** A published website refuses it.

## Parameters

`params: GetShipmentLabelsParams`

| Parameter    | Type      | Required | Description                                                                              |
| :----------- | :-------- | :------- | :--------------------------------------------------------------------------------------- |
| `shipmentId` | `string`  | `true`   | A `shipmentId` from `getShipments`.                                                      |
| `as`         | `'image'` | `false`  | Answer with pictures in place of links: what `print` takes. Without it, links as before. |

## Response

```typescript
interface GetShipmentLabelsResponse {
  success: boolean;
  labels: { parcel: number; trackingNumber: string | null; format: 'pdf' | 'zpl'; url: string }[];
  customsDocument?: string; // a short-lived link to the customs form
  // with as: 'image' (labels is then empty)
  pictures?: { parcel: number; trackingNumber: string | null; format: 'png'; dpi: number; image: string }[];
  customsPages?: { format: 'png'; dpi: number; image: string }[];
  reason?: 'offline' | 'not_found' | 'no_label' | 'failed'; // present when success is false
  message?: string; // with no_label: Hub's sentence, when it gave one
}
```

`image` is a PNG in base64 with no `data:` prefix. `dpi` is 203: a 4 x 6 in label is 812 x 1218 dots.

## Example

```typescript
const { success, labels, customsDocument, reason } = await renderClient.getShipmentLabels({ shipmentId });
if (!success) return showMessage(reason === 'no_label' ? 'This shipment has no label yet.' : 'Labels did not load.');

labels.forEach((label) => openForPrinting(label.url, label.format));
if (customsDocument) openForPrinting(customsDocument, 'pdf');
```

## Printing at the till

```typescript
const {
  success,
  pictures = [],
  customsPages = [],
  message,
} = await renderClient.getShipmentLabels({
  shipmentId,
  as: 'image',
});
if (!success) return showMessage(message ?? 'The label did not load.');

for (const page of [...pictures, ...customsPages]) {
  await renderClient.print({ type: 'image', data: { image: page.image } });
}
```

The station scales a picture to the paper's width. A label is 4 in (101.6 mm) wide, so on 80 mm or
58 mm receipt paper it prints smaller than its real size and a carrier's scanner may not read it.

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- `zpl` labels are for thermal label printers; `pdf` opens anywhere.
- Only a `pdf` label has a picture. For a `zpl` label, `as: 'image'` answers `no_label` with a `message`.
