#!/usr/bin/env bun
/**
 * Build script: generates a static concordance search index from all chapter JSONs.
 *
 * Scans src/lib/corpus/data/nt/{book}/{ch}.json and
 * src/lib/corpus/data/ot/{book}/{ch}.json, extracts every token lemma,
 * counts frequencies, records verse coordinates, and builds a reverse
 * gloss lookup.
 *
 * Output: src/lib/corpus/data/lemma-search-index.json
 *
 * Usage:
 *   bun run scripts/build-index.ts
 *   bun run scripts/build-index.ts -- --book john
 *   bun run scripts/build-index.ts -- --pretty
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import booksIndex from "../src/lib/corpus/data/books.json";

/* ------------------------------------------------------------------ */
// Types
/* ------------------------------------------------------------------ */

interface Token {
  lemma: string;
  translit?: string;
  glosses?: string[];
  strongs?: string;
}

interface VerseData {
  ref: string;
  tokens: Token[];
  language?: string;
}

interface ChapterData {
  name: string;
  verses: VerseData[];
}

interface OccurrenceGroup {
  /** book slug, e.g. "john" */
  b: string;
  /** chapter number */
  c: number;
  /** verse numbers within this chapter that contain the lemma */
  v: number[];
}

interface LemmaEntry {
  /** original lemma form */
  l: string;
  /** transliteration */
  t: string;
  /** language: g = greek, h = hebrew, a = aramaic */
  lang: "g" | "h" | "a";
  /** total token count across the whole Bible */
  count: number;
  /** occurrences grouped by chapter */
  occ: OccurrenceGroup[];
  /** unique English glosses */
  glosses: string[];
  /** Strong's number if known */
  s?: string;
}

interface BuildEntry {
  l: string;
  t: string;
  lang: "g" | "h" | "a";
  count: number;
  glosses: string[];
  s?: string;
  /** keyed by "bookId:chapter", value = set of verse numbers */
  chapters: Map<string, Set<number>>;
}

interface BookStat {
  id: string;
  name: string;
  testament: string;
  language: string;
  chapters: number;
  tokens: number;
}

interface SearchIndex {
  version: string;
  generatedAt: string;
  /** keyed by normalized lemma */
  byLemma: Record<string, LemmaEntry>;
  /** keyed by lower-case gloss -> list of normalized lemmas */
  byGloss: Record<string, string[]>;
  /** keyed by Strong's number -> list of normalized lemmas */
  byStrongs: Record<string, string[]>;
  books: BookStat[];
  totals: {
    totalTokens: number;
    uniqueLemmas: number;
    totalVerses: number;
  };
}

/* ------------------------------------------------------------------ */
// Helpers
/* ------------------------------------------------------------------ */

const PROJECT_ROOT = join(import.meta.dirname, "..");

function parseVerseNumber(ref: string): number {
  const match = ref.match(/:(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
}

function normalizeLemma(lemma: string): string {
  return lemma.normalize("NFC").trim();
}

function parseArgs(): { bookFilter?: string; pretty: boolean } {
  const args = process.argv.slice(2);
  let bookFilter: string | undefined;
  let pretty = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--book" || args[i] === "-b") {
      bookFilter = args[i + 1]?.toLowerCase();
      i++;
    } else if (args[i] === "--pretty" || args[i] === "-p") {
      pretty = true;
    } else if (args[i] === "--help" || args[i] === "-h") {
      console.log(`Usage: bun run scripts/build-index.ts [options]

Options:
  -b, --book <id>   Filter to a single book (slug, name, or abbreviation)
  -p, --pretty      Pretty-print the output JSON
  -h, --help        Show this help message
`);
      process.exit(0);
    } else if (!args[i].startsWith("-")) {
      // positional argument, ignore
    } else {
      console.warn(`⚠️ Unknown flag: ${args[i]}`);
    }
  }

  return { bookFilter, pretty };
}

/* ------------------------------------------------------------------ */
// Core builder
/* ------------------------------------------------------------------ */

