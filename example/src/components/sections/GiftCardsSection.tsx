import { useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { JsonViewer } from '../JsonViewer';
import './Sections.css';

interface GiftCardsSectionProps {
  isInIframe: boolean;
}

/**
 * Minor units, like every other amount in this app (`1575` = $15.75). Empty means "not given";
 * anything that is not a whole number is NaN, so `12.50` is refused instead of read as 12.
 */
function minorUnitsOf(text: string): number | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  return /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
}

export function GiftCardsSection({ isInIframe }: GiftCardsSectionProps) {
  const [lookupNumber, setLookupNumber] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResponse, setLookupResponse] = useState('');

  const [loadNumber, setLoadNumber] = useState('');
  const [loadAmount, setLoadAmount] = useState('');
  const [loadLoading, setLoadLoading] = useState(false);
  const [loadResponse, setLoadResponse] = useState('');

  const [egiftAmount, setEgiftAmount] = useState('');
  const [egiftEmail, setEgiftEmail] = useState('');
  const [egiftRecipientName, setEgiftRecipientName] = useState('');
  const [egiftSenderName, setEgiftSenderName] = useState('');
  const [egiftMessage, setEgiftMessage] = useState('');
  const [egiftLoading, setEgiftLoading] = useState(false);
  const [egiftResponse, setEgiftResponse] = useState('');

  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsResponse, setSettingsResponse] = useState('');

  const [redeemNumber, setRedeemNumber] = useState('');
  const [redeemAmount, setRedeemAmount] = useState('');
  const [redeemLabel, setRedeemLabel] = useState('');
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemResponse, setRedeemResponse] = useState('');

  // Both commands resolve `{ success: false, code, reason }` on a refusal; a throw is a host fault.
  const failed = (response: string) => response.startsWith('Error') || response.includes('"success": false');

  const handleLookup = async () => {
    if (!isInIframe) {
      setLookupResponse('Error: Not running in iframe');
      return;
    }
    setLookupLoading(true);
    setLookupResponse('');
    try {
      const result = await command.getGiftCard({ cardNumber: lookupNumber });
      setLookupResponse(JSON.stringify(result, null, 2));
      if (result.success) setRedeemNumber(result.card.cardNumber);
    } catch (error) {
      setLookupResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLookupLoading(false);
    }
  };

  const handleLoad = async () => {
    if (!isInIframe) {
      setLoadResponse('Error: Not running in iframe');
      return;
    }
    const amount = minorUnitsOf(loadAmount);
    if (amount === undefined || Number.isNaN(amount)) {
      setLoadResponse('Error: Amount is whole minor units (5000 = $50.00)');
      return;
    }
    setLoadLoading(true);
    setLoadResponse('');
    try {
      const result = await command.addGiftCardLoad({ cardNumber: loadNumber, amount });
      setLoadResponse(JSON.stringify(result, null, 2));
    } catch (error) {
      setLoadResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoadLoading(false);
    }
  };

  const handleEgift = async () => {
    if (!isInIframe) {
      setEgiftResponse('Error: Not running in iframe');
      return;
    }
    const amount = minorUnitsOf(egiftAmount);
    if (amount === undefined || Number.isNaN(amount)) {
      setEgiftResponse('Error: Amount is whole minor units (5000 = $50.00)');
      return;
    }
    setEgiftLoading(true);
    setEgiftResponse('');
    try {
      const result = await command.addEgiftCard({
        amount,
        recipientEmail: egiftEmail,
        ...(egiftRecipientName.trim() ? { recipientName: egiftRecipientName } : {}),
        ...(egiftSenderName.trim() ? { senderName: egiftSenderName } : {}),
        ...(egiftMessage.trim() ? { message: egiftMessage } : {}),
      });
      setEgiftResponse(JSON.stringify(result, null, 2));
    } catch (error) {
      setEgiftResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setEgiftLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!isInIframe) {
      setRedeemResponse('Error: Not running in iframe');
      return;
    }
    const amount = minorUnitsOf(redeemAmount);
    if (Number.isNaN(amount)) {
      setRedeemResponse('Error: Amount is whole minor units (1575 = $15.75), or empty for the amount due');
      return;
    }
    setRedeemLoading(true);
    setRedeemResponse('');
    try {
      const result = await command.redeemGiftCard({
        cardNumber: redeemNumber,
        ...(amount === undefined ? {} : { amount }),
        ...(redeemLabel.trim() ? { label: redeemLabel.trim() } : {}),
      });
      setRedeemResponse(JSON.stringify(result, null, 2));
    } catch (error) {
      setRedeemResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setRedeemLoading(false);
    }
  };

  return (
    <div className="section-content">
      <CommandSection title="Get Gift Card">
        <p className="section-description">
          Asks the server for the card and its balance in minor units. With no connection it answers from this till's
          own copy and says <code>offline: true</code>. An unknown number answers <code>not-found</code>, never a zero
          balance.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Card number:</label>
            <input
              type="text"
              value={lookupNumber}
              onChange={(e) => setLookupNumber(e.target.value)}
              placeholder="As typed or scanned"
            />
          </div>
        </div>
        <button onClick={handleLookup} disabled={lookupLoading} className="btn btn--primary">
          {lookupLoading ? 'Loading...' : 'Get Gift Card'}
        </button>
        {lookupResponse && <JsonViewer data={lookupResponse} title={failed(lookupResponse) ? 'Refused' : 'Success'} />}
      </CommandSection>

      <CommandSection title="Get Gift Card Settings">
        <p className="section-description">
          What the company sells gift cards for: the preset amounts, whether another amount may be typed, and the most a
          card can be loaded with. Read from this till's copy of the company, so it works offline.
        </p>
        <button
          onClick={async () => {
            if (!isInIframe) {
              setSettingsResponse('Error: Not running in iframe');
              return;
            }
            setSettingsLoading(true);
            setSettingsResponse('');
            try {
              setSettingsResponse(JSON.stringify(await command.getGiftCardSettings(), null, 2));
            } catch (error) {
              setSettingsResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            } finally {
              setSettingsLoading(false);
            }
          }}
          disabled={settingsLoading}
          className="btn btn--primary"
        >
          {settingsLoading ? 'Loading...' : 'Get Gift Card Settings'}
        </button>
        {settingsResponse && (
          <JsonViewer data={settingsResponse} title={settingsResponse.startsWith('Error') ? 'Error' : 'Success'} />
        )}
      </CommandSection>

      <CommandSection title="Add Gift Card Load (sell or reload)">
        <p className="section-description">
          Adds a line to the cart that loads a card. Nothing is credited yet: the server credits the card when the paid
          order reaches it. Works offline; a card sold offline can be spent on this till straight away.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Card number:</label>
            <input
              type="text"
              value={loadNumber}
              onChange={(e) => setLoadNumber(e.target.value)}
              placeholder="As typed or scanned"
            />
          </div>
          <div className="form-field">
            <label>Amount (minor units):</label>
            <input
              type="text"
              inputMode="numeric"
              value={loadAmount}
              onChange={(e) => setLoadAmount(e.target.value)}
              placeholder="e.g. 5000 = $50.00"
            />
          </div>
        </div>
        <button onClick={handleLoad} disabled={loadLoading} className="btn btn--primary">
          {loadLoading ? 'Adding...' : 'Add Gift Card Load'}
        </button>
        {loadResponse && <JsonViewer data={loadResponse} title={failed(loadResponse) ? 'Refused' : 'Success'} />}
      </CommandSection>

      <CommandSection title="Add E-gift Card">
        <p className="section-description">
          Adds a line to the cart for a gift card that is emailed to someone. No card number is entered: once the paid
          order reaches the server, the server numbers the card, puts the amount on it and emails it. Works offline; the
          card is made and emailed when the order has synced.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Amount (minor units):</label>
            <input
              type="text"
              inputMode="numeric"
              value={egiftAmount}
              onChange={(e) => setEgiftAmount(e.target.value)}
              placeholder="e.g. 5000 = $50.00"
            />
          </div>
          <div className="form-field">
            <label>Recipient email:</label>
            <input
              type="text"
              inputMode="email"
              value={egiftEmail}
              onChange={(e) => setEgiftEmail(e.target.value)}
              placeholder="Where the card is sent"
            />
          </div>
          <div className="form-field">
            <label>Recipient name (optional):</label>
            <input type="text" value={egiftRecipientName} onChange={(e) => setEgiftRecipientName(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Sender name (optional):</label>
            <input type="text" value={egiftSenderName} onChange={(e) => setEgiftSenderName(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Message (optional):</label>
            <input type="text" value={egiftMessage} onChange={(e) => setEgiftMessage(e.target.value)} />
          </div>
        </div>
        <button onClick={handleEgift} disabled={egiftLoading} className="btn btn--primary">
          {egiftLoading ? 'Adding...' : 'Add E-gift Card'}
        </button>
        {egiftResponse && <JsonViewer data={egiftResponse} title={failed(egiftResponse) ? 'Refused' : 'Success'} />}
      </CommandSection>

      <CommandSection title="Redeem Gift Card">
        <p className="section-description">
          Pays for the cart with a card. Connected, the server debits the card first. With no connection the till checks
          its own copy, takes the payment and answers <code>offline: true</code>; the server applies it when the order
          syncs. Leave the amount empty to pay what is due. A card that holds less is refused with{' '}
          <code>insufficient-balance</code> and its balance. Needs something on the cart.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Card number:</label>
            <input
              type="text"
              value={redeemNumber}
              onChange={(e) => setRedeemNumber(e.target.value)}
              placeholder="As typed or scanned"
            />
          </div>
          <div className="form-field">
            <label>Amount (optional, minor units):</label>
            <input
              type="text"
              inputMode="numeric"
              value={redeemAmount}
              onChange={(e) => setRedeemAmount(e.target.value)}
              placeholder="e.g. 1575 = $15.75 — empty = the amount due"
            />
          </div>
          <div className="form-field">
            <label>Label (optional):</label>
            <input
              type="text"
              value={redeemLabel}
              onChange={(e) => setRedeemLabel(e.target.value)}
              placeholder="Gift card"
            />
          </div>
        </div>
        <button onClick={handleRedeem} disabled={redeemLoading} className="btn btn--primary">
          {redeemLoading ? 'Redeeming...' : 'Redeem Gift Card'}
        </button>
        {redeemResponse && <JsonViewer data={redeemResponse} title={failed(redeemResponse) ? 'Refused' : 'Success'} />}
      </CommandSection>
    </div>
  );
}
