import { useState } from 'react';

/** Loading flag + last response for one command button. */
export function useCommandRunner(isInIframe: boolean) {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string>('');

  const run = async (call: () => Promise<unknown>) => {
    if (!isInIframe) {
      setResponse('Error: Not running in iframe');
      return;
    }
    setLoading(true);
    setResponse('');
    try {
      const result = await call();
      setResponse(JSON.stringify(result, null, 2));
    } catch (error) {
      setResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return { loading, response, setResponse, run };
}
