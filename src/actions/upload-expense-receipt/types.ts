/** A receipt file to store for an expense: a photo or a PDF. */
export interface UploadExpenseReceiptParams {
  /** Base64-encoded file content (no data URL prefix). At most 20 MB. */
  base64: string;
  /** The extension decides the type: `.jpg`, `.jpeg`, `.png`, `.webp`, `.heic`, `.heif` or `.pdf`. */
  filename: string;
  /** Optional. The server reads the type from the extension, since phones send HEIC without one. */
  mimeType?: string;
}

/** A stored receipt. It is private: there is no public URL. */
export interface CFExpenseReceipt {
  /** Pass it in `receiptIds` of recordExpense. */
  _id: string;
  name: string;
  mimeType: string;
  /** Bytes. */
  size: number;
  createdAt: string;
}

export interface UploadExpenseReceiptResponse {
  success: boolean;
  receipt: CFExpenseReceipt;
  timestamp: string;
}

export type UploadExpenseReceipt = (params: UploadExpenseReceiptParams) => Promise<UploadExpenseReceiptResponse>;
