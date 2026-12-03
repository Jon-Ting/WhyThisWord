#!/usr/bin/env bun
/**
 * ingest-ot.ts
 *
 * Hebrew / Aramaic Old Testament ingestion pipeline.
 *
 * Features:
 * - Fetches MorphHB (OSHB) XML from Open Scriptures GitHub.
 * - Fetches WEB English text from getBible API.
 * - Decodes OSHM morphology tags with a comprehensive, spec-compliant decoder.
 * - Transliterates Hebrew surface forms.
 * - Enriches tokens with Strong's lexicon data.
 * - Writes per-chapter JSON files to src/lib/corpus/data/ot/{book}/{ch}.json.
 * - Updates src/lib/corpus/data/lexicon.json with Hebrew / Aramaic entries.
 */

import fs from "fs";
import path from "path";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface BookMetadata {
  id: string;
  name: string;
  abbr: string;
  chaptersCount: number;
  versesCount: number;
  testament: "OT" | "NT";
  language: "greek" | "hebrew";
}

interface StrongsEntry {
  number: string;
  lemma: string;
  kjv_def?: string;
  strongs_def?: string;
  pronun?: string;
  xlit?: string;
  description?: string;
}

interface TokenData {
  id: string;
  surface: string;
  lemma: string;
  translit: string;
  morph: string;
  glosses: string[];
  strongs?: string;
}

interface VerseData {
  ref: string;
  englishText: string;
  tokens: TokenData[];
  language: "hebrew" | "aramaic";
}

interface ChapterOutput {
  id: string;
  name: string;
  chapter: number;
  verses: VerseData[];
  language: "hebrew" | "aramaic";
}

/* ------------------------------------------------------------------ */
/*  Configuration                                                      */
/* ------------------------------------------------------------------ */

const CONCURRENCY = 5;
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

const MORPH_HB_FILENAMES: Record<string, string> = {
  genesis: "Gen.xml",
  exodus: "Exod.xml",
  leviticus: "Lev.xml",
  numbers: "Num.xml",
  deuteronomy: "Deut.xml",
  joshua: "Josh.xml",
  judges: "Judg.xml",
  ruth: "Ruth.xml",
  "1-samuel": "1Sam.xml",
  "2-samuel": "2Sam.xml",
  "1-kings": "1Kgs.xml",
  "2-kings": "2Kgs.xml",
  "1-chronicles": "1Chr.xml",
  "2-chronicles": "2Chr.xml",
  ezra: "Ezra.xml",
  nehemiah: "Neh.xml",
  esther: "Esth.xml",
  job: "Job.xml",
  psalms: "Ps.xml",
  proverbs: "Prov.xml",
  ecclesiastes: "Eccl.xml",
  "song-of-solomon": "Song.xml",
  isaiah: "Isa.xml",
  jeremiah: "Jer.xml",
  lamentations: "Lam.xml",
  ezekiel: "Ezek.xml",
  daniel: "Dan.xml",
  hosea: "Hos.xml",
  joel: "Joel.xml",
  amos: "Amos.xml",
  obadiah: "Obad.xml",
  jonah: "Jonah.xml",
  micah: "Mic.xml",
  nahum: "Nah.xml",
  habakkuk: "Hab.xml",
  zephaniah: "Zeph.xml",
  haggai: "Hag.xml",
  zechariah: "Zech.xml",
  malachi: "Mal.xml",
};

/* ------------------------------------------------------------------ */
/*  Hebrew → Christian Chapter Mappings                               */
/* ------------------------------------------------------------------ */

/**
 * MorphHB (Hebrew Bible) sometimes uses different chapter numbering than
 * Christian Bibles / getBible. This map defines how to transform Hebrew
 * chapters into the Christian chapter numbering used by books.json.
 *
 * For each affected book, specify an array of OUTPUT chapters. Each output
 * chapter lists one or more Hebrew XML sources (with optional verse ranges)
 * and which getBible chapter to fetch for English text.
 */
interface HebrewSource {
  hebrewChapter: number;
  verseStart?: number; // 1-based, inclusive
  verseEnd?: number; // 1-based, inclusive
  getBibleChapter: number;
}

interface OutputChapterDef {
  outputChapter: number;
  sources: HebrewSource[];
}

