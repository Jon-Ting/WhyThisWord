# Project Brief — Why This Word

## Purpose

**Why This Word** is a quiet, scholarly reading companion for the Bible in its original languages. It is built around a single, precise question:

> _Why did the biblical author choose this particular word, and not a nearby alternative?_

Unlike traditional interlinears or dogmatic commentaries, the tool surfaces contrastive semantics—exploring the overlaps, distinctions, and rhetorical tilts between synonyms in Koine Greek and Biblical Hebrew. It maintains an academically hedged, non-dogmatic tone ("may suggest," "could imply," "often associated with") rather than asserting absolute authorial intent.

## Target Users

- Seminary students and biblical scholars studying original languages.
- Pastors preparing sermons who want lexical nuance without wading through full lexicons.
- Self-directed language learners exploring the Greek New Testament and Hebrew Old Testament.
- Anyone curious about the texture of the biblical text beneath the English translation.

## Current State

The application is a functional, interactive MVP with the following capabilities:

- **Full 66-book corpus metadata** (39 OT + 27 NT) with dynamic chapter-level JSON loading.
- **Interactive verse reader** with clickable tokens for both Greek (LTR) and Hebrew/Aramaic (RTL).
- **Word analysis panel** that opens on token selection, showing lexical data (lemma, transliteration, morphology, glosses, Louw-Nida domains, frequency).
- **AI-augmented semantic synthesis** via the Gemini API (`gemini-2.5-pro`/`flash`), generating contrastive neighbour analyses on-the-fly when no curated entry exists. Results are cached locally (`.cache/`) in development and intended for Cloudflare KV in production.
- **Curated mock analyses** for select high-frequency lemmas, supplemented by a **lexicon fallback** (Abbott-Smith / Strong's) and **Louw-Nida semantic domain** lookups.
- **Deep-linkable routing** via TanStack Router search parameters (`?w=token-id`), so any selected word is shareable via URL.
- **Passage range support** allowing users to read up to 10 consecutive chapters at once.
- **Visual cues**: words with curated or cached analyses receive a subtle dotted underline; all tokens remain clickable.
- **Dark/light mode** with a print-inspired aesthetic using GFS Didot and EB Garamond typography.

## Tech Stack

- **Framework:** TanStack Start (React, Router, Query, SSR)
- **Styling:** Tailwind CSS v4 (CSS-first), oklch-based theming, shadcn/ui Radix primitives
- **Build & Deploy:** Vite + Wrangler (Cloudflare Pages adapter)
- **Package Manager:** Bun (recommended), npm-compatible
- **Language:** TypeScript, ESM, Zod for validation
- **AI:** Google Gemini API for dynamic semantic synthesis
- **Data:** Static JSON chunks per chapter, loaded dynamically; Louw-Nida domain mappings; lexicon JSON

## Current Bottlenecks

1. **AI dependency & cost:** Real-time Gemini synthesis requires an API key and incurs latency/cost. Caching mitigates this, but cold-start misses are slow.
2. **Limited curated analyses:** Only a handful of lemmas have hand-written contrastive entries. Most analyses are AI-generated or basic lexicon fallbacks, which lack the depth of curated semantic neighbour matrices.
3. **Hebrew data pipeline gaps:** OT books are catalogued and some chapter data exists, but full Hebrew morphology decoding, transliteration, and Strong's lexicon integration are still being refined.
4. **No client-side search index:** Concordance searches (searching by Greek/Hebrew lemma across the whole Bible) currently have no pre-built index, making them impractical at scale.
5. **No user persistence:** Bookmarks, vocabulary lists, highlights, and notes are not yet implemented. All state is ephemeral or URL-bound.
6. **Bundle size concern:** Loading the entire OT corpus statically will significantly increase bundle/chunk size; dynamic imports are in place but need stress-testing.

## Next Concrete Steps

1. **Complete Hebrew ingestion pipeline:** Build `scripts/ingest-ot.ts` to parse MorphHB (BHS) text, decode Hebrew morphology tags, generate transliterations, and ingest a Hebrew Strong's lexicon into `lexicon.json`.
2. **Build static concordance index:** Create `scripts/build-index.ts` to generate a `search-index.json` at build time, mapping every lemma to its occurrences across all 66 books for instantaneous client-side searching.
3. **Reader customizer UI:** Implement a floating settings panel (`reader-customizer.tsx`) for Greek/Hebrew font size, English show/hide toggle, and interlinear mode—persisted to `localStorage`.
4. **Comparative workspace:** Build `compare-workspace.tsx` to let users select two arbitrary lemmas and view a side-by-side matrix of meaning, lexical distinctions, and biblical frequency.
5. **Auth & study persistence:** Add Firebase/Supabase auth and cloud-synced collections for bookmarks, highlights, and per-lemma notes.

## Long-Term Vision

A premium, cross-platform scholarly Bible reader where every word in the Greek New Testament and Hebrew Old Testament is explorable through the lens of contrastive semantics. Users will be able to seamlessly switch between original-language study, AI-powered nuance analysis, personal annotation, and advanced concordance search—all within a calm, typographically beautiful interface that respects the text.

## Risks

1. **AI hallucination / tone drift:** The Gemini synthesis must consistently return hedged, academic language and valid JSON schemas. Prompt drift or hallucinated semantic neighbours could mislead users.
2. **Corpus accuracy:** Errors in morphology parsing (especially Hebrew stems, states, and Aramaic sections in Daniel/Ezra) will propagate into the analysis panel and search index.
3. **Performance at scale:** Loading very large OT chapters (e.g., Psalms, Isaiah) or multi-chapter ranges may cause jank. The static search index must remain small enough for client-side use.
4. **API cost & availability:** Dependence on Gemini introduces a recurring cost and a single point of failure if rate limits change or the service is unavailable.
5. **RTL complexity:** Hebrew rendering with vowel points (niqqud), cantillation marks, and proper font fallback stacks is subtle and error-prone across browsers.

## What I Want AI Help With

- **Refining the Hebrew morphology decoder:** Translating MorphHB tags (e.g., `Hvpsma`) into human-readable summaries, handling stems (Qal, Piel, etc.), states (Construct/Absolute), and suffixes.
- **Optimizing AI prompts:** Tuning the Gemini prompt templates for both Greek and Hebrew to improve schema adherence, reduce latency, and maintain the required hedged scholarly tone.
- **Performance optimization:** Profiling and optimizing chapter loading, JSON chunk splitting, and search index size for the full OT corpus.
- **Implementing advanced UI features:** Building the comparative workspace, reader customizer, and concordance search UI with accessibility and mobile responsiveness.
- **Auth & persistence layer:** Setting up a modular auth interface and database schemas for bookmarks, highlights, and notes that work across Greek and Hebrew entries.
