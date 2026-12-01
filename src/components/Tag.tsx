import { useWikiActions } from '../wiki/context';
import { findGlossaryEntry } from '../wiki/lookup';

const STAGGER_MS = 30;

/** A tech chip; clicking it opens that technology in the wiki. */
export function Tag({ label, index = 0 }: { label: string; index?: number }) {
  const { openFromPage } = useWikiActions();
  const entry = findGlossaryEntry(label);

  return (
    <button
      type="button"
      onClick={() => openFromPage(entry?.id ?? label, entry?.title ?? label)}
      aria-label={`Define ${label}`}
      // Stagger is computed from the chip's position, so it has to be an inline style.
      style={{ transitionDelay: `${index * STAGGER_MS}ms` }}
      className="cursor-help rounded-sm border border-line bg-chip px-2 py-1 text-[11px] tracking-wide text-muted transition-all duration-200 hover:border-accent hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
    >
      {label}
    </button>
  );
}

export function TagList({ labels }: { labels: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {labels.map((label, index) => (
        <Tag key={label} label={label} index={index} />
      ))}
    </div>
  );
}
