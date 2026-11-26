import { useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import { messageOf, type Money } from './money';
import { useToast } from './toast';

/**
 * "Refund to gift card": the Gift Cards extension's refund overlay, word for word. It opens when
 * a refund includes money that was paid by gift card, and asks which card receives it. That can
 * be a different card than the one used to pay, and a number that is not a card yet becomes one.
 *
 * What changed underneath: this screen credits nothing. It hands the card number to the refund,
 * and the till credits the card once the refund is recorded.
 */
export function RefundOverlay({
  money,
  amount,
  orderNumber,
  onConfirm,
  onCancel,
}: {
  money: Money;
  /** The gift-card part of the refund, in minor units. */
  amount: number;
  orderNumber: string;
  /** Runs the refund with this card as the destination. Throws when the refund fails. */
  onConfirm: (cardNumber: string) => Promise<void>;
  onCancel: () => void;
}) {
  const toast = useToast();
  const [cardInput, setCardInput] = useState('');
  /** After "Look up card": the balance of an existing card, or null for a new one. */
  const [looked, setLooked] = useState<{ balance: number | null } | null>(null);
  const [applying, setApplying] = useState(false);
  const creditLabel = money.format(amount);

  const lookupCard = async (): Promise<{ balance: number | null } | undefined> => {
    const cardNumber = cardInput.trim();
    if (!cardNumber) {
      toast.error('Enter a card number.');
      return undefined;
    }
    try {
      const answer = await command.getGiftCard({ cardNumber });
      if (!answer.success && answer.code !== 'not-found') {
        toast.error(answer.reason || 'Lookup failed');
        return undefined;
      }
      const found = { balance: answer.success ? answer.card.balance : null };
      setLooked(found);
      return found;
    } catch (error) {
      toast.error(messageOf(error) || 'Lookup failed');
      return undefined;
    }
  };

  const confirm = async () => {
    const cardNumber = cardInput.trim();
    if (!cardNumber) return toast.error('Enter a card number.');
    setApplying(true);
    try {
      // Was it a card before the refund? Only to word the message; the refund does not depend on it.
      const before = await command.getGiftCard({ cardNumber }).catch(() => null);
      const existed = !!before && before.success;
      await onConfirm(cardNumber);
      const after = await command.getGiftCard({ cardNumber }).catch(() => null);
      const balance = after && after.success ? money.format(after.card.balance) : null;
      toast.success(
        existed
          ? `Credited ${creditLabel}.${balance ? ` New balance: ${balance}.` : ''}`
          : `New card created and credited ${creditLabel}.${balance ? ` Balance: ${balance}.` : ''}`,
      );
    } catch (error) {
      toast.error(messageOf(error) || 'Could not credit gift card');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="gcf-overlay">
      <div className="gcf-page gcf-overlay-body">
        <header>
          <h1>Refund to gift card</h1>
          <p className="gcf-muted">
            Credit <strong>{creditLabel}</strong> to the card below. This can be a different card than the one used to
            pay.
          </p>
        </header>
        <div className="gcf-card">
          <div className="gcf-card-header">
            <h2>Card number</h2>
            <p className="gcf-muted">
              Scan or type the card to receive the refund{orderNumber ? ` (order ${orderNumber})` : ''}.
            </p>
          </div>
          <div className="gcf-card-content">
            <label className="gcf-label" htmlFor="gcf-refund-card">
              Number
            </label>
            <input
              id="gcf-refund-card"
              className="gcf-input gcf-input--lg"
              autoFocus
              value={cardInput}
              onChange={(event) => {
                setCardInput(event.target.value);
                setLooked(null);
              }}
              onKeyDown={(event) => event.key === 'Enter' && void lookupCard()}
            />
            {looked && (
              <p className="gcf-muted">
                {looked.balance !== null ? (
                  <>
                    Existing card — current balance <strong>{money.format(looked.balance)}</strong>. After refund:{' '}
                    <strong>{money.format(looked.balance + amount)}</strong>.
                  </>
                ) : (
                  <>New card — will be created with balance {creditLabel}.</>
                )}
              </p>
            )}
            <div className="gcf-row">
              <button type="button" className="gcf-btn gcf-btn--outline" onClick={() => void lookupCard()}>
                Look up card
              </button>
              <button
                type="button"
                className="gcf-btn"
                disabled={applying || !cardInput.trim()}
                onClick={() => void confirm()}
              >
                {applying ? 'Crediting…' : `Credit ${creditLabel} and continue`}
              </button>
              <button type="button" className="gcf-btn gcf-btn--ghost" disabled={applying} onClick={onCancel}>
                Cancel refund
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
