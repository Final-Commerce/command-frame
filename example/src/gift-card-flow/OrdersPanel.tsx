import { useCallback, useEffect, useState } from 'react';
import {
  renderClient as command,
  type GetRefundPlanResponse,
  type RefundPlanRow,
  type RefundPlanSource,
} from '@final-commerce/command-frame';
import { messageOf, refundFailureMessage, type Money } from './money';
import { RefundOverlay } from './RefundOverlay';
import { useToast } from './toast';

interface OrderRow {
  _id: string;
  receiptId?: string;
  paymentState?: string;
  fulfillmentState?: string;
  summary?: { total?: number };
}

type Item = { itemKey: string; quantity: number; type: RefundPlanRow['type'] };

const OPEN_STATES = ['unpaid', 'partially_paid'];
const NOT_HANDED_OVER = ['draft', 'pending', 'on_hold'];
/** An order `voidOrder` takes: still open, or paid but never handed over. */
const isVoidable = (order: OrderRow) =>
  OPEN_STATES.includes(order.paymentState ?? '') ||
  (order.paymentState === 'paid' && NOT_HANDED_OVER.includes(order.fulfillmentState ?? ''));

/**
 * Recent orders, and the refund of one. This part stands in for the POS's own refund screen:
 * pick the order, tick what comes back, press Refund. When the refund includes money that was
 * paid by gift card, the extension's "Refund to gift card" screen opens to ask for the card.
 *
 * Every figure comes from `getRefundPlan`; the split it answers is sent to `processPartialRefund`
 * unchanged.
 */
