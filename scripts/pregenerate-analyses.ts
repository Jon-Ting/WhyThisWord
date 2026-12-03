/**
 * Pre-generate contrastive analyses for high-traffic words and write them into
 * src/lib/corpus/data/analyses-seed.json.
 *
 * The seed file is bundled with the app and read before any live AI call, so
 * seeded words show their comparisons without an API key and without a network
 * round trip.
 *
 * Usage:
 *   bun scripts/pregenerate-analyses.ts            # fill in missing entries
 *   bun scripts/pregenerate-analyses.ts --force    # regenerate everything
 *   bun scripts/pregenerate-analyses.ts --only=λόγος,חֵסֵד
 *
 * Requires GEMINI_API_KEY. Curated words (src/lib/corpus/mock/analyses*.ts) are
 * skipped: they already work offline and should not be duplicated.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fetchSemanticAnalysis } from "../src/lib/analysis/gemini";
import type { WordAnalysis } from "../src/lib/corpus/types";

type SeededAnalysis = Omit<WordAnalysis, "provenance"> & { generatedAt: string };

interface Target {
  /** "ot" or "nt" — corpus folder */
  testament: "ot" | "nt";
  book: string;
  chapter: number;
  /** Token id from the chapter data; locates the verse to use as context. */
  tokenId: string;
  language: "greek" | "hebrew";
}

// Words people reach for most often that are not already curated.
const TARGETS: Target[] = [
  { testament: "nt", book: "john", chapter: 1, tokenId: "john-1-14-187", language: "greek" }, // ἀλήθεια
  { testament: "nt", book: "john", chapter: 1, tokenId: "john-1-23-331", language: "greek" }, // κύριος
  { testament: "nt", book: "john", chapter: 1, tokenId: "john-1-10-109", language: "greek" }, // κόσμος
  { testament: "nt", book: "john", chapter: 1, tokenId: "john-1-4-38", language: "greek" }, // ζωή
  { testament: "ot", book: "genesis", chapter: 1, tokenId: "genesis-1-7-0", language: "hebrew" }, // עָשָׂה
  { testament: "ot", book: "genesis", chapter: 6, tokenId: "genesis-6-5-10", language: "hebrew" }, // לֵב
  {
    testament: "ot",
    book: "deuteronomy",
    chapter: 6,
    tokenId: "deuteronomy-6-4-0",
    language: "hebrew",
  }, // שָׁמַע
  {
    testament: "ot",
    book: "ecclesiastes",
    chapter: 3,
    tokenId: "ecclesiastes-3-11-7",
    language: "hebrew",
  }, // עוֹלָם
];

const SEED_PATH = path.join(process.cwd(), "src/lib/corpus/data/analyses-seed.json");

interface ChapterVerse {
  ref: string;
  englishText: string;
  tokens: Array<{ id: string; lemma: string; surface: string; punctuationAfter?: string }>;
}

async function loadVerse(target: Target): Promise<ChapterVerse & { language: string }> {
  const file = path.join(
    process.cwd(),
    `src/lib/corpus/data/${target.testament}/${target.book}/${target.chapter}.json`,
  );
  const chapter = JSON.parse(await fs.readFile(file, "utf-8")) as { verses: ChapterVerse[] };

  for (const verse of chapter.verses) {
    if (verse.tokens.some((t) => t.id === target.tokenId)) {
      return { ...verse, language: target.language };
    }
  }
  throw new Error(`Token ${target.tokenId} not found in ${target.book} ${target.chapter}`);
}

async function main() {
  const force = process.argv.includes("--force");
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const only = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",")) : null;

  let seed: Record<string, SeededAnalysis> = {};
  try {
    seed = JSON.parse(await fs.readFile(SEED_PATH, "utf-8")) as Record<string, SeededAnalysis>;
  } catch {
    // No seed file yet — start empty.
  }

  for (const target of TARGETS) {
    const verse = await loadVerse(target);
    const token = verse.tokens.find((t) => t.id === target.tokenId);
    if (!token) continue;

    const lemma = token.lemma;
    if (only && !only.has(lemma)) {
      console.log(`— skipping ${lemma} (--only filter)`);
      continue;
    }
    if (seed[lemma] && !force) {
      console.log(`= ${lemma} already seeded`);
      continue;
    }

    const sourceText = verse.tokens.map((t) => t.surface + (t.punctuationAfter ?? "")).join(" ");

    console.log(`> generating ${lemma} @ ${verse.ref}`);
    try {
      const analysis = await fetchSemanticAnalysis(
        lemma,
        verse.ref,
        verse.englishText,
        sourceText,
        target.language,
      );
      seed[lemma] = { ...analysis, generatedAt: new Date().toISOString() };
      // Write after each success so a later failure doesn't lose earlier work.
      await fs.writeFile(SEED_PATH, JSON.stringify(seed, null, 2) + "\n", "utf-8");
      console.log(`✓ ${lemma} (${analysis.neighbours?.length ?? 0} neighbours)`);
    } catch (err) {
      console.error(`✗ ${lemma} failed:`, err instanceof Error ? err.message : err);
    }
  }

  console.log(`\nSeed file: ${SEED_PATH}`);
  console.log(`Entries: ${Object.keys(seed).length}`);
}

await main();
