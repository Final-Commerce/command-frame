import type { UploadExpenseReceipt, UploadExpenseReceiptParams, UploadExpenseReceiptResponse } from './types';

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
};

export const mockUploadExpenseReceipt: UploadExpenseReceipt = (
  params: UploadExpenseReceiptParams,
): Promise<UploadExpenseReceiptResponse> => {
  console.log('[Mock] uploadExpenseReceipt called', { filename: params?.filename });

  const mimeType = TYPES[(params?.filename ?? '').split('.').pop()?.toLowerCase() ?? ''];
  if (!params?.base64 || !mimeType) {
    throw new Error('uploadExpenseReceipt: base64 and a JPG, PNG, WebP, HEIC or PDF filename are required');
  }

  const now = new Date().toISOString();
  return Promise.resolve({
    success: true,
    receipt: {
      _id: `mock_receipt_${Date.now()}`,
      name: params.filename,
      mimeType,
      size: Math.floor((params.base64.length * 3) / 4),
      createdAt: now,
    },
    timestamp: now,
  });
};
