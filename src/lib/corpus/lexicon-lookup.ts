/**
 * Lexicon entries are keyed by the lemma exactly as it was ingested, while
 * corpus tokens can carry the same Hebrew word with its combining marks in a
 * different order (JS NFC reorders them). Comparing both sides through the same
 * normalisation recovers those lookups — plain key lookup misses ~25% of tokens.
 */
export function normalizeLemmaKey(lemma: string): string {
  return lemma.normalize("NFC").trim().toLowerCase();
}

const indexes = new WeakMap<object, Map<string, unknown>>();

/** Look up a lemma in a lexicon object, tolerating NFC/mark-order differences. */
export function lookupLexicon<T = unknown>(
  lexicon: Record<string, unknown>,
  lemma: string,
): T | undefined {
  let index = indexes.get(lexicon);
  if (!index) {
    index = new Map();
    for (const [key, entry] of Object.entries(lexicon)) {
      const normalized = normalizeLemmaKey(key);
      if (!index.has(normalized)) index.set(normalized, entry);
    }
    indexes.set(lexicon, index);
  }
  return index.get(normalizeLemmaKey(lemma)) as T | undefined;
}
