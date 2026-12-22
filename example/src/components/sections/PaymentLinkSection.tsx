import { useState } from 'react';
import { renderClient as command, type CreatePaymentLinkParams } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { CommandResult } from './CommandResult';
import { useCommandRunner } from './useCommandRunner';
import './Sections.css';

/**
 * HOSTED PAYMENT LINK (Adyen) for the current cart, or for the order loaded in it.
 *
 * Exactly one of email / phone. `amount` (integer minor units) charges part of what is left;
 * empty = all of it. `holdOrder` parks the new order on hold instead of in progress. After a link
 * the order is locked (no edits, no other till payment): resume it to send another link.
 */
export function PaymentLinkSection({ isInIframe }: { isInIframe: boolean }) {
  const { loading, responses, run } = useCommandRunner(isInIframe);
  const [channel, setChannel] = useState<'email' | 'phone'>('email');
  const [recipient, setRecipient] = useState('shopper@example.com');
  const [amount, setAmount] = useState('');
  const [holdOrder, setHoldOrder] = useState(false);

  const params = (): CreatePaymentLinkParams => ({
    [channel]: recipient.trim(),
    amount: amount.trim() === '' ? undefined : parseInt(amount, 10),
    holdOrder: holdOrder || undefined,
  });

  return (
    <CommandSection title="Payment link">
      <p className="section-description">
        Calls <code>createPaymentLink</code>: texts or emails a hosted payment link for the current cart. When the order
        in the cart is already part paid or already has a link, the link is for that order. Adyen only. Add a product to
        the cart first.
      </p>
      <div className="form-group">
        <div className="form-field">
          <label>Send by:</label>
          <select value={channel} onChange={(e) => setChannel(e.target.value as 'email' | 'phone')}>
            <option value="email">Email</option>
            <option value="phone">SMS (E.164)</option>
          </select>
        </div>
        <div className="form-field">
          <label>{channel === 'email' ? 'Email:' : 'Phone:'}</label>
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder={channel === 'email' ? 'shopper@example.com' : '+15555550123'}
          />
        </div>
        <div className="form-field">
          <label>Amount (optional):</label>
          <input
            type="number"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Minor units, empty = what is left"
          />
        </div>
        <div className="form-field">
          <label>
            <input type="checkbox" checked={holdOrder} onChange={(e) => setHoldOrder(e.target.checked)} /> Park the
            order on hold
          </label>
        </div>
      </div>
      <button
        onClick={() => run('createPaymentLink', () => command.createPaymentLink(params()))}
        disabled={loading.createPaymentLink}
        className="btn btn--primary"
      >
        {loading.createPaymentLink ? 'Sending...' : 'Send payment link'}
      </button>
      <CommandResult text={responses.createPaymentLink} />
    </CommandSection>
  );
}
