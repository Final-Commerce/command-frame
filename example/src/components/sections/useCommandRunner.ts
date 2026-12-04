import { useState } from 'react';

/**
 * Runs commands by key and keeps each one's JSON result (or error text) for display, so a section
 * with many commands does not need a loading flag and a response string per command.
 */
export function useCommandRunner(isInIframe: boolean) {
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [responses, setResponses] = useState<Record<string, string>>({});

  const show = (key: string, text: string) => setResponses((current) => ({ ...current, [key]: text }));

  const run = async (key: string, call: () => Promise<unknown>) => {
    if (!isInIframe) {
      show(key, 'Error: Not running in iframe');
      return;
    }
    setLoading((current) => ({ ...current, [key]: true }));
    show(key, '');
    try {
      show(key, JSON.stringify(await call(), null, 2));
    } catch (error) {
      show(key, `Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading((current) => ({ ...current, [key]: false }));
    }
  };

  return { loading, responses, run };
}
