import { X, Sparkles, Loader2, PanelRightClose, Info } from "lucide-react";
import { useEffect, useState } from "react";
import type { CorpusToken, SemanticNeighbour, WordAnalysis, Verse } from "@/lib/corpus";
import { getWordAnalysis } from "@/lib/corpus";
import { useSettings } from "@/hooks/use-settings";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import logoIconLight from "../../assets/logos/brand-icon-rounded-light.svg";
import logoIconDark from "../../assets/logos/brand-icon-rounded-dark.svg";

interface WordAnalysisPanelProps {
  token: CorpusToken | null;
  verse?: Verse | null;
  onClose: () => void;
  onCollapse?: () => void;
}

export function WordAnalysisPanel({ token, verse, onClose, onCollapse }: WordAnalysisPanelProps) {
  const [analysis, setAnalysis] = useState<WordAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const { aiSynthesisEnabled, updateSettings } = useSettings();

  const language = verse?.language || "greek";
  const isHebrew = language === "hebrew" || language === "aramaic";
  const langFont = isHebrew ? "font-hebrew" : "font-greek";

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);

    const sourceText = verse
      ? verse.tokens.map((t) => t.surface + (t.punctuationAfter ?? "")).join(" ")
      : "";

    const context = verse
      ? {
          ref: verse.ref,
          englishText: verse.englishText,
          sourceText,
          language: verse.language,
        }
      : undefined;

    getWordAnalysis(token.lemma, context, { disableAI: !aiSynthesisEnabled })
      .then((res) => {
        if (active) {
          setAnalysis(res || null);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn(`[Panel] Error fetching analysis for: ${token.lemma}`, err);
        if (active) {
          setAnalysis(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [token, verse, aiSynthesisEnabled]);

  if (!token) {
    return <EmptyState onCollapse={onCollapse} />;
  }

  return (
    <aside className="flex h-full flex-col bg-card">
      <header className="border-b border-border/70 px-6 py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Why this word?
            </p>
            <h3 className={cn("mt-1 text-3xl leading-tight text-foreground", langFont)}>
              {token.lemma}
            </h3>
            <p className="mt-1 font-serif text-sm italic text-muted-foreground">
              {token.translit} · {analysis?.morphSummary || token.morph}
            </p>
          </div>
          <div className="flex items-center gap-0.5">
            {onCollapse && (
              <button
                type="button"
                onClick={onCollapse}
                aria-label="Collapse panel"
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close analysis"
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {verse ? (
          <p className="mt-3 font-serif text-sm leading-relaxed text-reader-ink">
            <span className="text-muted-foreground">{verse.ref} · </span>“{verse.englishText}”
          </p>
        ) : null}
        {analysis ? <ProvenanceLine analysis={analysis} /> : null}
      </header>

      <ScrollArea className="flex-1">
        <div className="space-y-8 px-6 py-6">
          {loading ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-accent-scholar/80" />
              <p className="text-xs font-serif italic text-muted-foreground/80">
                Looking for alternatives…
              </p>
            </div>
          ) : analysis ? (
            <>
              <AlternativesSection
                analysis={analysis}
                language={language}
                aiSynthesisEnabled={aiSynthesisEnabled}
                onEnableAI={() => updateSettings({ aiSynthesisEnabled: true })}
              />
              <LexicalDetails analysis={analysis} token={token} language={language} />
              {analysis.examples && analysis.examples.length > 0 ? (
                <ExamplesSection analysis={analysis} language={language} />
              ) : null}
              <Disclaimer />
            </>
          ) : (
            <TokenFallback
              token={token}
              language={language}
              aiSynthesisEnabled={aiSynthesisEnabled}
              onEnableAI={() => updateSettings({ aiSynthesisEnabled: true })}
            />
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}

function ProvenanceLine({ analysis }: { analysis: WordAnalysis }) {
  const isAI = analysis.provenance.kind === "ai" || analysis.provenance.kind === "cache";

  return (
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
      {analysis.provenance.label}
      {isAI ? " · AI-generated; read as a cautious study aid" : ""}
    </p>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </h4>
  );
}

function AlternativesSection({
  analysis,
  language,
  aiSynthesisEnabled,
  onEnableAI,
}: {
  analysis: WordAnalysis;
  language: string;
  aiSynthesisEnabled: boolean;
  onEnableAI: () => void;
}) {
  const isHebrew = language === "hebrew" || language === "aramaic";
  const langFont = isHebrew ? "font-hebrew" : "font-greek";
  const neighbours = analysis.neighbours ?? [];
  const contrasted = neighbours.filter((n) => n.distinction || n.ifReplaced || n.overlap);

  if (contrasted.length === 0) {
    return (
      <section>
        <SectionHeading>What else could have stood here?</SectionHeading>
        <div className="mt-3 space-y-4">
          <p className="font-serif text-[15px] leading-relaxed text-reader-ink">
            No prepared comparison has been written for{" "}
            <span className={cn(langFont)}>{analysis.lemma}</span> yet.
          </p>
          {neighbours.length > 0 ? (
            <DomainLeads neighbours={neighbours} langFont={langFont} />
          ) : null}
          <AIComparisonsCallout aiSynthesisEnabled={aiSynthesisEnabled} onEnableAI={onEnableAI} />
        </div>
      </section>
    );
  }

  const bare = neighbours.filter((n) => !contrasted.includes(n));

  return (
    <section>
      <SectionHeading>What else could have stood here?</SectionHeading>
      <p className="mt-2 font-serif text-sm leading-relaxed text-muted-foreground">
        Nearby terms the author could have reached for, and what tilts in or out if one replaces the
        other.
      </p>
      <ol className="mt-4 space-y-4">
        {contrasted.map((n) => (
          <li key={n.lemma} className="rounded-lg border border-border/70 bg-background/40 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h5 className={cn("text-xl text-foreground", langFont)}>{n.lemma}</h5>
              <span className="font-serif text-xs italic text-muted-foreground">{n.translit}</span>
            </div>

            {n.ifReplaced ? (
              <div className="mt-3 border-l-2 border-accent-scholar/60 pl-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-scholar/90">
                  If swapped
                </p>
                <p className="mt-1 font-serif text-[15px] italic leading-relaxed text-reader-ink">
                  {n.ifReplaced}
                </p>
              </div>
            ) : null}

            {n.distinction ? (
              <div className="mt-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Distinction
                </p>
                <p className="mt-1 font-serif text-[15px] leading-relaxed text-reader-ink">
                  {n.distinction}
                </p>
              </div>
            ) : null}

            {n.overlap || n.typicalUsage || n.shortDef ? (
              <details className="mt-3 [&::-webkit-details-marker]:hidden">
                <summary className="cursor-pointer list-none text-xs text-muted-foreground transition-colors hover:text-foreground">
                  Overlap and usage
                </summary>
                {n.overlap ? (
                  <p className="mt-2 font-serif text-sm leading-relaxed text-reader-ink">
                    <span className="text-muted-foreground">Overlap: </span>
                    {n.overlap}
                  </p>
                ) : null}
                {n.typicalUsage ? (
                  <p className="mt-1 font-serif text-sm leading-relaxed text-reader-ink">
                    <span className="text-muted-foreground">Usage: </span>
                    {n.typicalUsage}
                  </p>
                ) : null}
                {n.shortDef ? (
                  <p className="mt-1 font-serif text-sm italic leading-relaxed text-reader-ink">
                    {n.shortDef}
                  </p>
                ) : null}
              </details>
            ) : null}
          </li>
        ))}
      </ol>
      {bare.length > 0 ? (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Also in this semantic field: {bare.map((n) => n.lemma).join(" · ")}. No prepared contrast
          for these yet.
        </p>
      ) : null}
    </section>
  );
}

function DomainLeads({
  neighbours,
  langFont,
}: {
  neighbours: SemanticNeighbour[];
  langFont: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        Shares a semantic domain with
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {neighbours.map((n) => (
          <li
            key={n.lemma}
            className={cn(
              "rounded-full border border-border/70 bg-background/60 px-3 py-1 text-sm text-foreground",
              langFont,
            )}
            title={n.shortDef}
          >
            {n.lemma}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs italic leading-relaxed text-muted-foreground">
        A shared domain is a lead, not a verdict: no worked comparison shows that any of these could
        stand in this verse.
      </p>
    </div>
  );
}

function AIComparisonsCallout({
  aiSynthesisEnabled,
  onEnableAI,
}: {
  aiSynthesisEnabled: boolean;
  onEnableAI: () => void;
}) {
  if (aiSynthesisEnabled) {
    return (
      <p className="text-xs italic leading-relaxed text-muted-foreground">
        AI comparisons are on, but none was returned for this word. The service may be unavailable
        or not configured.
      </p>
    );
  }

  return (
    <div className="rounded-md border border-border bg-background/70 p-3">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Generate a cautious AI comparison for this word in this verse. The verse context is sent to
        the configured AI service and the result is cached.
      </p>
      <button
        type="button"
        onClick={onEnableAI}
        className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Generate a comparison
      </button>
    </div>
  );
}

function LexicalDetails({
  analysis,
  token,
  language,
}: {
  analysis: WordAnalysis;
  token: CorpusToken;
  language: string;
}) {
  const isHebrew = language === "hebrew" || language === "aramaic";
  const langFont = isHebrew ? "font-hebrew" : "font-greek";

  return (
    <details className="rounded-lg border border-border/70 bg-background/40 [&::-webkit-details-marker]:hidden">
      <summary className="cursor-pointer list-none px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground">
        Lexical details
      </summary>
      <div className="px-4 pb-4">
        <dl className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Surface</dt>
          <dd className={cn("text-base", langFont)}>{token.surface}</dd>
          <dt className="text-muted-foreground">Lemma</dt>
          <dd className={cn("text-base", langFont)}>{analysis.lemma}</dd>
          <dt className="text-muted-foreground">Translit.</dt>
          <dd className="font-serif italic">{analysis.translit}</dd>
          <dt className="text-muted-foreground">Morphology</dt>
          <dd>{analysis.morphSummary}</dd>
          {analysis.glosses.length > 0 ? (
            <>
              <dt className="text-muted-foreground">Glosses</dt>
              <dd className="text-foreground">{analysis.glosses.join(" · ")}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">Pronunciation</dt>
          <dd className="font-mono text-xs text-muted-foreground">{analysis.pronunciation}</dd>
          {analysis.domains && analysis.domains.length > 0 ? (
            <>
              <dt className="text-muted-foreground">Themes</dt>
              <dd className="text-xs italic text-accent-scholar/90">
                {analysis.domains.join(" · ")}
              </dd>
            </>
          ) : null}
          {analysis.frequency !== undefined && analysis.frequency > 0 ? (
            <>
              <dt className="text-muted-foreground">Frequency</dt>
              <dd className="text-xs">
                Appears <span className="font-semibold text-foreground">{analysis.frequency}</span>{" "}
                times in the {language === "greek" ? "NT" : "Bible"}
              </dd>
            </>
          ) : null}
        </dl>
        <p className="mt-4 font-serif text-[15px] leading-relaxed text-reader-ink">
          {analysis.shortDef}
        </p>
      </div>
    </details>
  );
}

function ExamplesSection({ analysis, language }: { analysis: WordAnalysis; language: string }) {
  const isHebrew = language === "hebrew" || language === "aramaic";
  const langFont = isHebrew ? "font-hebrew" : "font-greek";

  return (
    <details className="rounded-lg border border-border/70 bg-background/40 [&::-webkit-details-marker]:hidden">
      <summary className="cursor-pointer list-none px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground">
        Elsewhere in the corpus
      </summary>
      <ul className="space-y-4 px-4 pb-4">
        {analysis.examples.map((ex) => (
          <li key={ex.ref + ex.originalSnippet}>
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{ex.ref}</p>
            <p
              className={cn(
                "mt-1 text-lg leading-snug",
                langFont,
                isHebrew ? "text-hebrew-ink" : "text-greek-ink",
              )}
            >
              {ex.originalSnippet}
            </p>
            <p className="mt-1 font-serif text-[15px] italic leading-snug text-reader-ink">
              {ex.englishSnippet}
            </p>
            {ex.note ? <p className="mt-1 text-xs text-muted-foreground">{ex.note}</p> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

function Disclaimer() {
  return (
    <p className="flex items-start gap-2 text-xs italic leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>
        Comparative notes are interpretive aids, not verdicts. Original-language synonyms overlap
        substantially; nuance suggestions are starting points for careful reading, not the author's
        certain intent.
      </span>
    </p>
  );
}

function TokenFallback({
  token,
  language,
  aiSynthesisEnabled,
  onEnableAI,
}: {
  token: CorpusToken;
  language: string;
  aiSynthesisEnabled: boolean;
  onEnableAI: () => void;
}) {
  const isHebrew = language === "hebrew" || language === "aramaic";
  const langFont = isHebrew ? "font-hebrew" : "font-greek";

  return (
    <section className="space-y-4">
      <SectionHeading>What else could have stood here?</SectionHeading>
      <p className="font-serif text-[15px] leading-relaxed text-reader-ink">
        No entry is available for <span className={cn(langFont)}>{token.lemma}</span>, so no
        alternatives can be shown.
      </p>
      <dl className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Surface</dt>
        <dd className={cn("text-base", langFont)}>{token.surface}</dd>
        <dt className="text-muted-foreground">Morphology</dt>
        <dd>{token.morph}</dd>
        <dt className="text-muted-foreground">Glosses</dt>
        <dd>{token.glosses.join(" · ")}</dd>
      </dl>
      <AIComparisonsCallout aiSynthesisEnabled={aiSynthesisEnabled} onEnableAI={onEnableAI} />
    </section>
  );
}

function EmptyState({ onCollapse }: { onCollapse?: () => void }) {
  return (
    <aside className="relative flex h-full flex-col items-center justify-center bg-card px-8 text-center">
      {onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Collapse panel"
          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <PanelRightClose className="h-4 w-4" />
        </button>
      )}
      <img
        src={logoIconLight}
        alt="Why This Word"
        className="mb-4 h-12 w-12 object-contain opacity-25 dark:hidden"
      />
      <img
        src={logoIconDark}
        alt=""
        aria-hidden="true"
        className="mb-4 hidden h-12 w-12 object-contain opacity-40 dark:block"
      />
      <h3 className="mt-2 font-serif text-lg text-foreground">Why this word?</h3>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
        Select a word in the verse to see nearby terms the author could have used instead — and what
        would change if one replaced the other.
      </p>
    </aside>
  );
}
