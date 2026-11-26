import { useEffect, useState } from 'react';
import { renderClient as command, type GetGiftCardSettingsResponse } from '@final-commerce/command-frame';
import { messageOf, type Money } from './money';
import { useToast } from './toast';

type Step = 'enter' | 'amount';

/**
 * "Charge gift card": the Gift Cards extension's sell screen, step for step and word for word,
 * on the core commands. Card number, Continue, then the amount: "New sale" for a number that is
 * not a card yet, "Reload" with the balance for one that is.
 *
 * What changed underneath: the presets come from `getGiftCardSettings`, the lookup is
 * `getGiftCard`, and the line is added with `addGiftCardLoad`. The server credits the card when
 * the paid order arrives; this screen writes no table.
 */
export function ChargePage({ money, onCartChanged }: { money: Money; onCartChanged: () => void }) {
  const toast = useToast();
  const [settings, setSettings] = useState<GetGiftCardSettingsResponse | null>(null);
  const [step, setStep] = useState<Step>('enter');
  const [cardInput, setCardInput] = useState('');
  /** The card's balance when it exists; null for a new sale. */
  const [existing, setExisting] = useState<{ balance: number; offline: boolean } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    command
      .getGiftCardSettings()
      .then(setSettings)
      .catch((error) => toast.error(messageOf(error) || 'Failed to load config'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lookupAndContinue = async () => {
    const cardNumber = cardInput.trim();
    if (!cardNumber) return toast.error('Enter a card number.');
    try {
      const answer = await command.getGiftCard({ cardNumber });
      if (answer.success) setExisting({ balance: answer.card.balance, offline: answer.offline });
      else if (answer.code === 'not-found' || answer.code === 'offline') setExisting(null);
      else return toast.error(answer.reason || 'Lookup failed');
      setStep('amount');
      setSelected(null);
      setCustom('');
    } catch (error) {
      toast.error(messageOf(error) || 'Lookup failed');
    }
  };

  const addToCart = async () => {
    let amount = selected;
    if (settings?.allowCustomAmount && custom.trim()) {
      const typed = money.toMinor(custom);
      if (typed === undefined) return toast.error('Invalid amount.');
      amount = typed;
    }
    if (amount === null || amount <= 0) return toast.error('Select a preset or enter a valid amount.');
    setAdding(true);
    try {
      const line = await command.addGiftCardLoad({ cardNumber: cardInput, amount });
      if (!line.success) {
        const held =
          'balance' in line && typeof line.balance === 'number' ? ` It holds ${money.format(line.balance)}.` : '';
        return toast.error(`${line.reason}${held}`);
      }
      toast.success('Gift card added to cart. Complete checkout to load the card.');
      setStep('enter');
      setCardInput('');
      setExisting(null);
      setSelected(null);
      setCustom('');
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
        <h1>Charge gift card</h1>
        <p className="gcf-muted">Sell a new card or reload after payment completes.</p>
      </header>

      {step === 'enter' && (
        <div className="gcf-card">
          <div className="gcf-card-header">
            <h2>Card number</h2>
            <p className="gcf-muted">Scan or type the code on the physical card.</p>
          </div>
          <div className="gcf-card-content">
            <label className="gcf-label" htmlFor="gcf-charge-card">
              Number
            </label>
            <input
              id="gcf-charge-card"
              className="gcf-input gcf-input--lg"
              autoFocus
              value={cardInput}
              onChange={(event) => setCardInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && void lookupAndContinue()}
            />
            <div className="gcf-row">
              <button type="button" className="gcf-btn" onClick={() => void lookupAndContinue()}>
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'amount' && (
        <div className="gcf-card">
          <div className="gcf-card-header">
            <h2>Amount</h2>
            <p className="gcf-muted">
              {existing ? (
                <>
                  Reload — current balance <strong>{money.format(existing.balance)}</strong>
                  {existing.offline && " (this till's copy: no connection)"}
                </>
              ) : (
                'New sale — choose load amount.'
              )}
            </p>
          </div>
          <div className="gcf-card-content">
            <div className="gcf-row">
              {settings.presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={selected === preset ? 'gcf-btn' : 'gcf-btn gcf-btn--outline'}
                  onClick={() => {
                    setSelected(preset);
                    setCustom('');
                  }}
                >
                  {money.format(preset)}
                </button>
              ))}
            </div>
            {settings.allowCustomAmount && (
              <>
                <label className="gcf-label" htmlFor="gcf-charge-custom">
                  Custom amount
                </label>
                <input
                  id="gcf-charge-custom"
                  className="gcf-input"
                  value={custom}
                  onChange={(event) => {
                    setCustom(event.target.value);
                    setSelected(null);
                  }}
                  placeholder="0.00"
                  inputMode="decimal"
                />
              </>
            )}
            <div className="gcf-row">
              <button type="button" className="gcf-btn gcf-btn--secondary" onClick={() => setStep('enter')}>
                Back
              </button>
              <button type="button" className="gcf-btn" onClick={() => void addToCart()} disabled={adding}>
                {adding ? 'Adding…' : 'Add to cart'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
