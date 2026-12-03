#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lexiconPath = path.join(root, "src/lib/corpus/data/lexicon.json");
const johnPath = path.join(root, "src/lib/corpus/data/nt/john/1.json");
const placeholderPatterns = [
  /^from\s/i,
  /^apparently\b/i,
  /^of uncertain affinity\b/i,
  /^the first person singular present indicative\b/i,
];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function isPlaceholderGloss(gloss) {
  return placeholderPatterns.some((pattern) => pattern.test(gloss.trim()));
}

const failures = [];
const lexicon = readJson(lexiconPath);
const representativeLemmas = ["λόγος", "καί", "εἰμί", "πρός", "θεός", "ὁ", "ἀρχή"];

for (const lemma of representativeLemmas) {
  const entry = lexicon[lemma];
  if (!entry || typeof entry !== "object") continue;
  if (!entry.lemma) failures.push(`Lexicon entry "${lemma}" has an empty lemma`);
  for (const gloss of entry.glosses ?? []) {
    if (isPlaceholderGloss(String(gloss))) {
      failures.push(`Lexicon entry "${lemma}" has placeholder gloss "${gloss}"`);
    }
  }
}

const john = readJson(johnPath);
for (const verse of john.verses ?? []) {
  if (verse.ref !== "John 1:1") continue;
  for (const token of verse.tokens ?? []) {
    if (!token.lemma) failures.push(`Token "${token.id}" has an empty lemma`);
    for (const gloss of token.glosses ?? []) {
      if (isPlaceholderGloss(String(gloss))) {
        failures.push(`Token "${token.id}" has placeholder gloss "${gloss}"`);
      }
    }
    if (token.pos && token.morph && !String(token.morph).includes(String(token.pos))) {
      failures.push(
        `Token "${token.id}" pos "${token.pos}" is not reflected in morph "${token.morph}"`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error("Lexical data validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Lexical data validation passed.");