const CHAPTER_MAPS: Record<string, OutputChapterDef[]> = {
  malachi: [
    { outputChapter: 1, sources: [{ hebrewChapter: 1, getBibleChapter: 1 }] },
    { outputChapter: 2, sources: [{ hebrewChapter: 2, getBibleChapter: 2 }] },
    {
      outputChapter: 3,
      sources: [{ hebrewChapter: 3, verseStart: 1, verseEnd: 18, getBibleChapter: 3 }],
    },
    {
      outputChapter: 4,
      sources: [{ hebrewChapter: 3, verseStart: 19, verseEnd: 24, getBibleChapter: 4 }],
    },
  ],
  joel: [
    { outputChapter: 1, sources: [{ hebrewChapter: 1, getBibleChapter: 1 }] },
    {
      outputChapter: 2,
      sources: [
        { hebrewChapter: 2, getBibleChapter: 2 },
        { hebrewChapter: 3, getBibleChapter: 2 },
      ],
    },
    { outputChapter: 3, sources: [{ hebrewChapter: 4, getBibleChapter: 3 }] },
  ],
};

function getChapterMap(bookId: string): OutputChapterDef[] | undefined {
  return CHAPTER_MAPS[bookId];
}

/* ------------------------------------------------------------------ */
/*  OSHM Morphology Decoder                                           */
/* ------------------------------------------------------------------ */

const posMap: Record<string, string> = {
  A: "Adjective",
  C: "Conjunction",
  D: "Adverb",
  N: "Noun",
  P: "Pronoun",
  R: "Preposition",
  S: "Suffix",
  T: "Particle",
  V: "Verb",
  M: "Numeral",
};

const hebrewStemMap: Record<string, string> = {
  q: "Qal",
  N: "Niphal",
  p: "Piel",
  P: "Pual",
  h: "Hiphil",
  H: "Hophal",
  t: "Hithpael",
  o: "Polel",
  O: "Polal",
  r: "Hithpolel",
  m: "Poel",
  M: "Poal",
  k: "Palel",
  K: "Pulal",
  Q: "Qal passive",
  l: "Pilpel",
  L: "Polpal",
  f: "Hithpalpel",
  D: "Nithpael",
  j: "Pealal",
  i: "Pilel",
  u: "Hothpaal",
  c: "Tiphil",
  v: "Hishtaphel",
  w: "Nithpalel",
  y: "Nithpoel",
  z: "Hithpoel",
};

const aramaicStemMap: Record<string, string> = {
  q: "Peal",
  Q: "Peil",
  u: "Hithpeel",
  p: "Pael",
  P: "Ithpaal",
  M: "Hithpaal",
  a: "Aphel",
  h: "Haphel",
  s: "Saphel",
  e: "Shaphel",
  H: "Hophal",
  i: "Ithpeel",
  t: "Hishtaphel",
  v: "Ishtaphel",
  w: "Hithaphel",
  o: "Polel",
  z: "Ithpoel",
  r: "Hithpolel",
  f: "Hithpalpel",
  b: "Hephal",
  c: "Tiphel",
  m: "Poel",
  l: "Palpel",
  L: "Ithpalpel",
  O: "Ithpolel",
  G: "Ittaphal",
};

const conjugationMap: Record<string, string> = {
  p: "perfect",
  q: "sequential perfect",
  i: "imperfect",
  w: "sequential imperfect",
  h: "cohortative",
  j: "jussive",
  v: "imperative",
  r: "participle active",
  s: "participle passive",
  a: "infinitive absolute",
  c: "infinitive construct",
};

const personMap: Record<string, string> = {
  "1": "1st person",
  "2": "2nd person",
  "3": "3rd person",
};

const genderMap: Record<string, string> = {
  m: "masculine",
  f: "feminine",
  c: "common",
  b: "both",
};

const numberMap: Record<string, string> = {
  s: "singular",
  d: "dual",
  p: "plural",
};

const stateMap: Record<string, string> = {
  a: "absolute",
  c: "construct",
  d: "determined",
};

const nounTypeMap: Record<string, string> = {
  c: "common",
  g: "gentilic",
  p: "proper",
};

const adjTypeMap: Record<string, string> = {
  a: "adjective",
  c: "cardinal number",
  g: "gentilic",
  o: "ordinal number",
};

const pronounTypeMap: Record<string, string> = {
  d: "demonstrative",
  f: "indefinite",
  i: "interrogative",
  p: "personal",
  r: "relative",
};

const prepTypeMap: Record<string, string> = {
  d: "definite article",
};

