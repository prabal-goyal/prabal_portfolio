import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Reveal } from './Reveal';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-16">
      <Reveal>
        <h2 className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-muted uppercase">
          <ChevronRight size={14} className="text-accent opacity-60" aria-hidden="true" />
          {title}
        </h2>
      </Reveal>
      {children}
    </section>
  );
}
