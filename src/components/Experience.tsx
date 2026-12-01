import type { ExperienceEntry, Role } from '../content/profile';
import { WikiText } from '../wiki/WikiText';
import { Reveal } from './Reveal';
import { TagList } from './Tag';

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true" className="text-accent opacity-60">
            –
          </span>
          <span>
            <WikiText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function EntryBlock({ entry }: { entry: ExperienceEntry }) {
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-xs font-semibold tracking-wider text-accent uppercase opacity-80">{entry.label}</span>
        {entry.period && <span className="text-[11px] text-muted">{entry.period}</span>}
      </div>
      <p>
        <WikiText text={entry.summary} />
      </p>
      {entry.points && <BulletList items={entry.points} />}
      {entry.stack && (
        <div className="mt-3">
          <TagList labels={entry.stack} />
        </div>
      )}
    </div>
  );
}

export function RoleBlock({ role, delay }: { role: Role; delay: number }) {
  return (
    <Reveal delay={delay}>
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-sm font-bold text-ink">
            {role.title}{' '}
            <span className="font-normal text-muted">
              · <WikiText text={role.company} />
            </span>
          </h3>
          <span className="text-xs text-muted">{role.period}</span>
        </div>
        <div className="space-y-8 text-sm leading-relaxed text-body">
          {role.entries.map((entry) => (
            <EntryBlock key={entry.label} entry={entry} />
          ))}
        </div>
      </div>
    </Reveal>
  );
}
