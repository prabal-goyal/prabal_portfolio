import { glossary, type GlossaryEntry } from './glossary';

export type Token =
  | { kind: 'text'; value: string }
  | { kind: 'word'; value: string }
  | { kind: 'term'; value: string; entryId: string };

const MIN_LOOKUP_LENGTH = 3;

// Function words have no useful definition; leaving them plain keeps the page calm.
const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'onto', 'over', 'under', 'than', 'then',
  'are', 'was', 'were', 'been', 'being', 'has', 'have', 'had', 'its', 'it’s', "it's", 'not', 'but', 'nor',
  'you', 'your', 'our', 'their', 'they', 'them', 'his', 'her', 'she', 'him', 'who', 'whom', 'which', 'what',
  'when', 'where', 'why', 'how', 'all', 'any', 'each', 'both', 'such', 'can', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'also', 'just', 'only', 'very', 'too', 'out', 'off', 'per', 'via',
  'own', 'now', 'there', 'here', 'these', 'those', 'one', 'two', 'about', 'after', 'before', 'through',
  'instead', 'while', 'every', 'some', 'more', 'most', 'other', 'same', 'does', 'did', 'done', 'get', 'gets',
]);

const WORD_PATTERN = /[A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z]/g;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildTermIndex(entries: GlossaryEntry[]) {
  const idByAlias = new Map<string, string>();
  for (const entry of entries) {
    for (const alias of entry.aliases) idByAlias.set(alias, entry.id);
  }
  // Longest aliases first, so "React Hook Form" wins over "React" at the same position.
  const aliases = [...idByAlias.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(
    `(?<![A-Za-z0-9])(?:${aliases.map(escapeRegExp).join('|')})(?![A-Za-z0-9])`,
    'g',
  );
  return { pattern, idByAlias };
}

const defaultIndex = buildTermIndex(glossary);

export function isLookupWord(word: string): boolean {
  return word.length >= MIN_LOOKUP_LENGTH && !STOP_WORDS.has(word.toLowerCase());
}

function splitWords(text: string, tokens: Token[]) {
  let cursor = 0;
  for (const match of text.matchAll(WORD_PATTERN)) {
    const start = match.index;
    const word = match[0];
    if (!isLookupWord(word)) continue;
    if (start > cursor) tokens.push({ kind: 'text', value: text.slice(cursor, start) });
    tokens.push({ kind: 'word', value: word });
    cursor = start + word.length;
  }
  if (cursor < text.length) tokens.push({ kind: 'text', value: text.slice(cursor) });
}

export function tokenize(text: string, index = defaultIndex): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;
  for (const match of text.matchAll(index.pattern)) {
    const start = match.index;
    const alias = match[0];
    const entryId = index.idByAlias.get(alias);
    if (!entryId) continue;
    splitWords(text.slice(cursor, start), tokens);
    tokens.push({ kind: 'term', value: alias, entryId });
    cursor = start + alias.length;
  }
  splitWords(text.slice(cursor), tokens);
  return mergeAdjacentText(tokens);
}

function mergeAdjacentText(tokens: Token[]): Token[] {
  const merged: Token[] = [];
  for (const token of tokens) {
    const previous = merged.at(-1);
    if (token.kind === 'text' && previous?.kind === 'text') {
      previous.value += token.value;
    } else {
      merged.push(token);
    }
  }
  return merged;
}
