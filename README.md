# Prabal Goyal — Portfolio

Live: https://prabal-portfolio-pi.vercel.app

A single-page portfolio with an "infinite wiki": click any word on the page to see what it means. Definitions open beside the page (or as a bottom sheet on small screens), and every word in a definition is clickable too, with a breadcrumb trail back.

## How the wiki resolves a word

1. **Glossary** (`src/wiki/glossary.ts`): my own notes for the clients, tools and concepts on the page. Glossary terms get a dotted underline.
2. **Wikipedia** summary API, tried first for capitalized words and phrases.
3. **Wiktionary** definition API, tried first for ordinary lowercase words.

Both public APIs need no key and allow browser requests. Responses are cached in memory, and HTML from Wiktionary is reduced to plain text before rendering.

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4, Vitest.

## Scripts

```bash
pnpm install
pnpm dev        # local dev server
pnpm test       # unit tests (tokenizer, lookup fallbacks)
pnpm lint
pnpm typecheck
pnpm build      # outputs dist/
```

## Editing content

All text lives in `src/content/profile.ts`. To give a new term its own definition, add an entry to `src/wiki/glossary.ts` (aliases are case-sensitive).