const suffixTypeMap: Record<string, string> = {
  d: "directional he",
  h: "paragogic he",
  n: "paragogic nun",
  p: "pronominal",
};

const particleTypeMap: Record<string, string> = {
  a: "affirmation",
  d: "definite article",
  e: "exhortation",
  i: "interrogative",
  j: "interjection",
  m: "demonstrative",
  n: "negative",
  o: "direct object marker",
  r: "relative",
};

function decodeComponent(comp: string, isAramaic: boolean): string {
  if (!comp || comp.length === 0) return "";

  const pos = posMap[comp[0]];
  if (!pos) return comp;

  const parts: string[] = [pos];

  switch (comp[0]) {
    case "V": {
      // V + Stem + Conjugation + Person + Gender + Number + State
      const stemMap = isAramaic ? aramaicStemMap : hebrewStemMap;
      const stem = stemMap[comp[1]] || comp[1];
      const conj = conjugationMap[comp[2]] || comp[2];

      if (stem) parts.push(stem);
      if (conj) parts.push(conj);

      // Finite verbs (perfect, imperfect, sequential, imperative, jussive, cohortative) have person
      // Non-finite (participle, infinitive) do not.
      const isFinite =
        conj &&
        ![
          "participle active",
          "participle passive",
          "infinitive absolute",
          "infinitive construct",
        ].includes(conj);

      let idx = 3;
      if (isFinite) {
        const person = personMap[comp[idx]];
        if (person) {
          parts.push(person);
          idx++;
        }
      }

      const gender = genderMap[comp[idx]];
      if (gender) {
        parts.push(gender);
        idx++;
      }

      const number = numberMap[comp[idx]];
      if (number) {
        parts.push(number);
        idx++;
      }

      // Participles take state; infinitive construct may also
      const state = stateMap[comp[idx]];
      if (state) {
        parts.push(state);
      }
      break;
    }

    case "N": {
      // N + Type + Gender + Number + State
      const type = nounTypeMap[comp[1]];
      let idx = 1;
      if (type) {
        parts.push(type);
        idx = 2;
      }

      const gender = genderMap[comp[idx]];
      if (gender) {
        parts.push(gender);
        idx++;
      }

      const number = numberMap[comp[idx]];
      if (number) {
        parts.push(number);
        idx++;
      }

      const state = stateMap[comp[idx]];
      if (state) parts.push(state);
      break;
    }

    case "A": {
      // A + Type + Gender + Number + State
      const type = adjTypeMap[comp[1]];
      let idx = 1;
      if (type) {
        parts.push(type);
        idx = 2;
      }

      const gender = genderMap[comp[idx]];
      if (gender) {
        parts.push(gender);
        idx++;
      }

      const number = numberMap[comp[idx]];
      if (number) {
        parts.push(number);
        idx++;
      }

      const state = stateMap[comp[idx]];
      if (state) parts.push(state);
      break;
    }

    case "P": {
      // P + Type + Person + Gender + Number
      const type = pronounTypeMap[comp[1]];
      let idx = 1;
      if (type) {
        parts.push(type);
        idx = 2;
      }

      const person = personMap[comp[idx]];
      if (person) {
        parts.push(person);
        idx++;
      }

      const gender = genderMap[comp[idx]];
      if (gender) {
        parts.push(gender);
        idx++;
      }

      const number = numberMap[comp[idx]];
      if (number) parts.push(number);
      break;
    }

    case "R": {
      // R + Type (optional, only for definite-article prepositions)
      const type = prepTypeMap[comp[1]];
      if (type) parts.push(type);
      break;
    }

    case "S": {
      // S + Type + Person + Gender + Number
      const type = suffixTypeMap[comp[1]];
      let idx = 1;
      if (type) {
        parts.push(type);
        idx = 2;
      }

      const person = personMap[comp[idx]];
      if (person) {
        parts.push(person);
        idx++;
      }

      const gender = genderMap[comp[idx]];
      if (gender) {
        parts.push(gender);
        idx++;
      }

      const number = numberMap[comp[idx]];
      if (number) parts.push(number);
      break;
    }

    case "T": {
      // T + Type
      const type = particleTypeMap[comp[1]];
      if (type) parts.push(type);
      break;
    }

    case "C":
    case "D":
    case "M":
      // No additional attributes
      break;

    default: {
      // Fallback: try to decode any remaining characters generically
      for (let i = 1; i < comp.length; i++) {
        const ch = comp[i];
        const mapped =
          genderMap[ch] || numberMap[ch] || personMap[ch] || stateMap[ch] || conjugationMap[ch];
        if (mapped && !parts.includes(mapped)) parts.push(mapped);
      }
    }
  }

  return parts.join(" ");
}

