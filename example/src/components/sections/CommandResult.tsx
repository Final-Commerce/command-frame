import { JsonViewer } from '../JsonViewer';

/** The JSON result or error text of one command, hidden until the command has run. */
export function CommandResult({ text }: { text: string | undefined }) {
  if (!text) return null;
  return <JsonViewer data={text} title={text.startsWith('Error') ? 'Error' : 'Success'} />;
}
