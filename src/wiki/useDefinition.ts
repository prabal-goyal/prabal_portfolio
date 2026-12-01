import { useEffect, useState } from 'react';
import { findGlossaryEntry, glossaryDefinition, lookupDefinition, type Definition } from './lookup';

export type DefinitionState =
  | { status: 'loading' }
  | { status: 'found'; definition: Definition }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

interface ResolvedState {
  query: string;
  attempt: number;
  result: DefinitionState;
}

export function useDefinition(query: string): { state: DefinitionState; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [resolved, setResolved] = useState<ResolvedState | null>(null);
  const glossaryEntry = findGlossaryEntry(query);

  useEffect(() => {
    if (glossaryEntry) return;
    const controller = new AbortController();
    lookupDefinition(query, controller.signal)
      .then((definition) => {
        const result: DefinitionState = definition ? { status: 'found', definition } : { status: 'not-found' };
        setResolved({ query, attempt, result });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Unknown error';
        setResolved({ query, attempt, result: { status: 'error', message } });
      });
    return () => controller.abort();
  }, [query, attempt, glossaryEntry]);

  const retry = () => setAttempt((value) => value + 1);

  if (glossaryEntry) return { state: { status: 'found', definition: glossaryDefinition(glossaryEntry) }, retry };
  const isCurrent = resolved?.query === query && resolved.attempt === attempt;
  return { state: isCurrent ? resolved.result : { status: 'loading' }, retry };
}
