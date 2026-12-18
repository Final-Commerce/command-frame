import { useEffect, useMemo, useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';

/** Every amount a command takes or answers is whole MINOR units (1575 = 15.75). This turns them to and from what a person reads and types. */
export interface Money {
  decimals: number;
  format: (minor: number | null | undefined) => string;
  /** What was typed, in minor units. `undefined` when it is empty or not an amount. */
  toMinor: (typed: string) => number | undefined;
}

interface CurrencyContext {
  minorUnits?: number | null;
  currencySymbol?: string | null;
  currencyPrefix?: string | null;
  currencySuffix?: string | null;
}

export function moneyFor(context: CurrencyContext | null | undefined): Money {
  const decimals = typeof context?.minorUnits === 'number' ? context.minorUnits : 2;
  const prefix = context?.currencyPrefix ?? (context?.currencySuffix ? '' : (context?.currencySymbol ?? '$'));
  const suffix = context?.currencySuffix ?? '';
  const factor = 10 ** decimals;
  return {
    decimals,
    format: (minor) => {
      if (typeof minor !== 'number' || !Number.isFinite(minor)) return '—';
      const sign = minor < 0 ? '-' : '';
      return `${sign}${prefix}${(Math.abs(minor) / factor).toFixed(decimals)}${suffix}`;
    },
    toMinor: (typed) => {
      const text = typed.trim().replace(/,/g, '');
      if (!/^\d+(\.\d+)?$/.test(text)) return undefined;
      const minor = Math.round(Number(text) * factor);
      // More decimals than the currency has is not an amount in it.
      return Math.abs(minor / factor - Number(text)) < 1e-9 ? minor : undefined;
    },
  };
}

/** The company's currency, read once from the host. Until it answers, amounts show as 2-decimal dollars. */
export function useMoney(): Money {
  const [context, setContext] = useState<CurrencyContext | null>(null);
  useEffect(() => {
    let cancelled = false;
    command
      .getContext()
      .then((answer) => !cancelled && setContext(answer as unknown as CurrencyContext))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  return useMemo(() => moneyFor(context), [context]);
}

/** A thrown command error, as a sentence to show. */
export const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** What the host refuses a refund with when a card it would credit is printed and not sold yet. */
export const CARD_NOT_SOLD = 'card-not-sold: ';

/**
 * A failed refund (or void) in words for the cashier. The host's `card-not-sold: ` refusal is
 * shown without its code, and asks for another card.
 */
export function refundFailureMessage(error: unknown): string {
  const message = messageOf(error);
  return message.startsWith(CARD_NOT_SOLD) ? `${message.slice(CARD_NOT_SOLD.length)} Use another card.` : message;
}
