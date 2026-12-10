import { useState } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { CommandResult } from './CommandResult';
import { useCommandRunner } from './useCommandRunner';
import './Sections.css';

interface TimeClockSectionProps {
  isInIframe: boolean;
}

// These five take no parameters and all return the same shape: the employee's state after the call.
const SHIFT_COMMANDS = [
  {
    key: 'status',
    title: 'Get Time Clock Status',
    description: 'Returns whether the signed-in employee is out, clocked in or on a break, with the shift so far.',
    label: 'Get Status',
    busyLabel: 'Loading...',
    call: () => command.getTimeClockStatus(),
  },
  {
    key: 'in',
    title: 'Clock In',
    description: 'Starts a shift for the signed-in employee. Fails if they already have an open shift on any station.',
    label: 'Clock In',
    busyLabel: 'Saving...',
    call: () => command.clockIn(),
  },
  {
    key: 'breakStart',
    title: 'Start Break',
    description: "Starts a break on the signed-in employee's shift.",
    label: 'Start Break',
    busyLabel: 'Saving...',
    call: () => command.startBreak(),
  },
  {
    key: 'breakEnd',
    title: 'End Break',
    description: "Ends the break and adds its whole minutes to the shift's break time.",
    label: 'End Break',
    busyLabel: 'Saving...',
    call: () => command.endBreak(),
  },
  {
    key: 'out',
    title: 'Clock Out',
    description: "Ends the signed-in employee's shift. A break has to be ended first.",
    label: 'Clock Out',
    busyLabel: 'Saving...',
    call: () => command.clockOut(),
  },
];

export function TimeClockSection({ isInIframe }: TimeClockSectionProps) {
  const { loading, responses, run } = useCommandRunner(isInIframe);
  const [outletId, setOutletId] = useState('');

  return (
    <div className="section-content">
      {SHIFT_COMMANDS.map(({ key, title, description, label, busyLabel, call }) => (
        <CommandSection key={key} title={title}>
          <p className="section-description">{description}</p>
          <button onClick={() => run(key, call)} disabled={loading[key]} className="btn btn--primary">
            {loading[key] ? busyLabel : label}
          </button>
          <CommandResult text={responses[key]} />
        </CommandSection>
      ))}

      <CommandSection title="Get Clocked In Employees">
        <p className="section-description">
          Lists everyone in the company who has an open shift right now, on a break or not, earliest clock-in first.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>Outlet ID (optional):</label>
            <input
              type="text"
              value={outletId}
              onChange={(e) => setOutletId(e.target.value)}
              placeholder="Every outlet"
            />
          </div>
        </div>
        <button
          onClick={() => run('team', () => command.getClockedInEmployees(outletId ? { outletId } : undefined))}
          disabled={loading.team}
          className="btn btn--primary"
        >
          {loading.team ? 'Loading...' : 'Get Clocked In Employees'}
        </button>
        <CommandResult text={responses.team} />
      </CommandSection>
    </div>
  );
}
