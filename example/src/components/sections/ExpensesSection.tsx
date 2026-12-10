import { useState, type ChangeEvent } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import type { RecordExpenseParams, UploadExpenseReceiptParams } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { CommandResult } from './CommandResult';
import { useCommandRunner } from './useCommandRunner';
import './Sections.css';

interface ExpensesSectionProps {
  isInIframe: boolean;
}

/** Today as YYYY-MM-DD in the device's time zone, the default "spent on" day. */
const today = (): string => new Intl.DateTimeFormat('en-CA').format(new Date());

/** An empty field is not sent. */
const text = (value: string): string | undefined => value.trim() || undefined;

export function ExpensesSection({ isInIframe }: ExpensesSectionProps) {
  const { loading, responses, run } = useCommandRunner(isInIframe);

  const [spentOn, setSpentOn] = useState(today());
  const [amount, setAmount] = useState('6437');
  const [tax, setTax] = useState('');
  const [defaultCategoryKey, setDefaultCategoryKey] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [payee, setPayee] = useState('Shell');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [description, setDescription] = useState('Gas for delivery driver');
  const [outletId, setOutletId] = useState('');
  const [refNumber, setRefNumber] = useState('');
  const [receiptIds, setReceiptIds] = useState('');
  const [receipt, setReceipt] = useState<UploadExpenseReceiptParams | null>(null);

  const pickReceipt = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    if (!picked) return;
    const reader = new FileReader();
    reader.onload = () => {
      // A data URL is "data:<type>;base64,<content>": the command takes the content only.
      const dataUrl = String(reader.result);
      setReceipt({ base64: dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl, filename: picked.name });
    };
    reader.readAsDataURL(picked);
  };

  /** Uploads the picked file and adds its id to the expense form. */
  const uploadReceipt = async (file: UploadExpenseReceiptParams) => {
    const result = await command.uploadExpenseReceipt(file);
    setReceiptIds((current) =>
      [...current.split(','), result.receipt._id]
        .map((id) => id.trim())
        .filter(Boolean)
        .join(', '),
    );
    return result;
  };

  const expense = (): RecordExpenseParams => ({
    spentOn,
    grossAmountMinor: parseInt(amount, 10),
    taxAmountMinor: tax.trim() === '' ? undefined : parseInt(tax, 10),
    // A built-in key is one of a fixed list; the host refuses an unknown one.
    defaultCategoryKey: text(defaultCategoryKey) as RecordExpenseParams['defaultCategoryKey'],
    categoryId: text(categoryId),
    payee: text(payee),
    paymentMethod: text(paymentMethod),
    description: text(description),
    outletId: text(outletId),
    refNumber: text(refNumber),
    receiptIds: text(receiptIds)
      ?.split(',')
      .map((id) => id.trim())
      .filter(Boolean),
  });

  return (
    <div className="section-content">
      <CommandSection title="Get Expense Options">
        <p className="section-description">
          Returns the built-in expense categories, the company's own categories and the payment method names. Needs a
          connection.
        </p>
        <button
          onClick={() => run('options', () => command.getExpenseOptions())}
          disabled={loading.options}
          className="btn btn--primary"
        >
          {loading.options ? 'Loading...' : 'Get Expense Options'}
        </button>
        <CommandResult text={responses.options} />
      </CommandSection>

      <CommandSection title="Upload Expense Receipt">
        <p className="section-description">
          Stores a receipt photo or PDF (JPG, PNG, WebP, HEIC or PDF, at most 20 MB) and adds its id to the expense form
          below. Needs a connection. Receipts are private, so there is no URL.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>File:</label>
            <input type="file" accept="image/*,.heic,.heif,application/pdf" onChange={pickReceipt} />
          </div>
        </div>
        <button
          onClick={() => receipt && run('receipt', () => uploadReceipt(receipt))}
          disabled={!receipt || loading.receipt}
          className="btn btn--primary"
        >
          {loading.receipt ? 'Uploading...' : 'Upload Expense Receipt'}
        </button>
        <CommandResult text={responses.receipt} />
      </CommandSection>

      <CommandSection title="Record Expense">
        <p className="section-description">
          Saves an expense, as Manage's Expenses page does. Needs a connection. Fill exactly one of the two category
          fields with a value from Get Expense Options. Amounts are in minor units: 6437 is $64.37.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Spent on (YYYY-MM-DD):</label>
            <input type="text" value={spentOn} onChange={(e) => setSpentOn(e.target.value)} placeholder="2026-12-07" />
          </div>
          <div className="form-field">
            <label>Amount, tax included (minor units):</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="6437" />
          </div>
          <div className="form-field">
            <label>Tax part (minor units, optional):</label>
            <input type="number" value={tax} onChange={(e) => setTax(e.target.value)} placeholder="840" />
          </div>
          <div className="form-field">
            <label>Built-in category key:</label>
            <input
              type="text"
              value={defaultCategoryKey}
              onChange={(e) => setDefaultCategoryKey(e.target.value)}
              placeholder="defaultCategories[].key"
            />
          </div>
          <div className="form-field">
            <label>Or company category ID:</label>
            <input
              type="text"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              placeholder="ownCategories[]._id"
            />
          </div>
          <div className="form-field">
            <label>Payee (optional):</label>
            <input type="text" value={payee} onChange={(e) => setPayee(e.target.value)} placeholder="Who was paid" />
          </div>
          <div className="form-field">
            <label>Payment method (optional):</label>
            <input
              type="text"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              placeholder="Cash"
            />
          </div>
          <div className="form-field">
            <label>Description (optional):</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Outlet ID (optional, empty = all outlets):</label>
            <input type="text" value={outletId} onChange={(e) => setOutletId(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Reference number (optional):</label>
            <input
              type="text"
              value={refNumber}
              onChange={(e) => setRefNumber(e.target.value)}
              placeholder="INV-2291"
            />
          </div>
          <div className="form-field">
            <label>Receipt IDs (optional, comma separated):</label>
            <input
              type="text"
              value={receiptIds}
              onChange={(e) => setReceiptIds(e.target.value)}
              placeholder="receipt._id from Upload Expense Receipt"
            />
          </div>
        </div>
        <button
          onClick={() => run('record', () => command.recordExpense(expense()))}
          disabled={loading.record}
          className="btn btn--primary"
        >
          {loading.record ? 'Saving...' : 'Record Expense'}
        </button>
        <CommandResult text={responses.record} />
      </CommandSection>
    </div>
  );
}
