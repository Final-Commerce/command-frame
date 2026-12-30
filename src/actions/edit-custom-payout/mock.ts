import { customerPayoutAmount, isCustomerPayout } from '@final-commerce/common';
import { MOCK_CART } from '../../demo/database';
import { mockSaveCustomPayout } from '../add-custom-payout/mock';
import type { EditCustomPayout, EditCustomPayoutParams, EditCustomPayoutResponse } from './types';

export const mockEditCustomPayout: EditCustomPayout = async (
  params?: EditCustomPayoutParams,
): Promise<EditCustomPayoutResponse> => {
  console.log('[Mock] editCustomPayout called', params);

  const line = (MOCK_CART.nonRevenueItems ?? []).find(
    (item) => isCustomerPayout(item) && !item.reversedPayoutId && item.externalId === params?.externalId,
  );
  if (!line) throw new Error(`INVALID_PAYOUT: payout '${params?.externalId ?? ''}' is not in the cart`);

  const quantity = line.quantity ?? 1;
  return mockSaveCustomPayout(
    {
      label: params?.label ?? line.label ?? '',
      price: params?.price ?? customerPayoutAmount(line) / quantity,
      quantity: params?.quantity ?? quantity,
      reference: params?.reference ?? line.reference,
    },
    line,
  );
};
