import { useState } from 'react';
import { renderClient as command, type GetShipmentsParams } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { CommandResult } from '../CommandResult';
import { useCommandRunner } from '../useCommandRunner';
import './Sections.css';

interface ShipmentsSectionProps {
  isInIframe: boolean;
}

type Flag = '' | 'true' | 'false';

/** '' = left out, so the command answers as it does with no input. */
const flag = (value: Flag): boolean | undefined => (value === '' ? undefined : value === 'true');

function FlagSelect({ label, value, onChange }: { label: string; value: Flag; onChange: (value: Flag) => void }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value as Flag)}>
        <option value="">left out</option>
        <option value="true">true</option>
        <option value="false">false</option>
      </select>
    </div>
  );
}

/** Carrier shipments on a till: the list, and a label's price check, creation, void and print files. */
export function ShipmentsSection({ isInIframe }: ShipmentsSectionProps) {
  // Get Shipments
  const [status, setStatus] = useState<string>('awaiting_label');
  const [orderId, setOrderId] = useState<string>('');
  const [manual, setManual] = useState<Flag>('false');
  const [attention, setAttention] = useState<Flag>('');
  const [withOrder, setWithOrder] = useState<boolean>(true);
  const [cursor, setCursor] = useState<string>('');
  const list = useCommandRunner(isInIframe);

  // One shipment for the four label commands
  const [shipmentId, setShipmentId] = useState<string>('');
  const price = useCommandRunner(isInIframe);
  const create = useCommandRunner(isInIframe);
  const voidLabel = useCommandRunner(isInIframe);
  const [asImage, setAsImage] = useState<boolean>(false);
  const labels = useCommandRunner(isInIframe);

  const id = shipmentId.trim();

  return (
    <div className="section-content">
      <CommandSection title="Get Shipments">
        <p className="section-description">
          The store's carrier shipments, newest first, 50 a page. Each says its carrier, service, status, tracking
          numbers and, when it needs someone, why (<code>attention</code>). Till only: a published website refuses it.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Status:</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">left out</option>
              <option value="awaiting_label">awaiting_label</option>
              <option value="label_created">label_created</option>
              <option value="in_transit">in_transit</option>
              <option value="delivered">delivered</option>
            </select>
          </div>
          <div className="form-field">
            <label>Order ID:</label>
            <input type="text" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="optional" />
          </div>
          <FlagSelect label="Manual (sent by the store):" value={manual} onChange={setManual} />
          <FlagSelect label="Attention (needs someone):" value={attention} onChange={setAttention} />
          <div className="form-field">
            <label>
              <input type="checkbox" checked={withOrder} onChange={(e) => setWithOrder(e.target.checked)} /> With order
              (number, customer, lines)
            </label>
          </div>
          <div className="form-field">
            <label>Cursor:</label>
            <input
              type="text"
              value={cursor}
              onChange={(e) => setCursor(e.target.value)}
              placeholder="nextCursor of the previous page"
            />
          </div>
        </div>
        <button
          onClick={() =>
            list.run(() =>
              command.getShipments({
                status: (status || undefined) as GetShipmentsParams['status'],
                orderId: orderId.trim() || undefined,
                manual: flag(manual),
                attention: flag(attention),
                withOrder: withOrder || undefined,
                cursor: cursor.trim() || undefined,
              }),
            )
          }
          disabled={list.loading}
          className="btn btn--primary"
        >
          {list.loading ? 'Reading...' : 'Get Shipments'}
        </button>
        <CommandResult response={list.response} />
      </CommandSection>

      <CommandSection title="Shipment for the label commands">
        <p className="section-description">
          Copy a <code>shipmentId</code> from the list above. The four commands below use it.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Shipment ID:</label>
            <input
              type="text"
              value={shipmentId}
              onChange={(e) => setShipmentId(e.target.value)}
              placeholder="shipment-id"
            />
          </div>
        </div>
      </CommandSection>

      <CommandSection title="Get Shipment Label Price">
        <p className="section-description">
          What the label would be made with: carrier, service, what the shopper paid for shipping, and how each parcel
          is packed (<code>packages</code>: box, size, weight). Read only, nothing is made. Never what the label costs
          on the carrier account.
        </p>
        <button
          onClick={() => price.run(() => command.getShipmentLabelPrice({ shipmentId: id }))}
          disabled={price.loading || !id}
          className="btn btn--primary"
        >
          {price.loading ? 'Checking...' : 'Get Label Price'}
        </button>
        <CommandResult response={price.response} />
      </CommandSection>

      <CommandSection title="Create Shipment Label">
        <p className="section-description">
          Makes a real carrier label on a real till. Needs the Orders right. A shipment flagged{' '}
          <code>label_unknown</code> is refused with Hub's sentence. When the price check said{' '}
          <code>serviceChanged</code>, the command needs <code>confirmReplacement</code>; this button sends none, so the
          answer is then <code>refused</code>.
        </p>
        <button
          onClick={() => create.run(() => command.createShipmentLabel({ shipmentId: id }))}
          disabled={create.loading || !id}
          className="btn btn--primary"
        >
          {create.loading ? 'Creating...' : 'Create Label'}
        </button>
        <CommandResult response={create.response} />
      </CommandSection>

      <CommandSection title="Void Shipment Label">
        <p className="section-description">
          Cancels the label with the carrier. Needs the Orders right. A parcel the carrier already has is refused.
        </p>
        <button
          onClick={() => voidLabel.run(() => command.voidShipmentLabel({ shipmentId: id }))}
          disabled={voidLabel.loading || !id}
          className="btn btn--primary"
        >
          {voidLabel.loading ? 'Voiding...' : 'Void Label'}
        </button>
        <CommandResult response={voidLabel.response} />
      </CommandSection>

      <CommandSection title="Get Shipment Labels">
        <p className="section-description">
          One label per parcel: links that expire after about five minutes, or pictures (PNG, base64) with{' '}
          <code>as: 'image'</code>, which is what <code>print</code> takes.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>
              <input type="checkbox" checked={asImage} onChange={(e) => setAsImage(e.target.checked)} /> As pictures
            </label>
          </div>
        </div>
        <button
          onClick={() =>
            labels.run(() => command.getShipmentLabels({ shipmentId: id, ...(asImage ? { as: 'image' } : {}) }))
          }
          disabled={labels.loading || !id}
          className="btn btn--primary"
        >
          {labels.loading ? 'Reading...' : 'Get Labels'}
        </button>
        <CommandResult response={labels.response} />
      </CommandSection>
    </div>
  );
}
