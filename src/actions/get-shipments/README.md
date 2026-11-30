# getShipments

The company's carrier shipments, newest first, a page at a time: what a "To ship" screen lists.
Read only. The host asks Hub with the sign-in it already holds, so a flow never handles a token.

**Till only.** A published website refuses it.

## Parameters

`params?: GetShipmentsParams`

| Parameter | Type     | Required | Description                                                            |
| :-------- | :------- | :------- | :--------------------------------------------------------------------- |
| `status`  | `string` | `false`  | Only shipments in this status, e.g. `awaiting_label`, `label_created`. |
| `orderId` | `string` | `false`  | Only this order's shipments.                                           |
| `cursor`  | `string` | `false`  | The `nextCursor` of the previous page.                                 |

## Response

```typescript
interface GetShipmentsResponse {
  success: boolean;
  shipments: ShipmentView[]; // empty when success is false
  nextCursor?: string; // missing on the last page
  reason?: 'offline' | 'failed'; // present when success is false
}

interface ShipmentView {
  shipmentId: string;
  orderId: string;
  carrier: 'canada_post' | 'ups' | 'fedex' | 'dhl' | 'manual';
  carrierLabel: string; // "Canada Post"
  service: string | null; // the carrier's service code
  status: string; // awaiting_label, label_created, in_transit, delivered, ...
  trackingNumbers: string[];
  parcels: { parcel: number; trackingNumber: string | null; weightG: number }[];
  labelReady: boolean; // getShipmentLabels has something to print
}
```

## Example

```typescript
const { success, shipments, nextCursor, reason } = await renderClient.getShipments({ status: 'label_created' });
if (!success) return showMessage(reason === 'offline' ? 'You are offline.' : 'Shipments did not load.');

shipments.filter((s) => s.labelReady).forEach(showPrintButton); // getShipmentLabels({ shipmentId })
if (nextCursor) showMoreButton(() => renderClient.getShipments({ status: 'label_created', cursor: nextCursor }));
```

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- Labels are bought on the Hub's order page; this command only reads.
