import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { renderClient as command, topics } from '@final-commerce/command-frame';
import { messageOf, useMoney } from './money';
import { ChargePage } from './ChargePage';
import { EgiftPage } from './EgiftPage';
import { RedeemPage } from './RedeemPage';
import { OrdersPanel } from './OrdersPanel';
import { ToastProvider, useToast } from './toast';
import './flow.css';

/** The cart as this screen reads it. */
interface Cart {
  products?: { name?: string; quantity?: number; total?: number; price?: number }[];
  customSales?: { customSaleId?: string; label?: string; name?: string; price?: number; quantity?: number }[];
  nonRevenueItems?: { externalId: string; label?: string; amount: number | string; giftCardNumber?: string }[];
  total?: number;
  amountToBeCharged?: number;
}

type Tab = 'charge' | 'egift' | 'redeem' | 'orders';

/**
 * A flow for trying gift cards end to end on a real station. Its three gift-card screens are the
 * Gift Cards extension's own (Charge gift card, Redeem gift card, Refund to gift card), same
 * steps and same words, running on the core gift-card commands instead of the extension's
 * Custom Tables. The cart on the left and the Orders tab stand in for the rest of a POS.
 *
 * For testing: not a blueprint, and the catalogue is two test items.
 */
export function GiftCardFlow() {
  return (
    <ToastProvider>
      <Flow />
    </ToastProvider>
  );
}

