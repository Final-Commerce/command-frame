import { useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { CommandResult } from './CommandResult';
import { useCommandRunner } from './useCommandRunner';
import './Sections.css';

interface CashDrawerSectionProps {
  isInIframe: boolean;
}

/** An empty field means "not sent"; anything else is a whole number. */
const toInteger = (value: string): number | undefined => (value.trim() === '' ? undefined : parseInt(value, 10));

export function CashDrawerSection({ isInIframe }: CashDrawerSectionProps) {
  const { loading, responses, run } = useCommandRunner(isInIframe);

  const [addAmount, setAddAmount] = useState('2500');
  const [addNote, setAddNote] = useState('Float top-up');
  const [removeAmount, setRemoveAmount] = useState('1000');
  const [removeNote, setRemoveNote] = useState('Bank drop');
  const [limit, setLimit] = useState('20');
  const [offset, setOffset] = useState('0');
  const [sessionId, setSessionId] = useState('');
  const [openNote, setOpenNote] = useState('Gave change');

  return (
    <div className="section-content">
      <CommandSection title="Get Cash Drawer Balance">
        <p className="section-description">
          Returns the cash expected in the drawer for the open register session, with the opening amount. All values are
          null on a station with no open session.
        </p>
        <button
          onClick={() => run('balance', () => command.getCashDrawerBalance())}
          disabled={loading.balance}
          className="btn btn--primary"
        >
          {loading.balance ? 'Loading...' : 'Get Balance'}
        </button>
        <CommandResult text={responses.balance} />
      </CommandSection>

      <CommandSection title="Get Cash Drawer Setting">
        <p className="section-description">
          Returns the station's "When to open the cash drawer" printer setting: everySale, never, or null when the
          station never sent one. The POS does not open the drawer by itself, so a flow follows this.
        </p>
        <button
          onClick={() => run('setting', () => command.getCashDrawerSetting())}
          disabled={loading.setting}
          className="btn btn--primary"
        >
          {loading.setting ? 'Loading...' : 'Get Setting'}
        </button>
        <CommandResult text={responses.setting} />
      </CommandSection>

      <CommandSection title="Add Cash">
        <p className="section-description">
          Records cash put into the drawer (a float top-up, for example). Amount is in minor units: 2500 is $25.00.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Amount (minor units):</label>
            <input type="number" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} placeholder="2500" />
          </div>
          <div className="form-field">
            <label>Note (optional):</label>
            <input type="text" value={addNote} onChange={(e) => setAddNote(e.target.value)} placeholder="Reason" />
          </div>
        </div>
        <button
          onClick={() =>
            run('add', () => command.addCash({ amount: parseInt(addAmount, 10), note: addNote || undefined }))
          }
          disabled={loading.add}
          className="btn btn--primary"
        >
          {loading.add ? 'Saving...' : 'Add Cash'}
        </button>
        <CommandResult text={responses.add} />
      </CommandSection>

      <CommandSection title="Remove Cash">
        <p className="section-description">
          Records cash taken out of the drawer (a bank drop or a payout, for example). Amount is in minor units.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Amount (minor units):</label>
            <input
              type="number"
              value={removeAmount}
              onChange={(e) => setRemoveAmount(e.target.value)}
              placeholder="1000"
            />
          </div>
          <div className="form-field">
            <label>Note (optional):</label>
            <input
              type="text"
              value={removeNote}
              onChange={(e) => setRemoveNote(e.target.value)}
              placeholder="Reason"
            />
          </div>
        </div>
        <button
          onClick={() =>
            run('remove', () =>
              command.removeCash({ amount: parseInt(removeAmount, 10), note: removeNote || undefined }),
            )
          }
          disabled={loading.remove}
          className="btn btn--primary"
        >
          {loading.remove ? 'Saving...' : 'Remove Cash'}
        </button>
        <CommandResult text={responses.remove} />
      </CommandSection>

      <CommandSection title="Get Cash Transactions">
        <p className="section-description">
          Lists the cash ledger of a register session, newest first: cash sales and refunds, cash added and removed, and
          logged drawer openings, each with the drawer balance right after it. Defaults to the open session.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Limit (1 to 500):</label>
            <input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="100" />
          </div>
          <div className="form-field">
            <label>Offset:</label>
            <input type="number" value={offset} onChange={(e) => setOffset(e.target.value)} placeholder="0" />
          </div>
          <div className="form-field">
            <label>Session ID (optional):</label>
            <input
              type="text"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              placeholder="Open session"
            />
          </div>
        </div>
        <button
          onClick={() =>
            run('list', () =>
              command.getCashTransactions({
                limit: toInteger(limit),
                offset: toInteger(offset),
                sessionId: sessionId || undefined,
              }),
            )
          }
          disabled={loading.list}
          className="btn btn--primary"
        >
          {loading.list ? 'Loading...' : 'Get Cash Transactions'}
        </button>
        <CommandResult text={responses.list} />
      </CommandSection>

      <CommandSection title="Open Cash Drawer and Log It">
        <p className="section-description">
          Opens the drawer and adds a "drawer opened" line to the cash ledger. A plain openCashDrawer() call (see
          System) opens the drawer without logging.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Note (optional):</label>
            <input type="text" value={openNote} onChange={(e) => setOpenNote(e.target.value)} placeholder="Reason" />
          </div>
        </div>
        <button
          onClick={() => run('open', () => command.openCashDrawer({ log: true, note: openNote || undefined }))}
          disabled={loading.open}
          className="btn btn--primary"
        >
          {loading.open ? 'Opening...' : 'Open and Log'}
        </button>
        <CommandResult text={responses.open} />
      </CommandSection>
    </div>
  );
}
