import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { cn } from "@/lib/utils";
import type { Verse, CorpusToken } from "@/lib/corpus";
import {
  getPassage,
  getAdjacentChapters,
  parsePassageRef,
  PassageRangeTooLargeError,
} from "@/lib/corpus";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { PassagePicker } from "@/components/passage-picker";
import { VerseReader } from "@/components/verse-reader";
import { WordAnalysisPanel } from "@/components/word-analysis-panel";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useNavigate } from "@tanstack/react-router";
import { recordRecentPassage } from "@/hooks/use-recent-passages";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ChevronDown,
  PanelLeftClose,
  PanelRightClose,
  PanelLeftOpen,
  PanelRightOpen,
} from "lucide-react";

function useIsCompact() {
  const [isCompact, setIsCompact] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 1023px)");
    const onChange = () => setIsCompact(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return isCompact;
}

const searchSchema = z.object({
  w: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/reader/$ref")({
  validateSearch: searchSchema,
  // Corpus chapter JSON is served as static assets under /corpus/...; the
  // loader fetches them via relative URLs, which only resolve in the browser.
  // Disabling SSR also prevents the Cloudflare Worker from doing any corpus
  // I/O at request time (avoids Error 1102).
  ssr: false,
  loader: async ({ params }) => {
    console.log(`[Reader] Loading passage for slug: ${params.ref}`);
    const passage = await getPassage(params.ref);
    if (!passage) {
      console.warn(`[Reader] Passage not found for slug: ${params.ref}`);
      throw notFound();
    }
    console.log(`[Reader] Loaded passage: ${passage.ref} (${passage.verses.length} verses)`);
    return { passage };
  },
  head: ({ loaderData, params }) => {
    const title = loaderData
      ? `${loaderData.passage.ref} — Why This Word`
      : params?.ref
        ? `${params.ref} — Why This Word`
        : "Reader — Why This Word";
    const description = loaderData
      ? `${loaderData.passage.ref}: ${loaderData.passage.description}`
      : "Original-language Bible reader with morphology and word analysis.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  notFoundComponent: NotFound,
  errorComponent: ErrorView,
  component: ReaderPage,
});

function ReaderPage() {
  const { passage } = Route.useLoaderData();
  const search = Route.useSearch();
  const { w } = search;
  const navigate = useNavigate({ from: Route.fullPath });
  const isCompact = useIsCompact();
  const parsedRef = useMemo(() => parsePassageRef(passage.id), [passage.id]);

  // Panel state starts from the server-rendered defaults and only reads
  // localStorage after mount, so the first client render matches the SSR HTML.
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(false);
  const [panelsHydrated, setPanelsHydrated] = useState(false);
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);

  useEffect(() => {
    try {
      const storedLeft = localStorage.getItem("reader.leftOpen");
      if (storedLeft !== null) setLeftOpen(JSON.parse(storedLeft));
    } catch {
      /* ignore */
    }
    try {
      const storedRight = localStorage.getItem("reader.rightOpen");
      if (storedRight !== null) setRightOpen(JSON.parse(storedRight));
    } catch {
      /* ignore */
    }
    setPanelsHydrated(true);
  }, []);

  useEffect(() => {
    if (!panelsHydrated) return;
    try {
      localStorage.setItem("reader.rightOpen", JSON.stringify(rightOpen));
    } catch {
      /* ignore */
    }
  }, [rightOpen, panelsHydrated]);

  useEffect(() => {
    if (!panelsHydrated) return;
    try {
      localStorage.setItem("reader.leftOpen", JSON.stringify(leftOpen));
    } catch {
      /* ignore */
    }
  }, [leftOpen, panelsHydrated]);

  // Auto-open the analysis panel when a word is selected
  useEffect(() => {
    if (w) setRightOpen(true);
  }, [w]);

  useEffect(() => {
    console.log(`[Reader] Recording recent passage: ${passage.ref}`);
    recordRecentPassage({
      id: passage.id,
      ref: passage.ref,
      title: passage.title,
    });
  }, [passage.id, passage.ref, passage.title]);

  // Auto-scroll to the first verse of a range when the page loads
  useEffect(() => {
    if (!parsedRef?.startVerse) return;
    const target = passage.verses.find((v: { ref: string }) => {
      const numMatch = v.ref.match(/:(\d+)$/);
      return numMatch && parseInt(numMatch[1], 10) === parsedRef.startVerse;
    });
    if (target) {
      const el = document.getElementById(target.ref);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsedRef?.startVerse, passage.id]);

  const selectedTokenAndVerse = useMemo(() => {
    if (!w) return null;
    for (const v of passage.verses as Verse[]) {
      const found = v.tokens.find((t: CorpusToken) => t.id === w);
      if (found) return { token: found, verse: v };
    }
    return null;
  }, [w, passage]);

  useEffect(() => {
    if (w && !selectedTokenAndVerse) {
      console.warn(`[Reader] Clearing token absent from active passage: ${w}`);
      navigate({ search: { ...search, w: undefined }, replace: true, resetScroll: false });
    }
  }, [navigate, search, selectedTokenAndVerse, w]);

  const adjacent = useMemo(() => {
    const adj = getAdjacentChapters(passage.id);
    console.log(`[Reader] Adjacent chapters for ${passage.id}:`, adj);
    return adj;
  }, [passage.id]);
  const isPartial = parsedRef?.startVerse !== undefined || parsedRef?.endChapter !== undefined;
  const fullChapterId =
    parsedRef?.startVerse !== undefined
      ? `${parsedRef.bookId}-${parsedRef.startChapter}`
      : passage.id;

  const selectToken = (tokenId: string) => {
    console.log(`[Reader] Word selected: ${tokenId}`);
    navigate({ search: { ...search, w: tokenId }, replace: true, resetScroll: false });
  };
  const closePanel = () => {
    console.log("[Reader] Closing analysis panel");
    navigate({ search: { ...search, w: undefined }, replace: true, resetScroll: false });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <div
        className={cn(
          "mx-auto grid max-w-7xl grid-cols-1 gap-px",
          leftOpen && rightOpen && "lg:grid-cols-[18rem_minmax(0,1fr)_24rem]",
          leftOpen && !rightOpen && "lg:grid-cols-[18rem_minmax(0,1fr)]",
          !leftOpen && rightOpen && "lg:grid-cols-[minmax(0,1fr)_24rem]",
          !leftOpen && !rightOpen && "lg:grid-cols-[1fr]",
        )}
      >
        {leftOpen && (
          <aside className="hidden border-r border-border/70 lg:block">
            <div className="relative sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto px-6 py-8">
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                aria-label="Collapse passage picker"
                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
              <PassagePicker activeRef={passage.id} />
            </div>
          </aside>
        )}

        <main className="min-w-0 px-6 py-10 md:px-10">
          <div className="mb-5 lg:hidden">
            <Sheet open={mobilePickerOpen} onOpenChange={setMobilePickerOpen}>
              <button
                type="button"
                onClick={() => setMobilePickerOpen(true)}
                className="inline-flex min-h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent"
                aria-label={`Change passage, currently ${passage.ref}`}
              >
                <span className="truncate">{passage.ref} · Change passage</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
              <SheetContent side="left" className="w-[min(24rem,92vw)] overflow-y-auto p-6">
                <SheetTitle>Change passage</SheetTitle>
                <SheetDescription>
                  Select a book, chapter, verse, or recent passage.
                </SheetDescription>
                <div className="mt-6">
                  <PassagePicker
                    activeRef={passage.id}
                    onNavigate={() => setMobilePickerOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {(!leftOpen || !rightOpen) && (
            <div className="mb-4 hidden items-center gap-2 lg:flex">
              {!leftOpen && (
                <button
                  type="button"
                  onClick={() => setLeftOpen(true)}
                  aria-label="Show passage picker"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                  Passages
                </button>
              )}
              {!rightOpen && (
                <button
                  type="button"
                  onClick={() => setRightOpen(true)}
                  aria-label="Show word analysis"
                  className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  Analysis
                  <PanelRightOpen className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          <header className="mb-6">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {passage.title}
            </p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-foreground md:text-4xl">
              {passage.ref}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Select a word to ask why the author used it — and what a near-synonym would have
              changed. Dotted underlines mark words with prepared comparisons.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Original text: {passage.sources.original.label}. English text:{" "}
              {passage.sources.english.label}.
            </p>
          </header>

          {/* Chapter navigation */}
          <div className="mb-10 flex flex-wrap items-center gap-2">
            {adjacent.prev ? (
              <Link
                to="/reader/$ref"
                params={{ ref: adjacent.prev.id }}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <ChevronLeft className="h-4 w-4" />
                {adjacent.prev.ref}
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-md border border-border bg-muted/40 px-3 text-sm font-medium text-muted-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </span>
            )}

            {isPartial ? (
              <Link
                to="/reader/$ref"
                params={{ ref: fullChapterId }}
                search={w ? { w } : undefined}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <BookOpen className="h-4 w-4" />
                Read full chapter
              </Link>
            ) : null}

            {adjacent.next ? (
              <Link
                to="/reader/$ref"
                params={{ ref: adjacent.next.id }}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                {adjacent.next.ref}
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-md border border-border bg-muted/40 px-3 text-sm font-medium text-muted-foreground"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </span>
            )}
          </div>

          <div className="space-y-14">
            {(passage.verses as Verse[]).map((verse) => (
              <div key={verse.ref} id={verse.ref} className="scroll-mt-20">
                <VerseReader
                  verse={verse}
                  selectedTokenId={w ?? null}
                  onSelectToken={selectToken}
                />
              </div>
            ))}
          </div>

          {/* Bottom chapter navigation */}
          <div className="mt-14 flex flex-wrap items-center gap-2 border-t border-border pt-8">
            {adjacent.prev ? (
              <Link
                to="/reader/$ref"
                params={{ ref: adjacent.prev.id }}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <ChevronLeft className="h-4 w-4" />
                {adjacent.prev.ref}
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-md border border-border bg-muted/40 px-3 text-sm font-medium text-muted-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </span>
            )}

            {isPartial ? (
              <Link
                to="/reader/$ref"
                params={{ ref: fullChapterId }}
                search={w ? { w } : undefined}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <BookOpen className="h-4 w-4" />
                Read full chapter
              </Link>
            ) : null}

            {adjacent.next ? (
              <Link
                to="/reader/$ref"
                params={{ ref: adjacent.next.id }}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                {adjacent.next.ref}
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-md border border-border bg-muted/40 px-3 text-sm font-medium text-muted-foreground"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </span>
            )}
          </div>
        </main>

        {rightOpen && (
          <aside className="hidden border-l border-border/70 lg:block">
            <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
              <WordAnalysisPanel
                token={selectedTokenAndVerse?.token ?? null}
                verse={selectedTokenAndVerse?.verse ?? null}
                onClose={closePanel}
                onCollapse={() => setRightOpen(false)}
              />
            </div>
          </aside>
        )}
      </div>

      {/* Mobile/tablet sheet — only mount on compact viewports so the
          overlay doesn't cover the desktop right-column panel. */}
      {isCompact ? (
        <Sheet
          open={!!selectedTokenAndVerse}
          onOpenChange={(open) => {
            if (!open) closePanel();
          }}
        >
          <SheetContent side="right" className="w-full max-w-md p-0" showCloseButton={false}>
            <VisuallyHidden.Root>
              <SheetTitle>Word analysis</SheetTitle>
              <SheetDescription>
                Lexical and contrastive notes for the selected Greek word.
              </SheetDescription>
            </VisuallyHidden.Root>
            <WordAnalysisPanel
              token={selectedTokenAndVerse?.token ?? null}
              verse={selectedTokenAndVerse?.verse ?? null}
              onClose={closePanel}
            />
          </SheetContent>
        </Sheet>
      ) : null}

      <SiteFooter />
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-serif text-3xl">Passage not found</h1>
        <p className="mt-3 text-muted-foreground">
          That reference isn't in the prototype dataset yet, or the URL format is unrecognised.
        </p>
        <Link
          to="/reader/$ref"
          params={{ ref: "john-1" }}
          className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Go to John 1:1
        </Link>
      </div>
    </div>
  );
}

function ErrorView({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const err = error instanceof Error ? error : new Error(String(error));
  const isRangeTooLarge = err.name === "PassageRangeTooLargeError";

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-serif text-2xl">
          {isRangeTooLarge ? "Passage range too large" : "Something went wrong"}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {isRangeTooLarge
            ? err.message
            : "An unexpected error occurred while loading this passage. Please try again."}
        </p>
        {isRangeTooLarge ? (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-md border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              Go home
            </Link>
            <Link
              to="/reader/$ref"
              params={{
                ref: `${(err as unknown as PassageRangeTooLargeError).bookId}-${(err as unknown as PassageRangeTooLargeError).startChapter}`,
              }}
              className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Read start chapter
            </Link>
          </div>
        ) : (
          <button
            onClick={() => reset()}
            className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
