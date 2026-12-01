import { createContext, useContext } from 'react';

export interface TrailItem {
  /** A glossary entry id or a raw word/phrase to look up. */
  query: string;
  label: string;
}

export interface WikiActions {
  /** Starts a new trail: used for words clicked on the page itself. */
  openFromPage: (query: string, label: string) => void;
  /** Extends the current trail: used for words clicked inside a definition. */
  openFromPanel: (query: string, label: string) => void;
  goTo: (index: number) => void;
  back: () => void;
  close: () => void;
}

export const WikiTrailContext = createContext<TrailItem[] | null>(null);
export const WikiActionsContext = createContext<WikiActions | null>(null);

export function useWikiTrail(): TrailItem[] {
  const trail = useContext(WikiTrailContext);
  if (trail === null) throw new Error('useWikiTrail must be used inside <WikiProvider>');
  return trail;
}

export function useWikiActions(): WikiActions {
  const actions = useContext(WikiActionsContext);
  if (actions === null) throw new Error('useWikiActions must be used inside <WikiProvider>');
  return actions;
}
