import { analyses } from "./mock/analyses";

/**
 * Minimum cosine overlap between the two words' Louw-Nida domain sets.
 *
 * Function words are mapped to long, scattered lists of narrow domains, so a
 * coincidental single-domain overlap with an unrelated content word scores low
 * ("ἐν" vs "γαστήρ" ≈ 0.10). Genuine pairs such as λόγος/ῥῆμα (0.33) or
 * ἀγάπη/ἀγαπάω (0.41) clear this comfortably.
 */
const MIN_DOMAIN_SIMILARITY = 0.3;

/** Callers only ever show a handful; keep the list short and stable. */
const MAX_NEIGHBOURS = 8;

// Find semantic neighbors for a lemma using Louw-Nida domain mapping
export async function findNeighboursByLemma(lemma: string): Promise<string[]> {
  if (!lemma) return [];
  const normalizedLemma = lemma.normalize("NFC").trim();

  try {
    // Dynamically load lexicon and Louw-Nida mapping
    const lexicon = (await import("./data/lexicon.json").then((m) => m.default || m)) as Record<
      string,
      unknown
    >;
    const lnData = (await import("./data/louw-nida.json").then((m) => m.default || m)) as {
      strongToLn: Record<string, string[]>;
      lnToStrong: Record<string, string[]>;
      strongToLemma: Record<string, string>;
    };

    // 1. Get Strong's number for the lemma
    // Lexicon keys are lowercased
    const word = (lexicon[normalizedLemma] || lexicon[normalizedLemma.toLowerCase()]) as {
      strongs?: string;
    };
    if (!word || !word.strongs) {
      console.warn(`No Strong's number found for lemma: ${normalizedLemma}`);
      return [];
    }

    const strongs = word.strongs;
    const targetDomains = new Set(lnData.strongToLn[strongs] || []);
    if (targetDomains.size === 0) return [];

    // 2. Find all Strong's numbers sharing at least one domain with the target
    const neighbourStrongs = new Set<string>();
    targetDomains.forEach((domain: string) => {
      const sList = lnData.lnToStrong[domain] || [];
      sList.forEach((s: string) => {
        if (s !== strongs) {
          neighbourStrongs.add(s);
        }
      });
    });

    // 3. Score each candidate by how much of its own domain set it shares with
    // the target, then keep only the ones with a meaningful overlap. This drops
    // the single coincidental shared domain that makes function words suggest
    // unrelated content words.
    const scored: { lemma: string; similarity: number; shared: number }[] = [];

    neighbourStrongs.forEach((s) => {
      const neighbourDomains = new Set(lnData.strongToLn[s] || []);
      if (neighbourDomains.size === 0) return;

      let shared = 0;
      neighbourDomains.forEach((domain: string) => {
        if (targetDomains.has(domain)) shared += 1;
      });
      if (shared === 0) return;

      const similarity = shared / Math.sqrt(targetDomains.size * neighbourDomains.size);
      if (similarity < MIN_DOMAIN_SIMILARITY) return;

      const candidateLemma = lnData.strongToLemma[s];
      if (!candidateLemma || candidateLemma === normalizedLemma) return;

      scored.push({ lemma: candidateLemma, similarity, shared });
    });

    scored.sort(
      (a, b) =>
        b.similarity - a.similarity || b.shared - a.shared || a.lemma.localeCompare(b.lemma, "el"),
    );

    return Array.from(new Set(scored.map((entry) => entry.lemma))).slice(0, MAX_NEIGHBOURS);
  } catch (err) {
    console.error(`Failed to find Louw-Nida neighbours for ${lemma}:`, err);
    return [];
  }
}
