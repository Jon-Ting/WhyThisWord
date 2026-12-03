// Where to read each curated word in context. Every entry below was checked
// against the ingested chapter data, so the token id resolves in the reader.

export interface WordAnchor {
  /** Passage slug, e.g. "genesis-1" */
  passageId: string;
  /** Human label for the verse containing the token */
  ref: string;
  /** Token id used by the reader's ?w= deep link */
  tokenId: string;
}

export const wordAnchors: Record<string, WordAnchor> = {
  // Greek New Testament
  λόγος: { passageId: "john-1", ref: "John 1:1", tokenId: "john-1-1-4" },
  ἀρχή: { passageId: "john-1", ref: "John 1:1", tokenId: "john-1-1-1" },
  θεός: { passageId: "john-1", ref: "John 1:1", tokenId: "john-1-1-11" },
  πρός: { passageId: "john-1", ref: "John 1:1", tokenId: "john-1-1-9" },
  ἀγαπάω: { passageId: "john-3", ref: "John 3:16", tokenId: "john-3-16-1517" },
  πτωχός: { passageId: "matthew-5", ref: "Matthew 5:3", tokenId: "matthew-5-3-1678" },
  μακάριος: { passageId: "matthew-5", ref: "Matthew 5:3", tokenId: "matthew-5-3-1676" },
  φιλέω: { passageId: "john-11", ref: "John 11:36", tokenId: "john-11-36-8573" },
  πίστις: { passageId: "romans-3", ref: "Romans 3:22", tokenId: "romans-3-22-1281" },
  δικαιοσύνη: { passageId: "romans-3", ref: "Romans 3:22", tokenId: "romans-3-22-1277" },
  χάρις: { passageId: "romans-5", ref: "Romans 5:15", tokenId: "romans-5-15-2092" },

  // Hebrew Bible
  אֱלֹהִים: { passageId: "genesis-1", ref: "Genesis 1:1", tokenId: "genesis-1-1-2" },
  רוּחַ: { passageId: "genesis-1", ref: "Genesis 1:2", tokenId: "genesis-1-2-8" },
  בָּרָא: { passageId: "genesis-1", ref: "Genesis 1:1", tokenId: "genesis-1-1-1" },
  אָמַר: { passageId: "genesis-1", ref: "Genesis 1:3", tokenId: "genesis-1-3-0" },
  רֵאשִׁית: { passageId: "genesis-1", ref: "Genesis 1:1", tokenId: "genesis-1-1-0" },
  טוֹב: { passageId: "genesis-1", ref: "Genesis 1:4", tokenId: "genesis-1-4-5" },
  נֶפֶשׁ: { passageId: "genesis-2", ref: "Genesis 2:7", tokenId: "genesis-2-7-14" },
  יָדַע: { passageId: "genesis-4", ref: "Genesis 4:1", tokenId: "genesis-4-1-1" },
  שָׁלוֹם: { passageId: "numbers-6", ref: "Numbers 6:26", tokenId: "numbers-6-26-6" },
  חֵסֵד: { passageId: "exodus-34", ref: "Exodus 34:6", tokenId: "exodus-34-6-13" },
  קָדוֹשׁ: { passageId: "isaiah-6", ref: "Isaiah 6:3", tokenId: "isaiah-6-3-5" },
  תּוֹרָה: { passageId: "psalms-1", ref: "Psalms 1:2", tokenId: "psalms-1-2-2" },

  // Pre-generated words (src/lib/corpus/data/analyses-seed.json)
  ἀλήθεια: { passageId: "john-1", ref: "John 1:14", tokenId: "john-1-14-187" },
  κύριος: { passageId: "john-1", ref: "John 1:23", tokenId: "john-1-23-331" },
  κόσμος: { passageId: "john-1", ref: "John 1:10", tokenId: "john-1-10-109" },
  ζωή: { passageId: "john-1", ref: "John 1:4", tokenId: "john-1-4-38" },
  עָשָׂה: { passageId: "genesis-1", ref: "Genesis 1:7", tokenId: "genesis-1-7-0" },
  לֵב: { passageId: "genesis-6", ref: "Genesis 6:5", tokenId: "genesis-6-5-10" },
  שָׁמַע: { passageId: "deuteronomy-6", ref: "Deuteronomy 6:4", tokenId: "deuteronomy-6-4-0" },
  עוֹלָם: {
    passageId: "ecclesiastes-3",
    ref: "Ecclesiastes 3:11",
    tokenId: "ecclesiastes-3-11-7",
  },
};
