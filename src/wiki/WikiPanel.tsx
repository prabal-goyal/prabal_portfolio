import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { ExternalLink } from '../components/ExternalLink';
import { useWikiActions, useWikiTrail, type TrailItem } from './context';
import { normalizeQuery, type DefinitionSource } from './lookup';
import { useDefinition } from './useDefinition';
import { WikiText } from './WikiText';

const SOURCE_LABELS: Record<DefinitionSource, string> = {
  glossary: 'From my notes',
  wikipedia: 'From Wikipedia',
  wiktionary: 'From Wiktionary',
};

export function WikiPanel() {
  const trail = useWikiTrail();
  const { close } = useWikiActions();
  const current = trail.at(-1);
  const isOpen = current !== undefined;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close]);

  if (!current) return null;

  return (
    <aside
      aria-label="Wiki"
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[55vh] flex-col border-t border-line bg-paper font-mono text-ink shadow-[0_-8px_30px_rgba(45,38,32,0.08)] min-[1440px]:inset-x-auto min-[1440px]:top-28 min-[1440px]:right-8 min-[1440px]:bottom-auto min-[1440px]:max-h-[calc(100vh-9rem)] min-[1440px]:w-[340px] min-[1440px]:rounded-sm min-[1440px]:border min-[1440px]:shadow-[0_8px_30px_rgba(45,38,32,0.08)]"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-muted uppercase">
          <BookOpen size={14} className="text-accent" aria-hidden="true" />
          Wiki
        </span>
        <button
          type="button"
          onClick={close}
          aria-label="Close wiki"
          className="rounded-sm p-1 text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X size={16} />
        </button>
      </div>

      <WikiSearch />
      <WikiTrail trail={trail} />

      <div key={`${trail.length}-${current.query}`} className="overflow-y-auto px-5 pt-2 pb-5" aria-live="polite">
        <DefinitionView item={current} />
      </div>
    </aside>
  );
}

function WikiSearch() {
  const { openFromPanel } = useWikiActions();
  const [value, setValue] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = normalizeQuery(value);
    if (!query) return;
    openFromPanel(query, query);
    setValue('');
  };

  return (
    <form onSubmit={onSubmit} role="search" className="flex items-center gap-2 border-b border-line px-5 py-2">
      <label htmlFor="wiki-search" className="sr-only">
        Look up a word
      </label>
      <input
        id="wiki-search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Look up any word…"
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent py-1 text-xs text-ink placeholder:text-muted focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="rounded-sm p-1 text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Search size={14} />
      </button>
    </form>
  );
}

function WikiTrail({ trail }: { trail: TrailItem[] }) {
  const { goTo } = useWikiActions();
  if (trail.length < 2) return null;

  return (
    <nav aria-label="Wiki trail" className="px-5 pt-3">
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[11px] text-muted">
        {trail.map((item, index) => {
          const isLast = index === trail.length - 1;
          return (
            <li key={`${index}-${item.query}`} className="flex items-center gap-1">
              {isLast ? (
                <span aria-current="page" className="font-semibold text-accent">
                  {item.label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  className="underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
                >
                  {item.label}
                </button>
              )}
              {!isLast && <span aria-hidden="true">›</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function DefinitionView({ item }: { item: TrailItem }) {
  const { state, retry } = useDefinition(item.query);

  if (state.status === 'loading') {
    return <p className="pt-2 text-xs text-muted">Looking up “{item.label}”…</p>;
  }

  if (state.status === 'not-found') {
    return (
      <p className="pt-2 text-xs leading-relaxed text-body">
        No definition found for “{item.label}”. Try a related word, or search above.
      </p>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="pt-2 text-xs leading-relaxed text-body">
        <p>Couldn’t reach Wikipedia or Wiktionary to define “{item.label}”.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-2 underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
        >
          Try again
        </button>
      </div>
    );
  }

  const { definition } = state;
  return (
    <article className="pt-2">
      <h3 className="text-sm font-bold text-ink">{definition.title}</h3>
      <p className="mt-1 mb-3 text-[10px] tracking-wider text-muted uppercase">{SOURCE_LABELS[definition.source]}</p>
      <div className="space-y-3 text-sm leading-relaxed text-body">
        {definition.text.split('\n').map((paragraph, index) => (
          <p key={index}>
            <WikiText text={paragraph} variant="panel" />
          </p>
        ))}
      </div>
      {definition.url && (
        <div className="mt-4 text-xs">
          <ExternalLink href={definition.url}>Read more</ExternalLink>
        </div>
      )}
      <p className="mt-4 text-[11px] text-muted">Click any word in this definition to keep going.</p>
    </article>
  );
}
