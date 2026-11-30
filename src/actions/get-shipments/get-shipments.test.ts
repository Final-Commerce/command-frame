import { describe, expect, it, vi } from 'vitest';
import { getShipments } from './action';
import { mockGetShipments } from './mock';
import { getShipmentLabels } from '../get-shipment-labels/action';
import { mockGetShipmentLabels } from '../get-shipment-labels/mock';
import { WEBSITE_ACTIONS } from '../../projects/render/website-actions';

vi.mock('../../client', () => ({
  commandFrameClient: {
    call: vi.fn(),
  },
}));

import { commandFrameClient } from '../../client';

const mockCall = vi.mocked(commandFrameClient).call;

describe('shipment actions on the wire', () => {
  it('call the host by their own names', async () => {
    mockCall.mockResolvedValue({ success: true, shipments: [] });
    await getShipments({ status: 'label_created', cursor: 'c1' });
    expect(mockCall).toHaveBeenCalledWith('getShipments', { status: 'label_created', cursor: 'c1' });

    mockCall.mockResolvedValue({ success: true, labels: [] });
    await getShipmentLabels({ shipmentId: 'shipment_1' });
    expect(mockCall).toHaveBeenCalledWith('getShipmentLabels', { shipmentId: 'shipment_1' });
  });

  it('are not offered on a published website', () => {
    const names: readonly string[] = WEBSITE_ACTIONS;
    expect(names).not.toContain('getShipments');
    expect(names).not.toContain('getShipmentLabels');
  });
});

describe('the shipment mocks behave like the host', () => {
  it('filters by status and order', async () => {
    const byStatus = await mockGetShipments({ status: 'awaiting_label' });
    expect(byStatus.shipments.map((s) => s.shipmentId)).toEqual(['shipment_2']);

    const byOrder = await mockGetShipments({ orderId: 'order_1001' });
    expect(byOrder.shipments.map((s) => s.shipmentId)).toEqual(['shipment_1']);
  });

  it('gives one label per parcel once the label is bought', async () => {
    const { success, labels } = await mockGetShipmentLabels({ shipmentId: 'shipment_1' });
    expect(success).toBe(true);
    expect(labels.map((l) => [l.parcel, l.trackingNumber])).toEqual([
      [1, '7023210039414604'],
      [2, '7023210039414611'],
    ]);
  });

  it('refuses without throwing', async () => {
    expect(await mockGetShipmentLabels({ shipmentId: 'shipment_2' })).toEqual({
      success: false,
      labels: [],
      reason: 'no_label',
    });
    expect(await mockGetShipmentLabels({ shipmentId: 'nope' })).toMatchObject({ success: false, reason: 'not_found' });
  });
});
