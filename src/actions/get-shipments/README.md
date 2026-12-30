# getShipments

The company's carrier shipments, newest first, a page at a time: what a "To ship" screen lists.
Read only. The host asks Hub with the sign-in it already holds, so a flow never handles a token.

**Till only.** A published website refuses it.

## Parameters

`params?: GetShipmentsParams`

| Parameter   | Type      | Required | Description                                                                                                     |
| :---------- | :-------- | :------- | :-------------------------------------------------------------------------------------------------------------- |
| `status`    | `string`  | `false`  | Only shipments in this status, e.g. `awaiting_label`, `label_created`.                                          |
| `orderId`   | `string`  | `false`  | Only this order's shipments.                                                                                    |
| `manual`    | `boolean` | `false`  | `false`: only parcels a carrier label is made for. `true`: only parcels the store sends itself. Left out: both. |
| `attention` | `boolean` | `false`  | `false`: only shipments that need no one. `true`: only those that need someone. Left out: both.                 |
| `withOrder` | `boolean` | `false`  | `true`: each shipment gains `order` (order number, date, customer, the lines it carries).                       |
| `cursor`    | `string`  | `false`  | The `nextCursor` of the previous page.                                                                          |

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
  serviceName: string | null; // "FedEx Economy"; null until a label is made
  status: string; // awaiting_label, label_created, in_transit, delivered, ...
  trackingNumbers: string[];
  parcels: { parcel: number; trackingNumber: string | null; weightG: number }[];
  labelReady: boolean; // getShipmentLabels has something to print
  attention: { reason: string; detail: string | null } | null; // set while the shipment needs someone
  order?: ShipmentOrderView | null; // only with withOrder: true; null when the order is gone
}

interface ShipmentOrderView {
  receiptId: string; // the order number, "ON-002-000017"
  createdAt: string; // ISO 8601
  customerName: string;
  lines: { name: string; sku?: string; attributes?: string; quantity: number }[]; // what this shipment carries
}
```

## Example

```typescript
// The parcels that wait for a carrier label, each with its order number and customer.
const query = { status: 'awaiting_label', manual: false, attention: false, withOrder: true } as const;
const { success, shipments, nextCursor, reason } = await renderClient.getShipments(query);
if (!success) return showMessage(reason === 'offline' ? 'You are offline.' : 'Shipments did not load.');

shipments.forEach((s) => showRow(s.order?.receiptId, s.order?.customerName, s.carrierLabel));
if (nextCursor) showMoreButton(() => renderClient.getShipments({ ...query, cursor: nextCursor }));
```

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- This command only reads. A label is made with `createShipmentLabel` and printed with `getShipmentLabels`.
- `parcels` is empty until a label is made: the parcels are packed then.
- `attention` is set while a shipment needs someone, with a `reason`: `label_unknown` (the carrier did
  not answer clearly, a label may exist, only Final support clears it), `address_rejected`,
  `void_failed`, `order_cancelled`, `delivery_problem`, `returning`, `tracking_stale`,
  `handover_failed`. Show an unknown reason as "needs a look". With `label_unknown` no label can be
  made: offer no "Create label" on it. List the flagged shipments apart with `attention: true`, and
  the ones that wait for a label with `attention: false`.
- No input gives what it always gave: every shipment of the store, without `order`.
