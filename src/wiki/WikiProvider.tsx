import { useMemo, useState, type ReactNode } from 'react';
import { WikiActionsContext, WikiTrailContext, type TrailItem, type WikiActions } from './context';

// Keeps the breadcrumb readable and memory bounded on very long rabbit holes.
const MAX_TRAIL_LENGTH = 30;

export function WikiProvider({ children }: { children: ReactNode }) {
  const [trail, setTrail] = useState<TrailItem[]>([]);

  // Actions live in their own context with a stable identity, so the hundreds of clickable
  // words on the page don't re-render every time the trail changes.
  const actions = useMemo<WikiActions>(
    () => ({
      openFromPage: (query, label) => setTrail([{ query, label }]),
      openFromPanel: (query, label) =>
        setTrail((current) => {
          if (current.at(-1)?.query === query) return current;
          return [...current, { query, label }].slice(-MAX_TRAIL_LENGTH);
        }),
      goTo: (index) => setTrail((current) => current.slice(0, index + 1)),
      back: () => setTrail((current) => current.slice(0, -1)),
      close: () => setTrail([]),
    }),
    [],
  );

  return (
    <WikiActionsContext.Provider value={actions}>
      <WikiTrailContext.Provider value={trail}>{children}</WikiTrailContext.Provider>
    </WikiActionsContext.Provider>
  );
}
