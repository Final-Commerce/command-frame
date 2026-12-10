import { useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { JsonViewer } from '../JsonViewer';
import './Sections.css';

interface TipsTimeClockSectionProps {
  isInIframe: boolean;
}

/** Read-only commands for tip screens and hours reports: getTipSettings (FT-396) and getTimeClockEntries (FT-369). */
export function TipsTimeClockSection({ isInIframe }: TipsTimeClockSectionProps) {
  const [tipSettingsLoading, setTipSettingsLoading] = useState(false);
  const [tipSettingsResponse, setTipSettingsResponse] = useState<string>('');

  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState<string>(today);
  const [to, setTo] = useState<string>(today);
  const [employeeIds, setEmployeeIds] = useState<string>('');
  const [includeRunning, setIncludeRunning] = useState<boolean>(false);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [entriesResponse, setEntriesResponse] = useState<string>('');

  const run = async (
    setLoading: (v: boolean) => void,
    setResponse: (v: string) => void,
    call: () => Promise<unknown>,
  ) => {
    if (!isInIframe) {
      setResponse('Error: Not running in iframe');
      return;
    }
    setLoading(true);
    setResponse('');
    try {
      setResponse(JSON.stringify(await call(), null, 2));
    } catch (error) {
      setResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-content">
      <CommandSection title="Get Tip Settings">
        <p className="section-description">
          Read-only: whether tips are on for this station, the preset buttons and their labels — what a flow needs to
          draw its own tip screen before passing <code>tip</code> to a payment command.
        </p>
        <button
          onClick={() => run(setTipSettingsLoading, setTipSettingsResponse, () => command.getTipSettings())}
          disabled={tipSettingsLoading}
          className="btn btn--primary"
        >
          {tipSettingsLoading ? 'Loading...' : 'Get Tip Settings'}
        </button>
        {tipSettingsResponse && (
          <JsonViewer
            data={tipSettingsResponse}
            title={tipSettingsResponse.startsWith('Error') ? 'Error' : 'Success'}
          />
        )}
      </CommandSection>

      <CommandSection title="Get Time Clock Entries">
        <p className="section-description">
          Read-only: clock-in shifts in the shop's local days, with worked time. Without the{' '}
          <code>view_time_clock</code> permission the signed-in user gets only their own shifts. At most 400 days per
          call.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>From (YYYY-MM-DD):</label>
            <input type="text" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="form-field">
            <label>To (YYYY-MM-DD, optional):</label>
            <input type="text" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Employee ids (comma-separated, optional):</label>
            <input type="text" value={employeeIds} onChange={(e) => setEmployeeIds(e.target.value)} />
          </div>
          <div className="form-field">
            <label className="checkbox-label">
              <input type="checkbox" checked={includeRunning} onChange={(e) => setIncludeRunning(e.target.checked)} />
              <span>Include running shifts (status: all)</span>
            </label>
          </div>
        </div>
        <button
          onClick={() =>
            run(setEntriesLoading, setEntriesResponse, () =>
              command.getTimeClockEntries({
                from,
                ...(to ? { to } : {}),
                ...(employeeIds.trim()
                  ? {
                      employeeIds: employeeIds
                        .split(',')
                        .map((id) => id.trim())
                        .filter(Boolean),
                    }
                  : {}),
                ...(includeRunning ? { status: 'all' as const } : {}),
              }),
            )
          }
          disabled={entriesLoading}
          className="btn btn--primary"
        >
          {entriesLoading ? 'Loading...' : 'Get Time Clock Entries'}
        </button>
        {entriesResponse && (
          <JsonViewer data={entriesResponse} title={entriesResponse.startsWith('Error') ? 'Error' : 'Success'} />
        )}
      </CommandSection>
    </div>
  );
}
