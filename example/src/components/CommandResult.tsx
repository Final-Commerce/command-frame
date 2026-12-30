import { JsonViewer } from './JsonViewer';

export function CommandResult({ response }: { response: string }) {
  if (!response) return null;
  return <JsonViewer data={response} title={response.startsWith('Error') ? 'Error' : 'Success'} />;
}
