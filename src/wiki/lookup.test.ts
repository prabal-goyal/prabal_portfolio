// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearLookupCache, lookupDefinition, normalizeQuery } from './lookup';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

const wikipediaHit = {
  type: 'standard',
  title: 'Workflow',
  extract: 'A workflow is a pattern of activity.',
  content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Workflow' } },
};

const wiktionaryHit = {
  en: [
    { partOfSpeech: 'Noun', definitions: [{ definition: '<b>A</b> person who acts <script>alert(1)</script>for another.' }] },
    { partOfSpeech: 'Verb', definitions: [{ definition: '' }, { definition: 'To act as an agent.' }] },
  ],
};

describe('normalizeQuery', () => {
  it('strips surrounding punctuation and possessives', () => {
    expect(normalizeQuery('“agent’s,”')).toBe('agent');
    expect(normalizeQuery('calls.')).toBe('calls');
  });
});

describe('lookupDefinition', () => {
  beforeEach(() => clearLookupCache());

  it('answers glossary terms without touching the network', async () => {
    const fetcher = vi.fn<typeof fetch>();
    const definition = await lookupDefinition('rbac', undefined, fetcher);
    expect(definition?.source).toBe('glossary');
    expect(definition?.title).toBe('RBAC');
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('tries the dictionary first for lowercase words and strips HTML', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse(wiktionaryHit));
    const definition = await lookupDefinition('agent', undefined, fetcher);
    expect(fetcher.mock.calls[0]?.[0]).toContain('wiktionary.org');
    expect(definition).toMatchObject({ source: 'wiktionary', title: 'agent' });
    expect(definition?.text).toBe('(noun) A person who acts alert(1)for another.\n(verb) To act as an agent.');
    expect(definition?.text).not.toContain('<');
  });

  it('tries Wikipedia first for capitalized words', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse(wikipediaHit));
    const definition = await lookupDefinition('Workflow', undefined, fetcher);
    expect(fetcher.mock.calls[0]?.[0]).toContain('wikipedia.org');
    expect(definition).toMatchObject({ source: 'wikipedia', url: 'https://en.wikipedia.org/wiki/Workflow' });
  });

  it('falls back when the first source has nothing (disambiguation page)', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ type: 'disambiguation', extract: 'May refer to' }))
      .mockResolvedValueOnce(jsonResponse(wiktionaryHit));
    const definition = await lookupDefinition('Agent', undefined, fetcher);
    expect(definition?.source).toBe('wiktionary');
  });

  it('returns null and caches it when no source has a definition', async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => jsonResponse({}, 404));
    expect(await lookupDefinition('zzqx', undefined, fetcher)).toBeNull();
    expect(await lookupDefinition('zzqx', undefined, fetcher)).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('throws when nothing was found and a source failed, so the UI can offer a retry', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse({}, 404));
    await expect(lookupDefinition('pipeline', undefined, fetcher)).rejects.toThrow('Failed to fetch');
  });

  it('uses the second source when the first one errors', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({}, 503))
      .mockResolvedValueOnce(jsonResponse(wikipediaHit));
    const definition = await lookupDefinition('workflow', undefined, fetcher);
    expect(definition?.source).toBe('wikipedia');
  });
});