async function buildIndex(bookFilter?: string): Promise<SearchIndex> {
  const buildMap = new Map<string, BuildEntry>();
  const byGloss = new Map<string, Set<string>>();
  const byStrongs = new Map<string, Set<string>>();

  let totalTokens = 0;
  let totalVerses = 0;
  const bookStats: BookStat[] = [];
  let processedFiles = 0;
  let missingFiles = 0;

  const booksToProcess = bookFilter
    ? booksIndex.filter(
        (b) =>
          b.id.toLowerCase() === bookFilter ||
          b.name.toLowerCase() === bookFilter ||
          b.abbr.toLowerCase() === bookFilter,
      )
    : booksIndex;

  if (bookFilter && booksToProcess.length === 0) {
    console.warn(`⚠️ No book matched filter "${bookFilter}"`);
  }

  for (const book of booksToProcess) {
    const folder = book.testament.toLowerCase();
    let bookTokens = 0;
    let bookVerses = 0;
    let missingInBook = 0;

    for (let c = 1; c <= book.chaptersCount; c++) {
      const chapterPath = join(
        PROJECT_ROOT,
        "src",
        "lib",
        "corpus",
        "data",
        folder,
        book.id,
        `${c}.json`,
      );

      if (!existsSync(chapterPath)) {
        missingFiles++;
        missingInBook++;
        continue;
      }

      let chapterData: ChapterData;
      try {
        const raw = await readFile(chapterPath, "utf-8");
        chapterData = JSON.parse(raw) as ChapterData;
      } catch (err) {
        console.warn(`  ⚠️ Failed to parse ${chapterPath}:`, err);
        missingFiles++;
        continue;
      }

      processedFiles++;
      bookVerses += chapterData.verses.length;
      totalVerses += chapterData.verses.length;

      for (const verse of chapterData.verses) {
        const verseNum = parseVerseNumber(verse.ref);
        const verseLanguage = verse.language || book.language;
        const langCode: "g" | "h" | "a" =
          verseLanguage === "greek" ? "g" : verseLanguage === "aramaic" ? "a" : "h";

        for (const token of verse.tokens) {
          const normalized = normalizeLemma(token.lemma);
          if (!normalized) continue;

          totalTokens++;
          bookTokens++;

          // --- build entry ---
          let buildEntry = buildMap.get(normalized);
          if (!buildEntry) {
            buildEntry = {
              l: token.lemma,
              t: token.translit || "",
              lang: langCode,
              count: 0,
              glosses: [],
              s: token.strongs,
              chapters: new Map(),
            };
            buildMap.set(normalized, buildEntry);
          }

          buildEntry.count++;

          // fast occurrence accumulation keyed by "bookId:chapter"
          const chapterKey = `${book.id}:${c}`;
          let verseSet = buildEntry.chapters.get(chapterKey);
          if (!verseSet) {
            verseSet = new Set();
            buildEntry.chapters.set(chapterKey, verseSet);
          }
          verseSet.add(verseNum);

          // --- glosses ---
          if (token.glosses && Array.isArray(token.glosses)) {
            for (const gloss of token.glosses) {
              const lg = gloss.toLowerCase().trim();
              if (!lg) continue;

              let glossSet = byGloss.get(lg);
              if (!glossSet) {
                glossSet = new Set();
                byGloss.set(lg, glossSet);
              }
              glossSet.add(normalized);

              if (!buildEntry.glosses.includes(gloss)) {
                buildEntry.glosses.push(gloss);
              }
            }
          }

          // --- strongs ---
          if (token.strongs) {
            let strongsSet = byStrongs.get(token.strongs);
            if (!strongsSet) {
              strongsSet = new Set();
              byStrongs.set(token.strongs, strongsSet);
            }
            strongsSet.add(normalized);

            if (!buildEntry.s) {
              buildEntry.s = token.strongs;
            }
          }
        }
      }
    }

    bookStats.push({
      id: book.id,
      name: book.name,
      testament: book.testament,
      language: book.language,
      chapters: book.chaptersCount - missingInBook,
      tokens: bookTokens,
    });

    console.log(
      `  📖 ${book.name}: ${bookTokens.toLocaleString()} tokens, ${bookVerses.toLocaleString()} verses`,
    );
  }

  // --- sort & flatten maps into records ---

  const byGlossRecord: Record<string, string[]> = {};
  const sortedGlosses = Array.from(byGloss.entries()).sort(([a], [b]) => a.localeCompare(b));
  for (const [gloss, lemmaSet] of sortedGlosses) {
    byGlossRecord[gloss] = Array.from(lemmaSet).sort((a, b) => a.localeCompare(b));
  }

  const byStrongsRecord: Record<string, string[]> = {};
  const sortedStrongs = Array.from(byStrongs.entries()).sort(([a], [b]) => a.localeCompare(b));
  for (const [strongs, lemmaSet] of sortedStrongs) {
    byStrongsRecord[strongs] = Array.from(lemmaSet).sort((a, b) => a.localeCompare(b));
  }

  const byLemmaRecord: Record<string, LemmaEntry> = {};
  const sortedLemmas = Array.from(buildMap.entries()).sort(([a], [b]) => a.localeCompare(b));

  const bookOrder = new Map(booksIndex.map((b, i) => [b.id, i]));

  for (const [normalized, buildEntry] of sortedLemmas) {
    const occ: OccurrenceGroup[] = [];

    for (const [chapterKey, verseSet] of buildEntry.chapters) {
      const [b, cStr] = chapterKey.split(":");
      occ.push({
        b,
        c: parseInt(cStr, 10),
        v: Array.from(verseSet).sort((a, b) => a - b),
      });
    }

    // sort occurrence groups canonically
    occ.sort((a, b) => {
      const orderA = bookOrder.get(a.b) ?? 999;
      const orderB = bookOrder.get(b.b) ?? 999;
      if (orderA !== orderB) return orderA - orderB;
      return a.c - b.c;
    });

    const entry: LemmaEntry = {
      l: buildEntry.l,
      t: buildEntry.t,
      lang: buildEntry.lang,
      count: buildEntry.count,
      occ,
      glosses: buildEntry.glosses,
      s: buildEntry.s,
    };

    byLemmaRecord[normalized] = entry;
  }

  const index: SearchIndex = {
    version: "1.0.0",
    generatedAt: new Date().toISOString(),
    byLemma: byLemmaRecord,
    byGloss: byGlossRecord,
    byStrongs: byStrongsRecord,
    books: bookStats,
    totals: {
      totalTokens,
      uniqueLemmas: buildMap.size,
      totalVerses,
    },
  };

  console.log(`\n   Processed ${processedFiles} chapter files (${missingFiles} missing)`);

  return index;
}