function Flow() {
  const money = useMoney();
  const toast = useToast();
  const location = useLocation();
  const [cart, setCart] = useState<Cart | null>(null);
  const [tab, setTab] = useState<Tab>('charge');
  const [partial, setPartial] = useState('');
  const [online, setOnline] = useState(navigator.onLine);

  const refreshCart = useCallback(async () => {
    try {
      const answer = await command.getCurrentCart();
      setCart((answer.cart ?? null) as unknown as Cart | null);
    } catch {
      // The host is not up yet; the cart topic or the next action asks again.
    }
  }, []);

  useEffect(() => {
    void refreshCart();
    const cartSub = topics.subscribe('cart', () => void refreshCart());
    const orderSub = topics.subscribe('orders', () => void refreshCart());
    const wentOnline = () => setOnline(true);
    const wentOffline = () => setOnline(false);
    window.addEventListener('online', wentOnline);
    window.addEventListener('offline', wentOffline);
    return () => {
      topics.unsubscribe('cart', cartSub);
      topics.unsubscribe('orders', orderSub);
      window.removeEventListener('online', wentOnline);
      window.removeEventListener('offline', wentOffline);
    };
  }, [refreshCart]);

  const act = async (work: () => Promise<unknown>, done?: string) => {
    try {
      await work();
      if (done) toast.success(done);
    } catch (error) {
      toast.error(messageOf(error));
    }
    await refreshCart();
  };

  const total = Math.round(cart?.total ?? 0);
  const due = Math.round(cart?.amountToBeCharged ?? cart?.total ?? 0);
  const lines = [
    ...(cart?.products ?? []).map((line, index) => ({
      key: `p${index}`,
      label: `${line.name ?? 'Item'}${(line.quantity ?? 1) > 1 ? ` × ${line.quantity}` : ''}`,
      amount: line.total ?? (line.price ?? 0) * (line.quantity ?? 1),
      remove: undefined as (() => Promise<unknown>) | undefined,
    })),
    ...(cart?.customSales ?? []).map((line, index) => ({
      key: `c${line.customSaleId ?? index}`,
      label: `${line.label ?? line.name ?? 'Item'}${(line.quantity ?? 1) > 1 ? ` × ${line.quantity}` : ''}`,
      amount: (line.price ?? 0) * (line.quantity ?? 1),
      remove: undefined as (() => Promise<unknown>) | undefined,
    })),
    ...(cart?.nonRevenueItems ?? []).map((line) => ({
      key: `g${line.externalId}`,
      label: line.label ?? `Gift card ${line.giftCardNumber ?? ''}`,
      amount: Math.round(Number(line.amount)),
      remove: () => command.removeNonRevenueItem({ externalId: line.externalId }),
    })),
  ];

  const setPartialPayment = () => {
    const amount = money.toMinor(partial);
    if (amount === undefined || amount <= 0) return toast.error('Enter an amount above zero.');
    void act(
      async () => {
        await command.partialPayment({ amount, isPercent: false, openUI: false });
        setPartial('');
      },
      `Partial payment set: ${money.format(amount)} to be paid now.`,
    );
  };

  return (
    <div className="gcf">
      <header className="gcf-header">
        <strong className="gcf-grow">Gift card test flow</strong>
        <span className={online ? 'gcf-badge' : 'gcf-badge gcf-badge--off'}>{online ? 'Connected' : 'Offline'}</span>
        <Link className="gcf-link" to={{ pathname: '/', search: location.search.replace(/[?&]flow=[^&]*/, '') }}>
          All commands
        </Link>
      </header>

      <div className="gcf-body">
        <aside className="gcf-card gcf-cart">
          <div className="gcf-card-header">
            <h2>Order</h2>
          </div>
          <div className="gcf-card-content">
            {lines.length === 0 && <p className="gcf-muted">The cart is empty.</p>}
            {lines.map((line) => (
              <div key={line.key} className="gcf-line">
                <span className="gcf-grow">{line.label}</span>
                <span>{money.format(line.amount)}</span>
                {line.remove && (
                  <button type="button" className="gcf-link" onClick={() => void act(line.remove!)}>
                    Remove
                  </button>
                )}
              </div>
            ))}
            <div className="gcf-totals">
              <div className="gcf-line">
                <span className="gcf-grow">Total</span>
                <span>{money.format(total)}</span>
              </div>
              <div className="gcf-line gcf-due">
                <span className="gcf-grow">Amount to be paid</span>
                <span>{money.format(due)}</span>
              </div>
            </div>

            <div className="gcf-row">
              {[500, 2000].map((price) => (
                <button
                  key={price}
                  type="button"
                  className="gcf-btn gcf-btn--outline"
                  onClick={() =>
                    void act(() => command.addCustomSale({ label: 'Test item', price, applyTaxes: false }))
                  }
                >
                  + {money.format(price)} item
                </button>
              ))}
            </div>

            <label className="gcf-label" htmlFor="gcf-partial">
              Partial payment
            </label>
            <div className="gcf-row gcf-row--tight">
              <input
                id="gcf-partial"
                className="gcf-input gcf-grow"
                value={partial}
                onChange={(event) => setPartial(event.target.value)}
                placeholder="Pay only part now"
                inputMode="decimal"
              />
              <button type="button" className="gcf-btn gcf-btn--secondary" onClick={setPartialPayment}>
                Set
              </button>
            </div>

            <div className="gcf-row">
              <button
                type="button"
                className="gcf-btn"
                disabled={due <= 0}
                onClick={() =>
                  void act(() => command.cashPayment({ amount: due }), `Paid ${money.format(due)} in cash.`)
                }
              >
                Pay {money.format(due)} cash
              </button>
              <button
                type="button"
                className="gcf-btn gcf-btn--secondary"
                onClick={() => void act(() => command.clearCart())}
              >
                Clear cart
              </button>
              <button
                type="button"
                className="gcf-btn gcf-btn--ghost"
                onClick={() =>
                  void act(
                    () => command.voidOrder({ reason: 'Sale abandoned in the gift card test flow' }),
                    'Sale voided. What was paid went back; gift-card money returned to its card.',
                  )
                }
              >
                Void sale
              </button>
            </div>
          </div>
        </aside>

        <main className="gcf-work">
          <nav className="gcf-tabs">
            {(
              [
                ['charge', 'Charge gift card'],
                ['egift', 'E-gift card'],
                ['redeem', 'Redeem gift card'],
                ['orders', 'Orders'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={tab === id ? 'gcf-tab gcf-tab--on' : 'gcf-tab'}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          {tab === 'charge' && <ChargePage money={money} onCartChanged={() => void refreshCart()} />}
          {tab === 'egift' && <EgiftPage money={money} onCartChanged={() => void refreshCart()} />}
          {tab === 'redeem' && <RedeemPage money={money} due={due} onPaid={() => void refreshCart()} />}
          {tab === 'orders' && <OrdersPanel money={money} />}
        </main>
      </div>
    </div>
  );
}
