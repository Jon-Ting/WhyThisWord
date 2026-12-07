# Why This Word — Roadmap

**Why This Word** is a contrastive-semantics reader for the Bible in its original languages, built around one question:

> _Why did the biblical author choose this particular word, and not a nearby alternative?_

It explores the overlaps, distinctions, and rhetorical tilts between synonyms rather than asserting authorial intent. The tone is deliberately hedged ("may suggest," "often associated with," "could tilt").

For engineering detail on what remains, see [implementation-plan.md](./implementation-plan.md). Old Testament data gaps are tracked in [ot-plan.md](./ot-plan.md).

## Where the project stands

- **Corpus:** all 66 books are ingested — 27 NT books and 39 OT books from MorphHB/BHS, including the Aramaic sections of Daniel and Ezra. Chapters load lazily from `public/corpus/` as static assets.
- **Reader:** clickable tokens, selection synced to the URL (`?w=token-id`), Greek LTR and Hebrew RTL with per-language fonts, and passages of up to 10 consecutive chapters.
- **Analysis panel:** morphology, transliteration, glosses, Louw-Nida domains (NT), a lexicon fallback, curated contrastive neighbours for roughly two dozen lemmas, plus prepared seed entries and cached AI-generated neighbours.
- **Search:** `src/routes/words.tsx` browses the lemmas that have comparisons; a prebuilt concordance index lives at `public/corpus/index/lemma-refs.json`.
- **Not built yet:** reader customizer, pronunciation audio, two-lemma compare workspace, typed reference/concordance search, accounts and study persistence.

## Phases

| Phase | Scope                                                               | Status                                         |
| ----- | ------------------------------------------------------------------- | ---------------------------------------------- |
| 1     | Corpus ingestion, morphology decoding, lexicon and Louw-Nida lookup | Shipped                                        |
| 2     | LLM-augmented semantic synthesis with caching                       | Shipped                                        |
| 3     | Reader UX: visual cues, customizer, audio, RTL typography           | Partly shipped — customizer and audio missing  |
| 4     | Concordance index, smart search, compare workspace                  | Index shipped; search UI and workspace missing |
| 5     | Accounts, bookmarks, highlights, notes                              | Not started                                    |

## Design and accessibility standards

- Contrast ratio above 4.5:1 for body text in both themes, including the scholar accent.
- Every token reachable and announced for keyboard and screen-reader users; selected state exposed via `aria-pressed`.
- Mobile acceptance viewport 390×844, desktop 1440×1200; the analysis panel must stay usable as a bottom sheet.
- Every analysis states its provenance — curated, AI/cached, or lexicon — and AI output is never presented as certain authorial intent.
- Preserve the print-inspired identity: GFS Didot for Greek, EB Garamond for prose, Noto Sans Hebrew for Hebrew.
