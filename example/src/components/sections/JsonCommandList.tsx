import { useState } from 'react';
import { CommandSection } from '../CommandSection';
import { CommandResult } from './CommandResult';
import type { JsonCommand } from './jsonCommand';
import { useCommandRunner } from './useCommandRunner';
import './Sections.css';

interface JsonCommandListProps {
  isInIframe: boolean;
  commands: JsonCommand[];
  /** Inside another section: render the commands without the section's own padding. */
  embedded?: boolean;
}

/**
 * Renders a list of commands the same way: description, parameters as JSON, Run, result. Used for
 * the setup commands, whose parameters are nested objects that a row of text inputs cannot express.
 */
export function JsonCommandList({ isInIframe, commands, embedded }: JsonCommandListProps) {
  const { loading, responses, run } = useCommandRunner(isInIframe);
  const [params, setParams] = useState<Record<string, string>>(() =>
    Object.fromEntries(commands.map((command) => [command.key, command.sample])),
  );

  const list = commands.map((command) => (
    <CommandSection key={command.key} title={command.title}>
      <p className="section-description">{command.description}</p>
      {command.sample && (
        <div className="form-group">
          <div className="form-field">
            <label>Parameters (JSON):</label>
            <textarea
              value={params[command.key]}
              onChange={(e) => setParams((current) => ({ ...current, [command.key]: e.target.value }))}
              rows={Math.min(16, Math.max(3, params[command.key].split('\n').length))}
              spellCheck={false}
            />
          </div>
        </div>
      )}
      <button
        onClick={() => run(command.key, () => command.run(params[command.key]))}
        disabled={loading[command.key]}
        className="btn btn--primary"
      >
        {loading[command.key] ? 'Running...' : 'Run'}
      </button>
      <CommandResult text={responses[command.key]} />
    </CommandSection>
  ));

  return embedded ? <>{list}</> : <div className="section-content">{list}</div>;
}
