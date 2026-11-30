import type { ShipmentView } from '../actions/get-shipments/types';

/** The demo store's shipments, newest first: one waiting for a label, one with its label bought. */
export const MOCK_SHIPMENTS: ShipmentView[] = [
  {
    shipmentId: 'shipment_2',
    orderId: 'order_1002',
    carrier: 'canada_post',
    carrierLabel: 'Canada Post',
    service: 'DOM.EP',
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
    status: 'label_created',
    trackingNumbers: ['7023210039414604', '7023210039414611'],
    parcels: [
      { parcel: 1, trackingNumber: '7023210039414604', weightG: 800 },
      { parcel: 2, trackingNumber: '7023210039414611', weightG: 650 },
    ],
    labelReady: true,
  },
];
