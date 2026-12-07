# Old Testament Expansion — Data Status

The Hebrew/Aramaic corpus is ingested. This page records what the pipeline produced and what still needs fixing; cross-cutting work is planned in [implementation-plan.md](./implementation-plan.md).

## What shipped

- `scripts/ingest-ot.ts` parses MorphHB (BHS): Hebrew morphology decoding (stem, aspect, state, suffixes), rule-based transliteration with niqqud, Strong's enrichment, and Aramaic detection.
- `src/lib/corpus/data/books.json` lists 39 OT books with testament and language metadata; `src/lib/corpus/data/ot/` holds 929 chapter files.
- `src/lib/corpus/data/lexicon.json` includes Hebrew headwords (8,534 in Hebrew script, 7,903 with Strong's numbers).
- `src/lib/corpus/types.ts` is language-agnostic, so the reader, analysis panel, and AI prompt handle Hebrew and Aramaic without special cases.

## Known data gaps

1. **Empty glosses.** All 306,514 OT tokens have an empty `glosses` array, versus full coverage for the NT. This is why the search index has no Hebrew `byGloss` entries and why an OT interlinear cannot ship yet.
2. **Missing English.** 180 OT verses render `[English translation missing]`, versus two in the NT.
3. **Aramaic boundaries.** Daniel 2 parses as 46 Aramaic and 3 Hebrew verses; verify the split at 2:4b against the source.
4. **Morphology wording.** Summaries are generated mechanically; review construct chains and poetry (Psalms, prophets) before presenting them as scholarship.

## Remaining work

- Populate `glosses` during ingestion. The concordance index (`bun scripts/build-lemma-index.js`) keys on lemmas only, so a gloss-level index is still needed for Hebrew.
- Backfill the 180 missing English verses.
- Only then build the Hebrew interlinear and pronunciation features described in Phase 3 of the implementation plan.

## Technical constraints

- **Aramaic:** Daniel 2:4b–7:28 and parts of Ezra are Aramaic, not Hebrew. Language is detected during ingestion; do not treat those books as uniformly Hebrew.
- **Bundle size:** 929 OT chapter files load through dynamic imports in `src/lib/corpus/index.ts`; keep new data out of the eager path.
- **Fonts:** the stack is `"Noto Sans Hebrew", sans-serif`. SBL Hebrew is not bundled; adding it needs licence review and a self-hosted font file.
