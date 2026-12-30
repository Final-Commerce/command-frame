# getShipmentLabelPrice

What a shipment's label would be made with (carrier, service, parcels) and what the shopper paid for
shipping at checkout. Read only: nothing is made. Show it before `createShipmentLabel`.

What the label costs on the carrier account is never in the answer.

**Till only.** A published website refuses it.

## Parameters

`params: GetShipmentLabelPriceParams`

| Parameter    | Type     | Required | Description                         |
| :----------- | :------- | :------- | :---------------------------------- |
| `shipmentId` | `string` | `true`   | A `shipmentId` from `getShipments`. |

## Response

```typescript
interface GetShipmentLabelPriceResponse {
  success: boolean;
  price?: {
    carrier: string;
    carrierLabel: string; // e.g. "FedEx"
    service: string;
    serviceName: string | null;
    shopperPaid: number | null; // minor units of currency
    currency: string;
    parcels: number;
    // Each parcel as packed today: the store's box by name (null = the item's own packaging),
    // outer size in millimetres, weight in grams. To read, not to change.
    packages: { box: string | null; size: { lengthMm: number; widthMm: number; heightMm: number }; weightG: number }[];
    serviceChanged: boolean;
    sold: { carrier: string; carrierLabel: string; service: string; serviceName: string | null } | null;
  };
  reason?: 'offline' | 'not_found' | 'refused' | 'failed'; // present when success is false
  message?: string; // with refused: Hub's sentence, ready to show
}
```

## Example

```typescript
const { success, price, message } = await renderClient.getShipmentLabelPrice({ shipmentId });
if (!success || !price) return showMessage(message ?? 'The label could not be checked.');

showConfirm(`${price.carrierLabel} ${price.serviceName ?? price.service}, ${price.parcels} parcel(s)`);
price.packages.forEach((p) => showLine(`${p.box ?? 'Own packaging'}, ${p.weightG / 1000} kg`));
```

## Notes

- Never throws: a refusal comes back as `success: false` with a `reason`.
- `serviceChanged: true` means the service sold at checkout has no price today. `sold` says what was
  sold; the other fields are the service offered in its place. Ask the person, then pass that carrier
  and service to `createShipmentLabel` as `confirmReplacement`.
- `refused` covers what Hub will not make a label for, with its reason in `message`: a shipment that
  already has a label, a shipment that needs someone first (`attention` on `getShipments`), an address
  the carrier refuses, missing customs details, a label that would cost more than the shopper paid.
- `packages` is how the parcels are packed today, so staff know which box to take. It cannot be
  changed here: a wrong weight or size is corrected on the product or the box in the Hub.