export function OrdersPanel({ money }: { money: Money }) {
  const toast = useToast();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [order, setOrder] = useState<OrderRow | null>(null);
  const [plan, setPlan] = useState<GetRefundPlanResponse | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [askingForCard, setAskingForCard] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const answer = await command.getOrders({ limit: 15 });
      setOrders((answer.orders ?? []) as unknown as OrderRow[]);
    } catch (error) {
      toast.error(messageOf(error));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => void loadOrders(), [loadOrders]);

  const itemsOf = (rows: RefundPlanRow[], chosen: Record<string, number>): Item[] =>
    rows
      .filter((row) => (chosen[row.itemKey] ?? 0) > 0)
      .map((row) => ({ itemKey: row.itemKey, quantity: chosen[row.itemKey], type: row.type }));

  const loadPlan = async (orderId: string, chosen: Record<string, number>, rows: RefundPlanRow[] = []) => {
    try {
      const items = itemsOf(rows, chosen);
      setPlan(await command.getRefundPlan({ orderId, ...(items.length ? { items } : {}) }));
    } catch (error) {
      setPlan(null);
      toast.error(messageOf(error));
    }
  };

  const open = (picked: OrderRow) => {
    setOrder(picked);
    setPlan(null);
    setQuantities({});
    void loadPlan(picked._id, {});
  };

  const setQuantity = (row: RefundPlanRow, quantity: number) => {
    if (!order || !plan) return;
    const next = { ...quantities, [row.itemKey]: Math.max(0, Math.min(row.refundableQuantity, quantity)) };
    setQuantities(next);
    void loadPlan(order._id, next, plan.rows ?? []);
  };

  const sourceOf = (transactionId: string): RefundPlanSource | undefined =>
    plan?.sources.find((source) => source.transactionId === transactionId);

  const legs = plan?.allocation?.legs ?? [];
  /** The part of this refund that was paid by a gift card the till pays back itself. */
  const giftCardAmount = legs
    .filter((leg) => sourceOf(leg.transactionId)?.hostCredits)
    .reduce((sum, leg) => sum + leg.amount, 0);
  const needsOldExtension = legs.some((leg) => leg.requiresDestination);

  /** Record the refund. Gift-card money lands on `cardNumber`; the till credits it. Throws on failure. */
  const runRefund = async (cardNumber?: string) => {
    if (!order || !plan?.allocation) return;
    const answer = await command.processPartialRefund({
      orderId: order._id,
      items: itemsOf(plan.rows ?? [], quantities),
      openUI: false,
      legs: legs.map((leg) => ({
        transactionId: leg.transactionId,
        amount: leg.amount,
        ...(cardNumber && sourceOf(leg.transactionId)?.hostCredits
          ? { giftCard: { referenceId: cardNumber, label: 'Gift card' } }
          : {}),
      })),
    });
    if (!answer.refundId) throw new Error('The refund did not complete.');
    setAskingForCard(false);
    setQuantities({});
    await Promise.all([loadPlan(order._id, {}), loadOrders()]);
  };

  const refund = async () => {
    if (giftCardAmount > 0) return setAskingForCard(true);
    setBusy(true);
    try {
      const total = plan?.allocation?.budget;
      await runRefund();
      toast.success(`Refunded ${money.format(total)}.`);
    } catch (error) {
      toast.error(refundFailureMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const voidIt = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const answer = await command.voidOrder({ orderId: order._id, reason: 'Voided from the gift card test flow' });
      toast.success(
        answer.outcome === 'refunded'
          ? 'Order voided. What was paid went back; gift-card money returned to its card.'
          : 'Order voided. Nothing had been paid.',
      );
      setOrder(null);
      setPlan(null);
      await loadOrders();
    } catch (error) {
      toast.error(refundFailureMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gcf-page">
      <header>
        <h1>Orders</h1>
        <p className="gcf-muted">
          Pick an order to refund or void it.{' '}
          <button type="button" className="gcf-link" onClick={() => void loadOrders()}>
            Refresh
          </button>
        </p>
      </header>

      <div className="gcf-card">
        <ul className="gcf-orders">
          {orders.map((row) => (
            <li key={row._id}>
              <button
                type="button"
                className={order?._id === row._id ? 'gcf-order gcf-order--on' : 'gcf-order'}
                onClick={() => open(row)}
              >
                <span>{row.receiptId || row._id}</span>
                <span>{money.format(row.summary?.total)}</span>
                <span className="gcf-state">
                  {row.paymentState} · {row.fulfillmentState}
                </span>
              </button>
            </li>
          ))}
          {orders.length === 0 && <li className="gcf-muted">No orders yet.</li>}
        </ul>
      </div>

      {order && plan && (
        <div className="gcf-card">
          <div className="gcf-card-header">
            <h2>Refund order {order.receiptId || order._id}</h2>
            <p className="gcf-muted">
              {money.format(plan.remainingRefundable)} can still be refunded.
              {plan.nonRefundableLiability > 0 &&
                ` Gift cards sold on this order (${money.format(plan.nonRefundableLiability)}) cannot be refunded.`}
            </p>
          </div>
          <div className="gcf-card-content">
            {(plan.rows ?? []).map((row) => (
              <label key={row.itemKey} className="gcf-line">
                <input
                  type="checkbox"
                  checked={(quantities[row.itemKey] ?? 0) > 0}
                  onChange={(event) => setQuantity(row, event.target.checked ? row.refundableQuantity : 0)}
                />
                <span className="gcf-grow">{row.label}</span>
                {row.refundableQuantity > 1 && (
                  <input
                    className="gcf-input gcf-qty"
                    type="number"
                    min={0}
                    max={row.refundableQuantity}
                    value={quantities[row.itemKey] ?? 0}
                    onChange={(event) => setQuantity(row, Number(event.target.value))}
                  />
                )}
                <span>{money.format(row.amounts.total)}</span>
              </label>
            ))}
            {(plan.rows ?? []).length === 0 && <p className="gcf-muted">Nothing on this order can be refunded.</p>}

            {legs.map((leg) => {
              const source = sourceOf(leg.transactionId);
              return (
                <div key={leg.transactionId} className="gcf-line gcf-muted">
                  <span className="gcf-grow">
                    {source?.hostCredits
                      ? 'To a gift card'
                      : leg.requiresDestination
                        ? "Paid through the old Gift Cards extension: this flow can't refund it"
                        : `Back to ${leg.paymentType}`}
                  </span>
                  <span>{money.format(leg.payout ? leg.payout.amount : leg.amount)}</span>
                </div>
              );
            })}

            <div className="gcf-row">
              {legs.length > 0 && (
                <button
                  type="button"
                  className="gcf-btn"
                  disabled={busy || needsOldExtension}
                  onClick={() => void refund()}
                >
                  {busy ? 'Refunding…' : `Refund ${money.format(plan.allocation?.budget)}`}
                </button>
              )}
              {isVoidable(order) && (
                <button
                  type="button"
                  className="gcf-btn gcf-btn--outline"
                  disabled={busy}
                  onClick={() => void voidIt()}
                >
                  Void order
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {askingForCard && order && (
        <RefundOverlay
          money={money}
          amount={giftCardAmount}
          orderNumber={order.receiptId ?? ''}
          onConfirm={runRefund}
          onCancel={() => setAskingForCard(false)}
        />
      )}
    </div>
  );
}
