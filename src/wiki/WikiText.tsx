import { Fragment } from 'react';
import { findGlossaryEntry } from './lookup';
import { tokenize } from './tokenize';
import { useWikiActions } from './context';

interface WikiTextProps {
  text: string;
  /** "page" starts a new trail; "panel" extends the current one. */
  variant?: 'page' | 'panel';
}

function hasTextSelection(): boolean {
  return (window.getSelection()?.toString() ?? '').trim().length > 0;
}

export function WikiText({ text, variant = 'page' }: WikiTextProps) {
  const { openFromPage, openFromPanel } = useWikiActions();
  const open = variant === 'page' ? openFromPage : openFromPanel;

  return (
    <>
      {tokenize(text).map((token, index) => {
        if (token.kind === 'text') return <Fragment key={index}>{token.value}</Fragment>;

        if (token.kind === 'term') {
          const label = findGlossaryEntry(token.entryId)?.title ?? token.value;
          return (
            <button
              key={index}
              type="button"
              onClick={() => open(token.entryId, label)}
              aria-label={`Define ${label}`}
              className="cursor-help underline decoration-accent/60 decoration-dotted underline-offset-4 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              {token.value}
            </button>
          );
        }

        // Plain words stay out of the tab order (there are hundreds); keyboard users use the wiki search box.
        return (
          <span
            key={index}
            onClick={() => {
              if (!hasTextSelection()) open(token.value, token.value);
            }}
            className="cursor-help rounded-sm transition-colors hover:bg-accent-soft"
          >
            {token.value}
          </span>
        );
      })}
    </>
  );
}
