import { describe, expect, it } from 'vitest';
import { glossary } from './glossary';
import { buildTermIndex, tokenize } from './tokenize';

const index = buildTermIndex([
  { id: 'react', title: 'React', aliases: ['React'], text: '' },
  { id: 'rhf', title: 'React Hook Form', aliases: ['React Hook Form'], text: '' },
  { id: 'next', title: 'Next.js', aliases: ['Next.js'], text: '' },
]);

describe('tokenize', () => {
  it('round-trips the original text', () => {
    const text = 'Built with React Hook Form, Next.js and 25+ screens — fast.';
    expect(tokenize(text, index).map((t) => t.value).join('')).toBe(text);
  });

  it('prefers the longest glossary alias', () => {
    const terms = tokenize('Uses React Hook Form and React.', index).filter((t) => t.kind === 'term');
    expect(terms).toEqual([
      { kind: 'term', value: 'React Hook Form', entryId: 'rhf' },
      { kind: 'term', value: 'React', entryId: 'react' },
    ]);
  });

  it('matches aliases containing punctuation', () => {
    expect(tokenize('on Next.js today', index)).toContainEqual({ kind: 'term', value: 'Next.js', entryId: 'next' });
  });

  it('does not match an alias inside a longer word', () => {
    expect(tokenize('Reactive systems', index).some((t) => t.kind === 'term')).toBe(false);
  });

  it('is case-sensitive so ordinary words are not mistaken for products', () => {
    expect(tokenize('they react quickly', index).some((t) => t.kind === 'term')).toBe(false);
  });

  it('makes content words clickable and leaves stop words and numbers as text', () => {
    const words = tokenize('The agent fixed 53 calls for the team', index)
      .filter((t) => t.kind === 'word')
      .map((t) => t.value);
    expect(words).toEqual(['agent', 'fixed', 'calls', 'team']);
  });

  it('builds an index for the real glossary without duplicate-alias conflicts', () => {
    const aliases = glossary.flatMap((entry) => entry.aliases);
    expect(new Set(aliases).size).toBe(aliases.length);
    expect(tokenize('ONGC used GraphQL with RBAC.').filter((t) => t.kind === 'term')).toHaveLength(3);
  });
});
