import type { ShipmentOrderView, ShipmentView } from '../actions/get-shipments/types';

/** The demo store's shipments, newest first: one waiting for a label, one with its label bought. */
export const MOCK_SHIPMENTS: ShipmentView[] = [
  {
    shipmentId: 'shipment_2',
    orderId: 'order_1002',
    carrier: 'canada_post',
    carrierLabel: 'Canada Post',
    service: 'DOM.EP',
    serviceName: null,
    status: 'awaiting_label',
    trackingNumbers: [],
    parcels: [{ parcel: 1, trackingNumber: null, weightG: 1200 }],
    labelReady: false,
  },
  {
    shipmentId: 'shipment_1',
    orderId: 'order_1001',
    carrier: 'canada_post',
    carrierLabel: 'Canada Post',
    service: 'DOM.RP',
    serviceName: 'Regular Parcel',
    status: 'label_created',
    trackingNumbers: ['7023210039414604', '7023210039414611'],
    parcels: [
      { parcel: 1, trackingNumber: '7023210039414604', weightG: 800 },
      { parcel: 2, trackingNumber: '7023210039414611', weightG: 650 },
    ],
    labelReady: true,
  },
];

/** Each demo shipment's order, by shipment id: what `getShipments({ withOrder: true })` adds. */
export const MOCK_SHIPMENT_ORDERS: Record<string, ShipmentOrderView> = {
  shipment_2: {
    receiptId: 'ON-001-001002',
    createdAt: '2026-01-15T16:20:00.000Z',
    customerName: 'Avery Stone',
    lines: [{ name: 'Trail Socks', attributes: 'Size: M', quantity: 2 }],
  },
  shipment_1: {
    receiptId: 'ON-001-001001',
    createdAt: '2026-01-14T10:05:00.000Z',
    customerName: 'Jordan Lee',
    lines: [
      { name: 'Camp Mug', sku: 'MUG-01', quantity: 1 },
      { name: 'Wool Blanket', quantity: 1 },
    ],
  },
};
