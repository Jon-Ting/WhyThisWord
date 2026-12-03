import type { UsageExample, Verse } from "./types";
import booksIndex from "./data/books.json";

/* ------------------------------------------------------------------ */
// Lazy-loaded lemma search index
/* ------------------------------------------------------------------ */

interface IndexEntry {
  l: string;
  t: string;
  lang: string;
  count: number;
  occ: Array<{ b: string; c: number; v: number[] }>;
  glosses: string[];
  s?: string;
}

interface SearchIndex {
  byLemma: Record<string, IndexEntry>;
}

let indexCache: SearchIndex | null = null;
let indexLoadAttempted = false;

async function loadIndex(): Promise<SearchIndex | null> {
  if (indexCache) return indexCache;
  if (indexLoadAttempted) return null;
  indexLoadAttempted = true;

  try {
    const mod = await import("./data/lemma-search-index.json");
    const data = (mod.default || mod) as SearchIndex;
    indexCache = data;
    return data;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
// Helpers
/* ------------------------------------------------------------------ */

function parseVerseNumber(ref: string): number {
  const match = ref.match(/:(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
}

function buildExample(verse: Verse, normalizedLemma: string): UsageExample {
  const originalSnippet = verse.tokens.map((t) => t.surface + (t.punctuationAfter ?? "")).join(" ");

  return {
    ref: verse.ref,
    englishSnippet: verse.englishText,
    originalSnippet,
    highlightLemma: normalizedLemma,
    note: "Corpus example",
  };
}

/* ------------------------------------------------------------------ */
// Fast index-based lookup
/* ------------------------------------------------------------------ */

async function findExamplesViaIndex(
  normalizedLemma: string,
  limit: number,
  excludeRef?: string,
): Promise<UsageExample[]> {
  const examples: UsageExample[] = [];
  const index = await loadIndex();
  if (!index) return examples;

  const entry = index.byLemma[normalizedLemma];
  if (!entry?.occ) return examples;

  // Build a set of verse numbers to look for per chapter
  const chapterMap = new Map<string, Set<number>>();
  for (const group of entry.occ) {
    const key = `${group.b}:${group.c}`;
    let verseSet = chapterMap.get(key);
    if (!verseSet) {
      verseSet = new Set(group.v);
      chapterMap.set(key, verseSet);
    } else {
      for (const v of group.v) verseSet.add(v);
    }
  }

  // Resolve book metadata and folder for each chapter
  const chapterLoads: Array<{
    key: string;
    bookId: string;
    chapter: number;
    folder: string;
    verseSet: Set<number>;
  }> = [];

  for (const [key, verseSet] of chapterMap) {
    const [bookId, chapterStr] = key.split(":");
    const book = (booksIndex as Array<{ id: string; testament: string }>).find(
      (b) => b.id === bookId,
    );
    if (!book) continue;
    chapterLoads.push({
      key,
      bookId,
      chapter: parseInt(chapterStr, 10),
      folder: book.testament.toLowerCase(),
      verseSet,
    });
  }

  // Load all required chapters in parallel
  const loadedChapters = await Promise.all(
    chapterLoads.map(async ({ bookId, chapter, folder, verseSet, key }) => {
      try {
        const chapterData = await import(`./data/${folder}/${bookId}/${chapter}.json`).then(
          (m) => m.default || m,
        );
        return { key, verseSet, verses: chapterData.verses as Verse[] };
      } catch (err) {
        console.warn(`Concordance: Failed to load chapter ${bookId} ${chapter}`, err);
        return null;
      }
    }),
  );

  // Scan loaded verses in canonical order
  const availableChapters = loadedChapters.filter(
    (chapter): chapter is NonNullable<typeof chapter> => chapter !== null,
  );

  for (const { verseSet, verses } of availableChapters) {
    if (examples.length >= limit) break;

    for (const verse of verses) {
      if (examples.length >= limit) break;
      if (excludeRef && verse.ref === excludeRef) continue;

      const verseNum = parseVerseNumber(verse.ref);
      if (!verseSet.has(verseNum)) continue;

      const hasLemma = verse.tokens.some((t) => t.lemma.normalize("NFC") === normalizedLemma);
      if (!hasLemma) continue;

      examples.push(buildExample(verse, normalizedLemma));
    }
  }

  return examples;
}

/* ------------------------------------------------------------------ */
// Legacy brute-force scan (fallback)
/* ------------------------------------------------------------------ */

async function findExamplesViaBruteForce(
  normalizedLemma: string,
  limit: number,
  excludeRef?: string,
): Promise<UsageExample[]> {
  const examples: UsageExample[] = [];

  for (const book of booksIndex) {
    if (examples.length >= limit) break;

    const folder = book.testament.toLowerCase();

    for (let c = 1; c <= book.chaptersCount; c++) {
      if (examples.length >= limit) break;

      try {
        const chapterData = await import(`./data/${folder}/${book.id}/${c}.json`).then(
          (m) => m.default || m,
        );

        for (const verse of chapterData.verses as Verse[]) {
          if (examples.length >= limit) break;
          if (excludeRef && verse.ref === excludeRef) continue;

          const hasLemma = verse.tokens.some((t) => t.lemma.normalize("NFC") === normalizedLemma);

          if (hasLemma) {
            examples.push(buildExample(verse, normalizedLemma));
          }
        }
      } catch (err) {
        console.warn(`Concordance: Failed to search in ${book.name} ${c}`, err);
      }
    }
  }

  return examples;
}

/* ------------------------------------------------------------------ */
// Public API
/* ------------------------------------------------------------------ */

/**
 * Searches the entire Bible corpus for verses containing a specific lemma.
 * Uses the pre-built lemma-search-index.json for instant coordinates when
 * available, falling back to a brute-force chapter scan otherwise.
 *
 * NOTE: For optimal results the index must be built for all 66 books.
 * A partial index will only return occurrences from indexed books.
 */
export async function findExamplesInCorpus(
  lemma: string,
  limit: number = 3,
  excludeRef?: string,
): Promise<UsageExample[]> {
  const normalizedLemma = lemma.normalize("NFC").trim();

  const index = await loadIndex();
  const entry = index?.byLemma[normalizedLemma];

  // If the index has this lemma, trust it exclusively.
  // This avoids unnecessary brute-force work and stale-data mismatches.
  if (entry) {
    return findExamplesViaIndex(normalizedLemma, limit, excludeRef);
  }

  // Index miss — fall back to brute-force scan of every chapter.
  return findExamplesViaBruteForce(normalizedLemma, limit, excludeRef);
}
