import type { ReactNode } from 'react';

/** Unstyled-underline link used for mailto: and tel: contacts. */
export function PlainLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="inline-flex cursor-pointer items-center gap-1 text-muted no-underline transition-colors duration-200 hover:text-ink">
      {children}
    </a>
  );
}
