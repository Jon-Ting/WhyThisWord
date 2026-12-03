export type Language = "greek" | "hebrew" | "aramaic";

export interface CorpusToken {
  id: string;
  surface: string; // surface form as it appears in text
  word?: string; // The word without punctuation (optional: Hebrew ingestion uses surface)
  lemma: string;
  translit: string;
  morph: string;
  glosses: string[];
  strongs?: string;
  pos?: string;
  punctuationAfter?: string;
}

export interface TextSourceMetadata {
  label: string;
  source?: string;
  licence?: string;
  verification: "verified" | "pending";
}

export interface PassageSources {
  original: TextSourceMetadata;
  english: TextSourceMetadata;
}

export interface Verse {
  ref: string; // e.g. "John 1:1"
  englishText: string;
  tokens: CorpusToken[];
  language?: Language;
  sources?: PassageSources;
}

export interface Passage {
  id: string; // url slug, e.g. "john-1"
  ref: string; // human label "John 1:1"
  title: string;
  description: string;
  verses: Verse[];
  language?: Language;
  sources: PassageSources;
}

export interface SemanticNeighbour {
  lemma: string;
  translit: string;
  shortDef?: string;
  overlap?: string;
  distinction?: string;
  typicalUsage?: string;
  implication?: string;
  ifReplaced?: string; // section D, per-neighbour
}

export interface UsageExample {
  ref: string;
  englishSnippet: string;
  originalSnippet: string;
  highlightLemma: string;
  note?: string;
}

export interface AnalysisProvenance {
  kind: "curated" | "ai" | "cache" | "lexicon";
  label: string;
  source?: string;
  generatedAt?: string;
}

export interface WordAnalysis {
  lemma: string;
  translit: string;
  pronunciation: string; // placeholder ok
  morphSummary: string;
  glosses: string[];
  shortDef: string;
  strongs?: string; // Strong's number, when the entry is keyed to one
  domains?: string[]; // Louw-Nida domain names
  frequency?: number; // Total count in NT
  neighbours: SemanticNeighbour[];
  examples: UsageExample[];
  provenance: AnalysisProvenance;
}