/* ------------------------------------------------------------------ */
// Main
/* ------------------------------------------------------------------ */

async function main() {
  const { bookFilter, pretty } = parseArgs();
  const startTime = Date.now();

  console.log("🔨 Building lemma search index…");
  if (bookFilter) {
    console.log(`   (filtered to book: ${bookFilter})`);
  }
  console.log("");

  const index = await buildIndex(bookFilter);

  const outputPath = join(PROJECT_ROOT, "src", "lib", "corpus", "data", "lemma-search-index.json");
  await mkdir(dirname(outputPath), { recursive: true });

  const json = pretty ? JSON.stringify(index, null, 2) : JSON.stringify(index);
  await writeFile(outputPath, json, "utf-8");

  const sizeMB = (Buffer.byteLength(json, "utf-8") / 1024 / 1024).toFixed(2);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log("\n✅ Index built successfully!");
  console.log(`   📁 Output : ${outputPath}`);
  console.log(`   📦 Size   : ${sizeMB} MB`);
  console.log(`   ⏱️  Time   : ${elapsed}s`);
  console.log(`   📚 Tokens : ${index.totals.totalTokens.toLocaleString()}`);
  console.log(`   🔤 Lemmas : ${index.totals.uniqueLemmas.toLocaleString()}`);
  console.log(`   📖 Verses : ${index.totals.totalVerses.toLocaleString()}`);
  console.log(`   🏷️  Glosses: ${Object.keys(index.byGloss).length.toLocaleString()}`);
  console.log(`   #️⃣  Strongs: ${Object.keys(index.byStrongs).length.toLocaleString()}`);
}

main().catch((err) => {
  console.error("❌ Fatal error building index:", err);
  process.exit(1);
});
