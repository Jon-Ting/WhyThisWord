# Implementation Plan — Remaining Work

This is the single engineering plan for what is left to build. Phase status and design standards live in [roadmap.md](./roadmap.md); Old Testament data gaps live in [ot-plan.md](./ot-plan.md). Phase 2 is kept only as a short record of what already exists, so it is not rebuilt.

## Prerequisites

- `GEMINI_API_KEY` in `.env` locally and as a secret in Cloudflare Pages.
- KV namespace `WHY_THIS_WORD_CACHE` bound in `wrangler.jsonc`. With no binding, the cache layer writes `.cache/analyses/*.json` in development.

## Phase 2 — LLM synthesis and schema generalization (shipped)

- `src/lib/corpus/types.ts` — `CorpusToken`, `Language = "greek" | "hebrew" | "aramaic"`, `language` on `Verse` and `Passage`.
- `src/lib/analysis/gemini.ts` — language-aware "Biblical Languages scholar" prompt, structured JSON output via a Gemini response schema.
- `src/lib/analysis/cache.ts` — memory → KV → `.cache/analyses` fallback, keyed `analysis:{lemma}:{ref}`.
- `src/lib/analysis/server-functions.ts` — `getSemanticAnalysisServer`, guarded by the CSRF middleware in `src/start.ts`.
- `src/lib/corpus/index.ts` — `getWordAnalysis(lemma, context?: { ref; englishText; sourceText; language? }, options?: { disableAI? })`.
- `src/components/word-analysis-panel.tsx` — receives the verse, passes context, shows a loading state, and gates AI calls on `use-settings`.
- `src/lib/analysis/ai.ts` and `embeddings.ts` are unwired stubs that throw; remove them or wire them before adding new AI code paths.

Remaining work: none.

## Phase 3 — Reader UX (partly shipped)

Shipped: RTL direction per book language, Greek/Hebrew font switching in `verse-reader.tsx`, dotted underline for lemmas with curated analyses, selection synced to `?w=token-id`.

Remaining:

1. `src/components/reader-customizer.tsx` — floating panel with font-size control (CSS custom property), show/hide English, and an interlinear gloss toggle; persist through `use-settings` to `localStorage`.
2. `src/lib/audio/pronunciation-synth.ts` — Erasmian and Modern Greek output plus rule-based Hebrew.
3. `src/styles.css` — font-size variables and interlinear layout. The Hebrew stack is currently `"Noto Sans Hebrew", sans-serif`; adding SBL Hebrew requires a self-hosted file and licence review.
4. Underline gap: `hasCuratedAnalysis()` reads only `src/lib/corpus/mock/analyses.ts`, while `listWordsWithComparisons()` also includes `src/lib/corpus/data/analyses-seed.json`. Point both at one source so seeded lemmas are underlined too.

## Phase 4 — Search and compare (partly shipped)

Shipped: `scripts/ingest-ot.ts`, the lemma index builder (`scripts/build-lemma-index.js` after the static-corpus move), and the lemma browser in `src/routes/words.tsx`.

Remaining:

1. Wire `parseReference()` from `src/lib/corpus/index.ts` into the search input of `src/components/passage-picker.tsx`, which currently only browses dropdowns. Typed references link straight to the passage; lemma and gloss queries return concordance results.
2. `src/components/compare-workspace.tsx` — two-lemma comparison matrix (meaning and overlap, lexical distinctions, frequency, concordance snippets) built on `listWordsWithComparisons()`.
3. Index size: `public/corpus/index/lemma-refs.json` is ~13 MB, not the ~1.5 MB the original design assumed, so it cannot be loaded eagerly on the client. Split it into testament or first-letter chunks, or move lookups server-side. Gloss search also has no Hebrew coverage because OT tokens have empty `glosses` (see [ot-plan.md](./ot-plan.md)).

## Phase 5 — Accounts and study features (not started)

1. `src/lib/auth/index.ts` — `useAuth()`, `signInWithGoogle()`, `signOutUser()` behind a thin provider interface so Firebase or Supabase stays swappable.
2. `src/lib/auth/db-sync.ts` — schemas for bookmarks, vocabulary lists, highlights, and notes, keyed by token and reference and language-agnostic.
3. `src/components/verse-reader.tsx` — token-range selection with an annotation popover that syncs to the account.

## Verification

- `bun run build` must pass. `bunx tsc --noEmit` covers `src/` only, because `tsconfig.json` excludes `scripts/`; run script changes explicitly.
- `bun scripts/build-lemma-index.js` regenerates the index; confirm it covers 66 books.
- `bun scripts/verify-analysis.ts` runs the Greek-only analysis checks and has a live Gemini branch. It still passes `greekText` where the context expects `sourceText`; fix that while adding Hebrew cases.
- Manual checks: customizer, RTL and interlinear rendering, concordance search, and the compare workspace at 390×844 and 1440×1200.
