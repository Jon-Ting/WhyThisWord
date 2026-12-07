# Developer Onboarding

**Why This Word** is a quiet, scholarly reading companion for the Bible in its original languages. Instead of interlinear decoding or dogmatic commentary, it asks one question: **why did the author choose this word, and not a nearby alternative?**

Two habits guide contributions:

- **Contrastive semantics.** Value comes from the nuance between synonyms, not from a single gloss.
- **Hedged tone.** Use "may suggest," "often associated with," "could tilt" — never "this proves."

## Stack

- **Framework:** TanStack Start (React, Router, Query, SSR)
- **Styling:** Tailwind CSS v4, CSS-first configuration in `src/styles.css`
- **UI:** Radix primitives via shadcn/ui, Lucide icons
- **Data:** static JSON chapter chunks loaded dynamically, plus a prebuilt search index
- **AI:** Gemini through a TanStack Start server function, cached in KV or `.cache/`
- **Build:** Vite + Wrangler (Cloudflare Pages); Bun recommended, npm compatible

## Setup

```bash
bun install
bun dev
```

Open [http://localhost:8080](http://localhost:8080). The port is pinned by `@lovable.dev/vite-tanstack-config`; it is not 3000.

Before a PR:

```bash
npm run lint
npm run format
```

Optional local data tasks: `bun scripts/build-lemma-index.js` rebuilds the concordance index in `public/corpus/index/`, `bun scripts/validate-lexical-data.js` checks lexicon integrity, `bun scripts/verify-analysis.ts` exercises the generation schema (needs `GEMINI_API_KEY`).

## Repository map

- `src/components/` — `verse-reader.tsx` (token rendering, RTL), `word-analysis-panel.tsx` (lexical and contrastive panel), `passage-picker.tsx` and `bcv-selector.tsx` (navigation), `site-chrome.tsx`, and `ui/` primitives.
- `src/hooks/` — `use-settings.tsx` (AI toggle and reader prefs), `use-recent-passages.tsx`, `use-mobile.tsx`.
- `src/lib/corpus/` — `types.ts` (data contracts), `index.ts` (lookup, `getWordAnalysis`, `parseReference`, comparison list), `data/` (the small synchronous indexes: `books.json`, `analyses-seed.json`, `louw-nida-domains.json`) and `mock/` (curated analyses, anchors, sample passages). Chapter JSON, `lexicon.json` and the concordance index are served from `public/corpus/`.
- `src/lib/analysis/` — `gemini.ts`, `cache.ts`, `server-functions.ts`; `ai.ts` and `embeddings.ts` are unwired stubs.
- `src/routes/` — `index`, `reader.$ref`, `words`, `about`, `__root`.
- `src/server.ts`, `src/start.ts`, `src/router.tsx` — entry points and middleware.
- `scripts/` — ingest, index, and validation tooling. Scripts are outside `tsconfig.json`, so type errors there are not caught by `tsc`.

## Data model

Defined in `src/lib/corpus/types.ts`:

- `CorpusToken` — a word with surface form, lemma, morphology, transliteration, and glosses.
- `Verse` — ordered tokens plus matching English text.
- `Passage` — a verse range with book and `language` (`greek`, `hebrew`, `aramaic`).
- `WordAnalysis` — contrastive neighbours (overlap, distinction, usage, implications) plus usage examples.

The full 66-book text is present. Curated analyses cover only a few dozen lemmas; everything else falls back to the lexicon, Louw-Nida domains, or cached AI synthesis.

## Conventions

Follow [AGENTS.md](../AGENTS.md) for commands and dependency caveats (in particular: do not add a global `zod` override, and upgrade the three TanStack packages together). Prefer small edits, and do not restyle the print-inspired identity without approval.

## Where to go next

- [roadmap.md](./roadmap.md) — phase status and design standards.
- [implementation-plan.md](./implementation-plan.md) — technical plan for what is left to build.
- [ot-plan.md](./ot-plan.md) — Old Testament data gaps.
- [project-brief.md](./project-brief.md) — product context and risks.

A good first task is anything from the remaining list in the implementation plan; confirm the exact scope before starting.
