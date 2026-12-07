# Project Brief — Why This Word

## Purpose

**Why This Word** is a quiet, scholarly reading companion for the Bible in its original languages. It is built around a single, precise question:

> _Why did the biblical author choose this particular word, and not a nearby alternative?_

Unlike interlinears or dogmatic commentaries, the tool surfaces contrastive semantics — the overlaps, distinctions, and rhetorical tilts between synonyms in Koine Greek and Biblical Hebrew — in an academically hedged tone ("may suggest," "could imply," "often associated with").

## Target users

- Seminary students and biblical scholars working in the original languages.
- Pastors preparing sermons who want lexical nuance without wading through a full lexicon.
- Self-directed learners exploring the Greek New Testament and Hebrew Bible.
- Anyone curious about the texture of the text beneath the English translation.

## Current capabilities

- Full 66-book corpus (39 OT + 27 NT) with chapter-level dynamic loading; OT includes Aramaic sections.
- Interactive reader with clickable tokens for Greek (LTR) and Hebrew/Aramaic (RTL), each with its own font.
- Analysis panel showing lemma, transliteration, morphology, glosses, Louw-Nida domains, and frequency for both testaments.
- AI synthesis via Gemini when no curated entry exists, cached per lemma and verse in Cloudflare KV with a local `.cache/` fallback.
- Curated contrastive neighbours for a few dozen lemmas, supplemented by seed analyses, a Strong's-derived lexicon fallback, and Louw-Nida domain lookups.
- Deep-linkable routing (`?w=token-id`) and passages of up to 10 consecutive chapters.
- Dotted underline for lemmas that have a curated analysis; every lemma token remains clickable.

## Tech stack

- **Framework:** TanStack Start (React, Router, Query, SSR)
- **Styling:** Tailwind CSS v4 (CSS-first), oklch theming, shadcn/ui Radix primitives
- **Build and deploy:** Vite + Wrangler (Cloudflare Pages)
- **Language:** TypeScript, ESM, Zod for route search-param validation
- **AI:** Google Gemini
- **Data:** static JSON chapters and `lexicon.json` under `public/corpus/`, the `lemma-refs.json` concordance index, Louw-Nida domain data

## Bottlenecks

1. **AI cost and latency.** Real-time synthesis needs an API key and adds cold-start latency; caching mitigates repeats only.
2. **Thin curated coverage.** Most analyses are AI-generated or lexicon fallbacks, which lack the depth of hand-written neighbour matrices.
3. **Hebrew data gaps.** Glosses are empty for every OT token and 180 OT verses lack English text, so Hebrew concordance-by-gloss and interlinear work are blocked. See [ot-plan.md](./ot-plan.md).
4. **Search index size.** The prebuilt index is about 13 MB, too large to load eagerly; it needs chunking or server-side lookup.
5. **No user persistence.** Bookmarks, vocabulary lists, highlights, and notes do not exist; all state is in the URL or local storage.
6. **Bundle growth.** Chapter data is imported dynamically per chapter, but total corpus size keeps rising.

## Risks

1. **AI hallucination and tone drift.** Generated neighbours can be wrong or slip out of the hedged register; output must stay schema-valid and labelled by provenance.
2. **Corpus accuracy.** Morphology errors — especially Hebrew stems, states, and Aramaic partitions — propagate into the panel and the index.
3. **Performance at scale.** Large chapters (Psalms, Isaiah) and multi-chapter ranges can cause jank on mobile.
4. **API dependency.** Gemini is a recurring cost and a single point of failure.
5. **RTL complexity.** Niqqud, cantillation, and font fallback behave differently across browsers.

## Where work is tracked

Remaining engineering work, phase status, and verification steps are maintained in [implementation-plan.md](./implementation-plan.md) and [roadmap.md](./roadmap.md), not duplicated here.

## Long-term vision

A premium, cross-platform scholarly reader where every word in either testament is explorable through contrastive semantics — moving between original-language study, AI-assisted nuance, personal annotation, and concordance search inside one calm, typographically careful interface.
