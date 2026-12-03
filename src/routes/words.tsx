import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { listWordsWithComparisons, type WordComparisonSummary } from "@/lib/corpus";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/words")({
  head: () => ({
    meta: [
      { title: "Word index — Why This Word" },
      {
        name: "description",
        content:
          "Every word with a prepared contrastive comparison, in the Greek New Testament and the Hebrew Bible.",
      },
      { property: "og:title", content: "Word index — Why This Word" },
      {
        property: "og:description",
        content: "Browse every biblical word that has a prepared comparison ready to read.",
      },
    ],
  }),
  component: WordIndex,
});

type LangFilter = "all" | "greek" | "hebrew";

function WordIndex() {
  const words = useMemo(() => listWordsWithComparisons(), []);
  const [lang, setLang] = useState<LangFilter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const raw = query.trim();
    const q = raw.toLowerCase();
    if (!raw) return words.filter((w) => lang === "all" || w.language === lang);
    return words.filter((w) => {
      if (lang !== "all" && w.language !== lang) return false;
      return (
        w.lemma.includes(raw) ||
        w.translit.toLowerCase().includes(q) ||
        w.glosses.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [words, lang, query]);

  const countFor = (filter: LangFilter) =>
    filter === "all" ? words.length : words.filter((w) => w.language === filter).length;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-6 py-16">
        <header className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Word index</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight text-foreground md:text-5xl">
            Every word with a comparison ready
          </h1>
          <p className="mt-4 font-serif text-lg leading-relaxed text-muted-foreground">
            Each entry below has a worked answer to the same question: what else could have stood
            here, and what would change if the author had reached for it? Open one to read the word
            in its verse.
          </p>
        </header>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by language"
          >
            {(["all", "greek", "hebrew"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setLang(value)}
                aria-pressed={lang === value}
                className={cn(
                  "inline-flex h-8 items-center rounded-md border px-3 text-xs font-medium capitalize transition-colors",
                  lang === value
                    ? "border-accent-scholar/40 bg-accent-scholar/10 text-accent-scholar"
                    : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {value === "all" ? "All" : value} · {countFor(value)}
              </button>
            ))}
          </div>

          <label className="relative block sm:w-64">
            <span className="sr-only">Search the word index</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search lemma, gloss, or transliteration"
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-accent-scholar/50 focus:outline-none"
            />
          </label>
        </div>

        {filtered.length === 0 ? (
          <p className="mt-14 font-serif text-lg text-muted-foreground">
            No prepared comparison matches that search yet.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {filtered.map((word) => (
              <li key={word.lemma}>
                <WordCard word={word} />
              </li>
            ))}
          </ul>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

function WordCard({ word }: { word: WordComparisonSummary }) {
  const isHebrew = word.language === "hebrew";
  const href = word.anchor
    ? `/reader/${word.anchor.passageId}?w=${encodeURIComponent(word.anchor.tokenId)}`
    : null;

  const body = (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <h2
          className={cn(
            "text-2xl leading-tight",
            isHebrew ? "font-hebrew text-hebrew-ink" : "font-greek text-greek-ink",
          )}
        >
          {word.lemma}
        </h2>
        <span className="shrink-0 font-serif text-xs italic text-muted-foreground">
          {word.translit}
        </span>
      </div>

      <p className="mt-1 text-sm text-muted-foreground">{word.glosses.join(" · ")}</p>

      <p className="mt-3 line-clamp-3 font-serif text-sm leading-relaxed text-reader-ink">
        {word.shortDef}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
        <span className="truncate">
          {word.comparisonCount} {word.comparisonCount === 1 ? "comparison" : "comparisons"}
          {word.anchor ? ` · ${word.anchor.ref}` : ""}
          {word.source === "prepared" ? (
            <span title="Generated ahead of time rather than hand-written"> · AI-assisted</span>
          ) : null}
        </span>
        {href ? (
          <span className="font-medium text-accent-scholar transition-colors group-hover:text-accent-scholar/80">
            Read in context →
          </span>
        ) : null}
      </div>
    </>
  );

  const className =
    "group block h-full rounded-lg border border-border/70 bg-card px-5 py-5 transition-colors hover:border-accent-scholar/40 hover:bg-accent/40";

  if (!href) {
    return <div className={className}>{body}</div>;
  }

  return (
    <a href={href} className={className}>
      {body}
    </a>
  );
}
