import { useEffect, useState } from 'react';
import { renderClient as command, type GetGiftCardSettingsResponse } from '@final-commerce/command-frame';
import { messageOf, type Money } from './money';
import { useToast } from './toast';

/** The limits `addEgiftCard` holds text to (it cuts longer text); shown so the cashier sees them. */
const LIMITS = { recipientEmail: 254, recipientName: 100, senderName: 100, message: 500 };
/** Characters as a person counts them: an emoji is one. */
const charCount = (value: string) => Array.from(value).length;

interface Errors {
  amount?: string;
  recipientEmail?: string;
}

/**
 * "Send an e-gift card": the Gift Cards extension's e-gift screen, step for step and word for
 * word, on the core commands. Amount, recipient, an optional "from", Add to cart. No card number
 * is entered or shown: the server numbers the card and emails it once the order is paid.
 *
 * What changed underneath: the presets come from `getGiftCardSettings` and the line is added with
 * `addEgiftCard`, which writes the line the server reads; the extension used `addNonRevenueItem`
 * and built the metadata itself.
 */
export function EgiftPage({ money, onCartChanged }: { money: Money; onCartChanged: () => void }) {
  const toast = useToast();
  const [settings, setSettings] = useState<GetGiftCardSettingsResponse | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    command
      .getGiftCardSettings()
      .then(setSettings)
      .catch((error) => toast.error(messageOf(error) || 'Failed to load config'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => {
    setSelected(null);
    setCustom('');
    setRecipientEmail('');
    setRecipientName('');
    setSenderName('');
    setMessage('');
    setErrors({});
  };

  const addToCart = async () => {
    if (!settings) return;
    const typed = settings.allowCustomAmount && custom.trim() ? money.toMinor(custom) : undefined;
    const amount = settings.allowCustomAmount && custom.trim() ? typed : (selected ?? undefined);
    const found: Errors = {};
    if (amount === undefined || amount <= 0) {
      found.amount = custom.trim() ? 'Enter an amount like 25 or 25.50.' : 'Choose an amount.';
    } else if (amount > settings.maxAmount) {
      found.amount = `The most one card can hold is ${money.format(settings.maxAmount)}.`;
    }
    if (!recipientEmail.trim()) found.recipientEmail = "Enter the recipient's email.";
    setErrors(found);
    if (Object.keys(found).length || amount === undefined) return;

    // Single-flight: the button is disabled while this runs, so one tap adds one line.
    setAdding(true);
    try {
      const line = await command.addEgiftCard({ amount, recipientEmail, recipientName, senderName, message });
      if (!line.success) {
        if (line.code === 'invalid-recipient-email') {
          setErrors({ recipientEmail: 'That email address does not look right.' });
        } else if (line.code === 'invalid-amount') setErrors({ amount: line.reason });
        else toast.error(line.reason || 'Could not add to cart');
        return;
      }
      toast.success(`E-gift card added. It is emailed to ${line.recipientEmail} once the order is paid.`);
      reset();
      onCartChanged();
    } catch (error) {
      toast.error(messageOf(error) || 'Could not add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (!settings) return <p className="gcf-muted">Loading…</p>;

  return (
    <div className="gcf-page">
      <header>
        <h1>Send an e-gift card</h1>
        <p className="gcf-muted">The card is emailed to the recipient once the order is paid.</p>
      </header>

      <div className="gcf-card">
        <div className="gcf-card-header">
          <h2>Amount</h2>
          <p className="gcf-muted">What goes on the card.</p>
        </div>
        <div className="gcf-card-content">
          {settings.presetAmounts.length > 0 && (
            <div className="gcf-row">
              {settings.presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={selected === preset && !custom.trim()}
                  className={selected === preset && !custom.trim() ? 'gcf-btn' : 'gcf-btn gcf-btn--outline'}
                  onClick={() => {
                    setSelected(preset);
                    setCustom('');
                    setErrors((previous) => ({ ...previous, amount: undefined }));
                  }}
                >
                  {money.format(preset)}
                </button>
              ))}
            </div>
          )}
          {settings.allowCustomAmount && (
            <>
              <label className="gcf-label" htmlFor="gcf-egift-custom">
                Custom amount
              </label>
              <input
                id="gcf-egift-custom"
                className="gcf-input"
                inputMode="decimal"
                placeholder="0.00"
                value={custom}
                aria-invalid={Boolean(errors.amount)}
                onChange={(event) => {
                  setCustom(event.target.value);
                  setSelected(null);
                  setErrors((previous) => ({ ...previous, amount: undefined }));
                }}
              />
            </>
          )}
          {errors.amount && (
            <p role="alert" className="gcf-field-error">
              {errors.amount}
            </p>
          )}
        </div>
      </div>

      <div className="gcf-card">
        <div className="gcf-card-header">
          <h2>Recipient</h2>
          <p className="gcf-muted">Who the card is emailed to. Check the address with the customer.</p>
        </div>
        <div className="gcf-card-content">
          <label className="gcf-label" htmlFor="gcf-egift-email">
            Email
          </label>
          <input
            id="gcf-egift-email"
            className="gcf-input"
            type="email"
            inputMode="email"
            autoComplete="off"
            maxLength={LIMITS.recipientEmail}
            value={recipientEmail}
            aria-invalid={Boolean(errors.recipientEmail)}
            onChange={(event) => {
              setRecipientEmail(event.target.value);
              setErrors((previous) => ({ ...previous, recipientEmail: undefined }));
            }}
          />
          {errors.recipientEmail && (
            <p role="alert" className="gcf-field-error">
              {errors.recipientEmail}
            </p>
          )}
          <label className="gcf-label" htmlFor="gcf-egift-recipient-name">
            Name (optional)
          </label>
          <input
            id="gcf-egift-recipient-name"
            className="gcf-input"
            maxLength={LIMITS.recipientName}
            value={recipientName}
            onChange={(event) => setRecipientName(event.target.value)}
          />
        </div>
      </div>

      <div className="gcf-card">
        <div className="gcf-card-header">
          <h2>From (optional)</h2>
          <p className="gcf-muted">Shown in the email.</p>
        </div>
        <div className="gcf-card-content">
          <label className="gcf-label" htmlFor="gcf-egift-sender">
            Sender name
          </label>
          <input
            id="gcf-egift-sender"
            className="gcf-input"
            maxLength={LIMITS.senderName}
            value={senderName}
            onChange={(event) => setSenderName(event.target.value)}
          />
          <label className="gcf-label" htmlFor="gcf-egift-message">
            Message{' '}
            <span className="gcf-muted" aria-live="polite">
              {charCount(message)}/{LIMITS.message}
            </span>
          </label>
          <textarea
            id="gcf-egift-message"
            className="gcf-input gcf-textarea"
            maxLength={LIMITS.message}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
      </div>

      <div className="gcf-row">
        <button type="button" className="gcf-btn" onClick={() => void addToCart()} disabled={adding}>
          {adding ? 'Adding…' : 'Add to cart'}
        </button>
        <button type="button" className="gcf-btn gcf-btn--secondary" onClick={reset} disabled={adding}>
          Clear
        </button>
      </div>
    </div>
  );
}
