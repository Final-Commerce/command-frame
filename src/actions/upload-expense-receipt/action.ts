/**
 * Upload expense receipt action
 * Calls the uploadExpenseReceipt action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { UploadExpenseReceipt, UploadExpenseReceiptParams, UploadExpenseReceiptResponse } from './types';

export const uploadExpenseReceipt: UploadExpenseReceipt = async (
  params: UploadExpenseReceiptParams,
): Promise<UploadExpenseReceiptResponse> => {
  return await commandFrameClient.call<UploadExpenseReceiptParams, UploadExpenseReceiptResponse>(
    'uploadExpenseReceipt',
    params,
  );
};
