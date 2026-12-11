import { useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import { messageOf, type Money } from './money';
import { useToast } from './toast';

type Step = 'enter' | 'redeem';

/**
 * "Redeem gift card": the Gift Cards extension's pay screen, step for step and word for word,
 * on the core commands. Lookup, then the card's balance beside the amount to be paid, and one
 * button that pays that amount. As in the extension, the card pays the whole amount to be paid
 * or nothing: to pay part of an order with it, set a partial payment on the order first.
 *
 * What changed underneath: `getGiftCard` looks the card up and `redeemGiftCard` debits it and
 * adds the payment in one call. This screen writes no table and restores no balance itself.
 */
export function RedeemPage({
  money,
  due,
  onPaid,
}: {
  money: Money;
  /** The amount to be paid now on the cart, in minor units. */
  due: number;
  onPaid: () => void;
}) {
  const toast = useToast();
  const [step, setStep] = useState<Step>('enter');
  const [cardInput, setCardInput] = useState('');
  const [card, setCard] = useState<{ cardNumber: string; balance: number; offline: boolean } | null>(null);
  const [applying, setApplying] = useState(false);

  const balance = card?.balance ?? 0;
  const canRedeem = due > 0 && balance >= due && !applying;

  const lookup = async () => {
    const cardNumber = cardInput.trim();
    if (!cardNumber) return toast.error('Enter a card number.');
    try {
      const answer = await command.getGiftCard({ cardNumber });
      if (!answer.success) {
        setCard(null);
        return toast.error(answer.code === 'not-found' ? 'Gift card not found.' : answer.reason || 'Lookup failed');
      }
      if (answer.card.status === 'unsold') {
        setCard(null);
        return toast.error('This card has not been sold yet. Sell it under Charge gift card first.');
      }
      setCard({ cardNumber: answer.card.cardNumber, balance: answer.card.balance, offline: answer.offline });
      onPaid(); // re-read the cart, so the amount to be paid is fresh
      setStep('redeem');
    } catch (error) {
      toast.error(messageOf(error) || 'Lookup failed');
    }
  };

  const apply = async () => {
    if (!card || !canRedeem) return;
    setApplying(true);
    try {
      // No amount: the host takes the amount to be paid on the cart, as the extension did.
      const paid = await command.redeemGiftCard({ cardNumber: card.cardNumber, label: `Gift Card ${card.cardNumber}` });
      if (paid.success) {
        toast.success(`Applied ${money.format(paid.amount)}. Remaining: ${money.format(paid.card.balance)}.`);
        setCard(null);
        setStep('enter');
        setCardInput('');
      } else if (paid.code === 'insufficient-balance' && typeof paid.balance === 'number') {
        setCard({ ...card, balance: paid.balance });
        toast.error(
          `Card balance (${money.format(paid.balance)}) does not cover the amount to be paid (${money.format(due)}). To pay part of the order with this gift card, set partial payment on the order.`,
        );
      } else if (paid.code === 'invalid-amount' || paid.code === 'no-cart') {
        toast.error('There is no amount left to pay on this order.');
      } else if (paid.code === 'not-found') {
        toast.error('Gift card not found.');
      } else if (paid.code === 'card-not-sold') {
        toast.error('This card has not been sold yet. Sell it under Charge gift card first.');
      } else if (paid.code === 'payment-failed') {
        toast.error(
          paid.reversed
            ? 'Payment could not be applied. Gift card balance has been restored.'
            : `Payment could not be applied, and the card may have been charged. Check the balance of card ${card.cardNumber}.`,
        );
      } else {
        toast.error(paid.reason || 'Redeem failed');
      }
      onPaid();
    } catch (error) {
      toast.error(messageOf(error) || 'Redeem failed');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="gcf-page gcf-page--narrow">
      <header>
        <h1>Redeem gift card</h1>
        <p className="gcf-muted">Apply gift card payment toward the current order.</p>
      </header>

      {step === 'enter' && (
        <div className="gcf-card">
          <div className="gcf-card-header">
            <h2>Card number</h2>
            <p className="gcf-muted">Scan or type the card. You can close after viewing balance.</p>
          </div>
          <div className="gcf-card-content">
            <label className="gcf-label" htmlFor="gcf-redeem-card">
              Number
            </label>
            <input
              id="gcf-redeem-card"
              className="gcf-input"
              autoFocus
              value={cardInput}
              onChange={(event) => setCardInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && void lookup()}
            />
            <div className="gcf-row">
              <button type="button" className="gcf-btn" onClick={() => void lookup()}>
                Lookup
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'redeem' && card && (
        <div className="gcf-card gcf-card--flush">
          <div className="gcf-card-header">
            <h2>Apply gift card</h2>
            <p className="gcf-muted">
              Card <span className="gcf-strong">{card.cardNumber}</span>
              {card.offline && " (this till's copy: no connection)"}
            </p>
          </div>
          <div className="gcf-card-content">
            <div className="gcf-tiles">
              <div>
                <p className="gcf-tile-label">Card balance</p>
                <p className="gcf-tile-value">{money.format(balance)}</p>
              </div>
              <div>
                <p className="gcf-tile-label">Amount to be paid</p>
                <p className="gcf-tile-value">{money.format(due)}</p>
              </div>
            </div>
            {due === 0 ? (
              <p className="gcf-note">There is no amount to be paid on this order.</p>
            ) : balance <= 0 ? (
              <p className="gcf-note">This card has no remaining balance.</p>
            ) : (
              <>
                {balance < due && (
                  <p className="gcf-note">
                    Card balance does not cover the amount to be paid. If you want to pay part of the order with this
                    gift card, set partial payment on the order.
                  </p>
                )}
                <p className="gcf-note">
                  If you want to pay less than <span className="gcf-strong">{money.format(due)}</span> with this gift
                  card, set partial payment on the order.
                </p>
              </>
            )}
          </div>
          <div className="gcf-card-footer">
            <button type="button" className="gcf-btn gcf-btn--ghost" onClick={() => setStep('enter')}>
              Back
            </button>
            <button type="button" className="gcf-btn gcf-btn--lg" onClick={() => void apply()} disabled={!canRedeem}>
              {applying ? 'Applying…' : canRedeem ? `Pay ${money.format(due)}` : 'Pay amount due'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
