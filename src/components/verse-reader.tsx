import { cn } from "@/lib/utils";
import type { Verse } from "@/lib/corpus";
import { hasCuratedAnalysis } from "@/lib/corpus";

interface VerseReaderProps {
  verse: Verse;
  selectedTokenId: string | null;
  onSelectToken: (tokenId: string) => void;
}

export function VerseReader({ verse, selectedTokenId, onSelectToken }: VerseReaderProps) {
  const isHebrew = verse.language === "hebrew" || verse.language === "aramaic";
  const direction = isHebrew ? "rtl" : "ltr";

  return (
    <article className="space-y-6">
      <header className="flex items-baseline justify-between">
        <h2 className="font-serif text-sm uppercase tracking-[0.18em] text-muted-foreground">
          {verse.ref}
        </h2>
        {verse.sources ? (
          <span className="text-xs text-muted-foreground">{verse.sources.original.label}</span>
        ) : null}
      </header>

      <p className="font-serif text-2xl leading-relaxed text-reader-ink md:text-[1.7rem]">
        {verse.englishText}
      </p>

      <div className={cn("border-t border-border/60 pt-6", isHebrew && "text-right")}>
        <p
          dir={direction}
          className={cn(
            "text-2xl leading-loose md:text-[1.9rem]",
            isHebrew ? "font-hebrew text-foreground" : "font-greek text-greek-ink",
          )}
        >
          {verse.tokens.map((t, i) => {
            const isSelected = selectedTokenId === t.id;
            const isClickable = !!(t.lemma && t.lemma.length > 0);
            const isCurated = isClickable && hasCuratedAnalysis(t.lemma);

            return (
              <span key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    console.log(`[VerseReader] Token clicked: ${t.lemma || t.surface} (${t.id})`);
                    onSelectToken(t.id);
                  }}
                  aria-label={`${t.word ?? t.surface}, lemma ${t.lemma}, open word analysis`}
                  aria-pressed={isSelected}
                  disabled={!isClickable}
                  className={cn(
                    "rounded-sm px-0.5 transition-colors",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isSelected
                      ? "bg-accent-scholar/15 text-accent-scholar underline decoration-accent-scholar/70 decoration-1 underline-offset-[6px] ring-1 ring-accent-scholar/50"
                      : isCurated
                        ? "cursor-pointer border-b border-dotted border-accent-scholar/70 text-foreground hover:bg-accent hover:border-solid hover:border-accent-scholar"
                        : isClickable
                          ? "cursor-pointer hover:bg-accent hover:text-foreground hover:underline hover:decoration-accent-scholar/30 hover:underline-offset-[6px]"
                          : "cursor-default opacity-60",
                    isHebrew ? "text-foreground/90" : "text-greek-ink/90",
                  )}
                >
                  {t.word ?? t.surface}
                </button>
                {t.punctuationAfter ?? ""}
                {i < verse.tokens.length - 1 ? " " : ""}
              </span>
            );
          })}
        </p>
      </div>
    </article>
  );
}