function decodeMorphTag(tag: string): string {
  if (!tag || tag.length < 2) return tag;

  const isAramaic = tag.startsWith("A");
  const isHebrew = tag.startsWith("H");
  if (!isHebrew && !isAramaic) return tag;

  const components = tag.slice(1).split("/");
  const decoded = components.map((c) => decodeComponent(c, isAramaic)).filter(Boolean);

  return decoded.join(" + ");
}

/* ------------------------------------------------------------------ */
/*  Transliterator                                                     */
/* ------------------------------------------------------------------ */

const consonantMap: Record<string, string> = {
  א: "'",
  ב: "b",
  ג: "g",
  ד: "d",
  ה: "h",
  ו: "v",
  ז: "z",
  ח: "ch",
  ט: "t",
  י: "y",
  כ: "k",
  ך: "k",
  ל: "l",
  מ: "m",
  ם: "m",
  נ: "n",
  ן: "n",
  ס: "s",
  ע: "`",
  פ: "p",
  ף: "p",
  צ: "ts",
  ץ: "ts",
  ק: "q",
  ר: "r",
  ש: "sh",
  ת: "t",
};

const vowelMap: Record<string, string> = {
  "\u05B0": "e", // sheva
  "\u05B1": "e", // hataf segol
  "\u05B2": "a", // hataf patah
  "\u05B3": "o", // hataf qamats
  "\u05B4": "i", // hiriq
  "\u05B5": "e", // tsere
  "\u05B6": "e", // segol
  "\u05B7": "a", // patah
  "\u05B8": "a", // qamats
  "\u05B9": "o", // holam
  "\u05BA": "o", // holam haser for vav
  "\u05BB": "u", // qubuts
  "\u05BC": "", // dagesh / mapiq
  "\u05BD": "", // metheg
  "\u05BF": "", // rafe
  "\u05C1": "", // shin dot
  "\u05C2": "", // sin dot
  "\u05C4": "", // upper dot
  "\u05C5": "", // lower dot
};

function transliterateHebrew(word: string): string {
  let result = "";
  for (const char of word) {
    if (consonantMap[char]) {
      result += consonantMap[char];
    } else if (vowelMap[char] !== undefined) {
      result += vowelMap[char];
    }
    // ignore all other characters (cantillation marks, etc.)
  }
  return result || word;
}

/* ------------------------------------------------------------------ */
/*  Network Helpers                                                    */
/* ------------------------------------------------------------------ */

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, retries = MAX_RETRIES): Promise<Response> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 429 && retries > 0) {
        const delay = RETRY_DELAY_MS * (MAX_RETRIES - retries + 1);
        console.warn(`  ⚠️ Rate limited (429). Retrying in ${delay}ms...`);
        await sleep(delay);
        return fetchWithRetry(url, retries - 1);
      }
      throw new Error(`HTTP ${res.status}`);
    }
    return res;
  } catch (err) {
    if (retries > 0) {
      const delay = RETRY_DELAY_MS * (MAX_RETRIES - retries + 1);
      console.warn(`  ⚠️ Fetch failed. Retrying in ${delay}ms...`);
      await sleep(delay);
      return fetchWithRetry(url, retries - 1);
    }
    throw err;
  }
}

async function processInBatches<T>(tasks: (() => Promise<T>)[], limit: number): Promise<T[]> {
  const results: T[] = [];
  for (let i = 0; i < tasks.length; i += limit) {
    const batch = tasks.slice(i, i + limit);
    results.push(...(await Promise.all(batch.map((t) => t()))));
  }
  return results;
}

/* ------------------------------------------------------------------ */
/*  CLI Args                                                           */
/* ------------------------------------------------------------------ */

function parseArgs(): { bookFilter?: string; chapterFilter?: number } {
  const args = process.argv.slice(2);
  const result: { bookFilter?: string; chapterFilter?: number } = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--book" && args[i + 1]) {
      result.bookFilter = args[i + 1].toLowerCase();
      i++;
    } else if (args[i] === "--chapter" && args[i + 1]) {
      result.chapterFilter = parseInt(args[i + 1], 10);
      i++;
    }
  }
  return result;
}

