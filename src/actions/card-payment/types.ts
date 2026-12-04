import type { CFPaymentTip } from '../../CommonTypes';
import type { TerminalPaymentResponse } from '../terminal-payment/types';

/** The reader the POS picked: a connected Bluetooth reader, the station's cloud terminal, or Tap to Pay on the device. */
export type CardReaderType = 'bluetooth' | 'cloud' | 'tapToPay';

export interface CardPaymentParams {
  /**
   * The amount to pay with this tender, in integer MINOR currency units
   * (e.g. 1575 = $15.75). Same rules as `terminalPayment`: below the balance
   * due is a partial payment, above it is an error.
   */
  amount: number;
  /**
   * A tip collected in the flow's own UI before the card is presented, as on `terminalPayment` and
   * `tapToPayPayment`: recorded on top of `amount`, added to the card charge, and it replaces the POS's
   * own tip prompt for this payment. Omit to keep the POS's prompt.
   */
  tip?: CFPaymentTip;
  /** Override the fulfillment state the order lands in on full payment. Invalid values throw. */
  checkoutFulfillmentTarget?: string;
}

export interface CardPaymentResponse extends TerminalPaymentResponse {
  /** Which reader took the payment. */
  reader: CardReaderType;
}

export type CardPayment = (params?: CardPaymentParams) => Promise<CardPaymentResponse>;
