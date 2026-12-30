import { describe, expect, it, vi } from 'vitest';
import { getShipments } from './action';
import { mockGetShipments } from './mock';
import { getShipmentLabels } from '../get-shipment-labels/action';
import { mockGetShipmentLabels } from '../get-shipment-labels/mock';
import { getShipmentLabelPrice } from '../get-shipment-label-price/action';
import { mockGetShipmentLabelPrice } from '../get-shipment-label-price/mock';
import { createShipmentLabel } from '../create-shipment-label/action';
import { mockCreateShipmentLabel } from '../create-shipment-label/mock';
import { voidShipmentLabel } from '../void-shipment-label/action';
import { mockVoidShipmentLabel } from '../void-shipment-label/mock';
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

  it('call the host by their own names for a label made or voided at the till', async () => {
    mockCall.mockResolvedValue({ success: true });
    await getShipmentLabelPrice({ shipmentId: 'shipment_2' });
    expect(mockCall).toHaveBeenCalledWith('getShipmentLabelPrice', { shipmentId: 'shipment_2' });

    const confirmReplacement = { carrier: 'fedex', service: 'FEDEX_GROUND' };
    await createShipmentLabel({ shipmentId: 'shipment_2', confirmReplacement });
    expect(mockCall).toHaveBeenCalledWith('createShipmentLabel', { shipmentId: 'shipment_2', confirmReplacement });

    await voidShipmentLabel({ shipmentId: 'shipment_1' });
    expect(mockCall).toHaveBeenCalledWith('voidShipmentLabel', { shipmentId: 'shipment_1' });
  });

  it('are not offered on a published website', () => {
    const names: readonly string[] = WEBSITE_ACTIONS;
    for (const name of [
      'getShipments',
      'getShipmentLabels',
      'getShipmentLabelPrice',
      'createShipmentLabel',
      'voidShipmentLabel',
    ]) {
      expect(names).not.toContain(name);
    }
  });
});

describe('the shipment mocks behave like the host', () => {
  it('filters by status and order', async () => {
    const byStatus = await mockGetShipments({ status: 'awaiting_label' });
    expect(byStatus.shipments.map((s) => s.shipmentId)).toEqual(['shipment_3', 'shipment_2']);

    const byOrder = await mockGetShipments({ orderId: 'order_1001' });
    expect(byOrder.shipments.map((s) => s.shipmentId)).toEqual(['shipment_1']);
  });

  it('leaves out or keeps only the parcels the store sends itself', async () => {
    expect((await mockGetShipments({ manual: false })).shipments).toHaveLength(3);
    expect((await mockGetShipments({ manual: true })).shipments).toEqual([]);
  });

  it('leaves out or keeps only the shipments that need someone, and says why', async () => {
    const waiting = await mockGetShipments({ status: 'awaiting_label', attention: false });
    expect(waiting.shipments.map((s) => [s.shipmentId, s.attention])).toEqual([['shipment_2', null]]);

    const flagged = await mockGetShipments({ attention: true });
    expect(flagged.shipments.map((s) => [s.shipmentId, s.attention?.reason])).toEqual([
      ['shipment_3', 'label_unknown'],
    ]);
  });

  it('adds the order only when asked', async () => {
    const plain = await mockGetShipments({ status: 'awaiting_label', attention: false });
    expect(plain.shipments[0]).not.toHaveProperty('order');

    const withOrder = await mockGetShipments({ status: 'awaiting_label', attention: false, withOrder: true });
    expect(withOrder.shipments[0].order).toMatchObject({ receiptId: 'ON-001-001002', customerName: 'Avery Stone' });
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

  it('gives the labels as pictures when asked, and no links', async () => {
    const answer = await mockGetShipmentLabels({ shipmentId: 'shipment_1', as: 'image' });
    expect(answer.labels).toEqual([]);
    expect(answer.pictures?.map((p) => [p.parcel, p.format, p.dpi])).toEqual([
      [1, 'png', 203],
      [2, 'png', 203],
    ]);
    // A real PNG: the signature, base64.
    expect(answer.pictures?.[0].image.startsWith('iVBORw0KGgo')).toBe(true);
  });

  it('prices, makes and voids a label as the host would', async () => {
    expect(await mockGetShipmentLabelPrice({ shipmentId: 'shipment_2' })).toMatchObject({
      success: true,
      price: {
        carrier: 'canada_post',
        parcels: 1,
        packages: [{ box: 'Small box', size: { lengthMm: 300, widthMm: 200, heightMm: 100 }, weightG: 1200 }],
        serviceChanged: false,
        sold: null,
      },
    });
    expect(await mockCreateShipmentLabel({ shipmentId: 'shipment_2' })).toMatchObject({
      success: true,
      shipment: { status: 'label_created', labelReady: true, trackingNumbers: ['MOCK1'] },
    });
    expect(await mockVoidShipmentLabel({ shipmentId: 'shipment_1' })).toMatchObject({
      success: true,
      shipment: { status: 'awaiting_label', labelReady: false, trackingNumbers: [] },
    });
  });

  it('refuses the price and the label of a shipment that needs someone, with the sentence to show', async () => {
    const refused = {
      success: false,
      reason: 'refused',
      message: expect.stringContaining('may already have been made'),
    };
    expect(await mockGetShipmentLabelPrice({ shipmentId: 'shipment_3' })).toEqual(refused);
    expect(await mockCreateShipmentLabel({ shipmentId: 'shipment_3' })).toEqual(refused);
  });

  it('refuses a second label, a void with no label, and an unknown shipment, without throwing', async () => {
    expect(await mockCreateShipmentLabel({ shipmentId: 'shipment_1' })).toMatchObject({ reason: 'refused' });
    expect(await mockVoidShipmentLabel({ shipmentId: 'shipment_2' })).toMatchObject({ reason: 'refused' });
    expect(await mockGetShipmentLabelPrice({ shipmentId: 'nope' })).toEqual({ success: false, reason: 'not_found' });
  });
});