/* ------------------------------------------------------------------ */
/*  Main Ingestion Logic                                               */
/* ------------------------------------------------------------------ */

async function main() {
  console.log("🚀 Starting OT ingestion (Hebrew / Aramaic)...");
  const args = parseArgs();

  /* 1. Load books metadata */
  const booksPath = "src/lib/corpus/data/books.json";
  const booksMetadata: BookMetadata[] = JSON.parse(fs.readFileSync(booksPath, "utf-8"));
  const otBooks = booksMetadata.filter((b) => b.testament === "OT");

  if (args.bookFilter) {
    const filtered = otBooks.filter((b) => b.id === args.bookFilter);
    if (filtered.length === 0) {
      console.error(`❌ Book "${args.bookFilter}" not found in OT metadata.`);
      process.exit(1);
    }
  }

  /* 2. Load / fetch Strong's lexicon */
  console.log("📖 Fetching Strong's Lexicon...");
  const strongsMap = new Map<string, StrongsEntry>();
  try {
    const res = await fetchWithRetry(
      "https://raw.githubusercontent.com/mormon-documentation-project/strongs/master/strongs.json",
    );
    const strongsDb: StrongsEntry[] = await res.json();
    for (const entry of strongsDb) {
      if (entry.number && entry.number.startsWith("H")) {
        strongsMap.set(entry.number, entry);
      }
    }
    console.log(`  ✅ Loaded ${strongsMap.size} Hebrew/Aramaic Strong's entries.`);
  } catch (err) {
    console.warn(
      "  ⚠️ Could not fetch Strong's lexicon. Will fall back to surface forms.",
      (err as Error).message,
    );
  }

  /* 3. Load existing lexicon */
  const lexiconPath = "src/lib/corpus/data/lexicon.json";
  let fullLexicon: Record<string, unknown> = {};
  if (fs.existsSync(lexiconPath)) {
    fullLexicon = JSON.parse(fs.readFileSync(lexiconPath, "utf-8"));
  }

  /* 4. Ingest each book */
  for (const bookMeta of otBooks) {
    if (args.bookFilter && bookMeta.id !== args.bookFilter) continue;

    const xmlFile = MORPH_HB_FILENAMES[bookMeta.id];
    if (!xmlFile) {
      console.warn(`  ⚠️ No MorphHB XML mapping for ${bookMeta.name}. Skipping.`);
      continue;
    }

    console.log(`📚 ${bookMeta.name}`);

    /* 4a. Fetch MorphHB XML */
    const xmlUrl = `https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/${xmlFile}`;
    let xmlText: string;
    try {
      const xmlRes = await fetchWithRetry(xmlUrl);
      xmlText = await xmlRes.text();
    } catch (err) {
      console.error(
        `  ❌ Failed to fetch MorphHB XML for ${bookMeta.name}:`,
        (err as Error).message,
      );
      continue;
    }

    /* 4b. Fetch WEB English chapters */
    const bookIndex = booksMetadata.findIndex((b) => b.id === bookMeta.id);
    const getBibleBookId = bookIndex + 1; // getBible uses 1-based canonical IDs

    const englishChapters = new Map<number, { verse: number; text: string }[]>();
    const chapterMap = getChapterMap(bookMeta.id);

    // Determine output chapters
    let outputChapters: OutputChapterDef[];
    if (chapterMap) {
      outputChapters = chapterMap;
      if (args.chapterFilter) {
        outputChapters = outputChapters.filter((c) => c.outputChapter === args.chapterFilter);
      }
      if (args.chapterFilter && outputChapters.length === 0) {
        console.warn(
          `  ⚠️ Chapter ${args.chapterFilter} does not exist in the Christian numbering for ${bookMeta.name}. Skipping.`,
        );
        continue;
      }
    } else {
      outputChapters = [];
      for (let ch = 1; ch <= bookMeta.chaptersCount; ch++) {
        if (args.chapterFilter && ch !== args.chapterFilter) continue;
        outputChapters.push({
          outputChapter: ch,
          sources: [{ hebrewChapter: ch, getBibleChapter: ch }],
        });
      }
      if (args.chapterFilter && outputChapters.length === 0) {
        console.warn(
          `  ⚠️ Chapter ${args.chapterFilter} does not exist in ${bookMeta.name} (${bookMeta.chaptersCount} chapters). Skipping.`,
        );
        continue;
      }
    }

    // Collect unique getBible chapters to fetch
    const getBibleChaptersToFetch = new Set<number>();
    for (const outCh of outputChapters) {
      for (const src of outCh.sources) {
        getBibleChaptersToFetch.add(src.getBibleChapter);
      }
    }

    const chapterTasks: (() => Promise<void>)[] = [];
    for (const gbCh of getBibleChaptersToFetch) {
      chapterTasks.push(async () => {
        const url = `https://api.getbible.net/v2/web/${getBibleBookId}/${gbCh}.json`;
        try {
          const res = await fetchWithRetry(url);
          const data = (await res.json()) as { verses?: { verse: number; text: string }[] };
          englishChapters.set(gbCh, data.verses ?? []);
        } catch (err) {
          console.warn(
            `  ⚠️ Failed to fetch English for ${bookMeta.name} ${gbCh}:`,
            (err as Error).message,
          );
          englishChapters.set(gbCh, []);
        }
      });
    }

    await processInBatches(chapterTasks, CONCURRENCY);

    /* 4c. Parse XML into Hebrew chapter map */
    const hebrewChaptersNeeded = new Set<number>();
    for (const outCh of outputChapters) {
      for (const src of outCh.sources) {
        hebrewChaptersNeeded.add(src.hebrewChapter);
      }
    }

    const hebrewChapters = new Map<number, VerseData[]>();
    const chapterRegex = /<chapter osisID="[^"]+\.(\d+)">([\s\S]*?)<\/chapter>/g;
    let chMatch: RegExpExecArray | null;

    while ((chMatch = chapterRegex.exec(xmlText)) !== null) {
      const hebrewChNum = parseInt(chMatch[1], 10);
      if (!hebrewChaptersNeeded.has(hebrewChNum)) continue;

      const chContent = chMatch[2];
      const verses: VerseData[] = [];

      const verseRegex = /<verse osisID="[^"]+\.\d+\.(\d+)">([\s\S]*?)<\/verse>/g;
      let vMatch: RegExpExecArray | null;

      while ((vMatch = verseRegex.exec(chContent)) !== null) {
        const vNum = parseInt(vMatch[1], 10);
        const vContent = vMatch[2];

        const tokens: TokenData[] = [];
        let tokenId = 0;
        let aramaicCount = 0;
        let hebrewCount = 0;

        // Extract individual <w> elements
        const wordRegex = /<w\s+([^>]*?)>(.*?)<\/w>/g;
        let wMatch: RegExpExecArray | null;

        while ((wMatch = wordRegex.exec(vContent)) !== null) {
          const attrStr = wMatch[1];
          const rawSurface = wMatch[2];
          const surface = rawSurface.replace(/\//g, "");

          const lemmaMatch = attrStr.match(/lemma="([^"]+)"/);
          const morphMatch = attrStr.match(/morph="([^"]+)"/);

          const lemmaRaw = lemmaMatch ? lemmaMatch[1] : "";
          const morphTag = morphMatch ? morphMatch[1] : "";

          // Determine language from tag prefix
          if (morphTag.startsWith("A")) aramaicCount++;
          else if (morphTag.startsWith("H")) hebrewCount++;

          // Extract Strong's number from lemma attribute
          const strongDigits = lemmaRaw.match(/(\d+)/);
          const strongNum = strongDigits ? `H${strongDigits[1]}` : undefined;

          const strongEntry = strongNum ? strongsMap.get(strongNum) : undefined;
          const lemma = strongEntry ? strongEntry.lemma : surface;

          const token: TokenData = {
            id: `${bookMeta.id}-${hebrewChNum}-${vNum}-${tokenId++}`,
            surface,
            lemma: lemma || surface,
            translit: transliterateHebrew(surface),
            morph: decodeMorphTag(morphTag),
            glosses: strongEntry?.kjv_def ? [strongEntry.kjv_def] : [],
            strongs: strongNum,
          };
          tokens.push(token);

          // Build lexicon entry if new
          if (lemma && !fullLexicon[lemma]) {
            const lexEntry: Record<string, unknown> = {
              lemma,
              translit: transliterateHebrew(lemma),
              pronunciation: strongEntry?.pronun ?? "",
              morphSummary: "Strong's Lexicon Fallback",
              glosses: token.glosses,
              shortDef: strongEntry?.strongs_def ?? strongEntry?.description ?? "",
              strongs: strongNum,
              frequency: 0,
              neighbours: [],
              examples: [],
            };
            fullLexicon[lemma] = lexEntry;
          }
        }

        const verseLanguage: "hebrew" | "aramaic" =
          aramaicCount > tokens.length / 2 ? "aramaic" : "hebrew";

        verses.push({
          ref: `${bookMeta.name} ${hebrewChNum}:${vNum}`,
          englishText: "[English translation missing]",
          tokens,
          language: verseLanguage,
        });
      }

      hebrewChapters.set(hebrewChNum, verses);
    }

    /* 4d. Write output chapters */
    for (const outCh of outputChapters) {
      const outputVerses: VerseData[] = [];
      let outputVerseOffset = 0;

      for (const src of outCh.sources) {
        const hebrewVerses = hebrewChapters.get(src.hebrewChapter);
        if (!hebrewVerses) {
          console.warn(
            `  ⚠️ Hebrew chapter ${src.hebrewChapter} not found in XML for ${bookMeta.name}`,
          );
          continue;
        }

        // Filter by verse range if specified
        const startVerse = src.verseStart ?? 1;
        const endVerse = src.verseEnd ?? hebrewVerses.length;
        const filteredVerses = hebrewVerses.filter((v) => {
          const vNum = parseInt(v.ref.match(/:(\d+)$/)?.[1] ?? "0", 10);
          return vNum >= startVerse && vNum <= endVerse;
        });

        // Remap verse numbers for output
        for (const v of filteredVerses) {
          const hebrewVerseNum = parseInt(v.ref.match(/:(\d+)$/)?.[1] ?? "0", 10);
          const outputVerseNum = hebrewVerseNum - (src.verseStart ?? 1) + 1 + outputVerseOffset;

          const remappedVerse: VerseData = {
            ...v,
            ref: `${bookMeta.name} ${outCh.outputChapter}:${outputVerseNum}`,
          };
          outputVerses.push(remappedVerse);
        }

        outputVerseOffset += filteredVerses.length;
      }

      // Update English text from the appropriate getBible chapter.
      // TODO: If future mappings split an output chapter across multiple
      // getBible chapters, track which source each verse came from.
      const primaryGbChapter = outCh.sources[0]?.getBibleChapter ?? outCh.outputChapter;
      const englishVerses = englishChapters.get(primaryGbChapter) ?? [];
      for (const v of outputVerses) {
        const outputVerseNum = parseInt(v.ref.match(/:(\d+)$/)?.[1] ?? "0", 10);
        const englishVerse = englishVerses.find((e) => e.verse === outputVerseNum);
        v.englishText = englishVerse?.text ?? "[English translation missing]";
      }

      const chapterLanguage: "hebrew" | "aramaic" =
        outputVerses.length > 0 && outputVerses.every((v) => v.language === "aramaic")
          ? "aramaic"
          : "hebrew";

      const chapterOutput: ChapterOutput = {
        id: `${bookMeta.id}-${outCh.outputChapter}`,
        name: bookMeta.name,
        chapter: outCh.outputChapter,
        verses: outputVerses,
        language: chapterLanguage,
      };

      const outputPath = `src/lib/corpus/data/ot/${bookMeta.id}/${outCh.outputChapter}.json`;
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, JSON.stringify(chapterOutput, null, 2));
    }

    // Clean up stale chapter files only when ingesting the whole book
    if (!args.chapterFilter) {
      const bookDir = `src/lib/corpus/data/ot/${bookMeta.id}`;
      if (fs.existsSync(bookDir)) {
        const expectedFiles = new Set(outputChapters.map((c) => `${c.outputChapter}.json`));
        for (const file of fs.readdirSync(bookDir)) {
          if (file.endsWith(".json") && !expectedFiles.has(file)) {
            fs.unlinkSync(path.join(bookDir, file));
            console.warn(`  🗑️ Removed stale chapter file: ${bookMeta.id}/${file}`);
          }
        }
      }
    }

    console.log(`  ✅ Saved ${bookMeta.name} chapters.`);
  }

  /* 5. Save updated lexicon */
  fs.writeFileSync(lexiconPath, JSON.stringify(fullLexicon, null, 2));
  console.log(`✅ Updated lexicon at ${lexiconPath}`);
  console.log("🎉 OT ingestion complete!");
}

main().catch((err) => {
  console.error("❌ Fatal error during ingestion:", err);
  process.exit(1);
});
