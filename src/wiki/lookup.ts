import { glossary, type GlossaryEntry } from './glossary';

export type DefinitionSource = 'glossary' | 'wikipedia' | 'wiktionary';

export interface Definition {
  title: string;
  /** Plain text only. Paragraphs are separated by "\n". */
  text: string;
  source: DefinitionSource;
  url?: string;
}

type Fetcher = typeof fetch;

const MAX_WIKTIONARY_SENSES = 2;

const entriesById = new Map(glossary.map((entry) => [entry.id, entry]));
const entriesByLowerAlias = new Map<string, GlossaryEntry>();
for (const entry of glossary) {
  entriesByLowerAlias.set(entry.title.toLowerCase(), entry);
  for (const alias of entry.aliases) entriesByLowerAlias.set(alias.toLowerCase(), entry);
}

export function findGlossaryEntry(query: string): GlossaryEntry | undefined {
  return entriesById.get(query) ?? entriesByLowerAlias.get(query.trim().toLowerCase());
}

export function glossaryDefinition(entry: GlossaryEntry): Definition {
  return { title: entry.title, text: entry.text, source: 'glossary', url: entry.url };
}

/** Strips surrounding punctuation and a trailing possessive so "agent’s," looks up "agent". */
export function normalizeQuery(raw: string): string {
  return raw
    .trim()
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9+#]+$/g, '')
    .replace(/['’]s$/i, '')
    .replace(/\s+/g, ' ');
}

function stripHtml(html: string): string {
  // DOMParser builds an inert document: scripts don't run and nothing is attached to the page.
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

class LookupError extends Error {}

async function fetchJson(url: string, fetcher: Fetcher, signal?: AbortSignal): Promise<unknown | null> {
  const response = await fetcher(url, { signal, headers: { Accept: 'application/json' } });
  if (response.status === 404) return null;
  if (!response.ok) throw new LookupError(`Request failed with status ${response.status}`);
  return response.json();
}

export async function fetchWikipedia(query: string, fetcher: Fetcher, signal?: AbortSignal): Promise<Definition | null> {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}?redirect=true`;
  const data = await fetchJson(url, fetcher, signal);
  if (!isRecord(data) || data.type !== 'standard') return null;
  const extract = typeof data.extract === 'string' ? data.extract.trim() : '';
  if (!extract) return null;

  const contentUrls = isRecord(data.content_urls) ? data.content_urls : undefined;
  const desktop = contentUrls && isRecord(contentUrls.desktop) ? contentUrls.desktop : undefined;
  const pageUrl = desktop && typeof desktop.page === 'string' ? desktop.page : undefined;
  const title = typeof data.title === 'string' ? data.title : query;
  return { title, text: extract, source: 'wikipedia', url: pageUrl };
}

export async function fetchWiktionary(query: string, fetcher: Fetcher, signal?: AbortSignal): Promise<Definition | null> {
  const word = query.toLowerCase();
  const url = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`;
  const data = await fetchJson(url, fetcher, signal);
  if (!isRecord(data) || !Array.isArray(data.en)) return null;

  const senses: string[] = [];
  for (const usage of data.en) {
    if (senses.length >= MAX_WIKTIONARY_SENSES) break;
    if (!isRecord(usage) || !Array.isArray(usage.definitions)) continue;
    const partOfSpeech = typeof usage.partOfSpeech === 'string' ? usage.partOfSpeech.toLowerCase() : '';
    const first = usage.definitions.find(
      (sense): sense is { definition: string } => isRecord(sense) && typeof sense.definition === 'string' && stripHtml(sense.definition) !== '',
    );
    if (!first) continue;
    const text = stripHtml(first.definition);
    senses.push(partOfSpeech ? `(${partOfSpeech}) ${text}` : text);
  }
  if (senses.length === 0) return null;
  return {
    title: word,
    text: senses.join('\n'),
    source: 'wiktionary',
    url: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}`,
  };
}

/**
 * Capitalized words and phrases are usually names or concepts, which encyclopedia pages explain best.
 * Ordinary lowercase words get a dictionary meaning first.
 */
function sourceOrder(query: string) {
  const looksLikeName = /^[A-Z0-9]/.test(query) || query.includes(' ');
  return looksLikeName ? [fetchWikipedia, fetchWiktionary] : [fetchWiktionary, fetchWikipedia];
}

const cache = new Map<string, Definition | null>();

export function clearLookupCache() {
  cache.clear();
}

/**
 * Resolves a definition from the glossary, then Wikipedia and Wiktionary.
 * Returns null when no source has one. Throws when no source answered and at least one failed,
 * so the UI can offer a retry instead of claiming the word has no meaning.
 */
export async function lookupDefinition(rawQuery: string, signal?: AbortSignal, fetcher: Fetcher = fetch): Promise<Definition | null> {
  const query = normalizeQuery(rawQuery);
  if (!query) return null;

  const entry = findGlossaryEntry(rawQuery) ?? findGlossaryEntry(query);
  if (entry) return glossaryDefinition(entry);

  const cacheKey = query.toLowerCase();
  if (cache.has(cacheKey)) return cache.get(cacheKey) ?? null;

  let firstError: unknown;
  for (const source of sourceOrder(query)) {
    try {
      const definition = await source(query, fetcher, signal);
      if (definition) {
        cache.set(cacheKey, definition);
        return definition;
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      firstError ??= error;
    }
  }

  if (firstError) throw firstError;
  cache.set(cacheKey, null);
  return null;
}
