# User Experience and Scholarly Trust Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve the reader's scholarly trust, mobile usability, passage navigation, contextual correctness, and accessibility without redesigning the application's established visual identity.

**Architecture:** Keep the existing TanStack Start route and component structure. Add a small analysis-provenance contract at the corpus boundary, make responsive behavior explicit in the existing chrome and reader components, and keep passage/selection state derived from the active route so stale UI cannot contradict the text being read.

**Tech Stack:** TypeScript, React 19, TanStack Start/Router, Tailwind CSS v4, Radix UI/shadcn primitives, Bun/npm, ESLint, Vite.

## Global Constraints

- Preserve the current print-inspired visual design, typography, colour tokens, and brand assets.
- Make small, focused edits; do not migrate styling away from Tailwind CSS.
- Do not introduce a new test framework without user coordination; use lint, production build, and explicit browser checks.
- Keep AI language academically hedged and never present generated material as certain authorial intent.
- Every displayed lexical or contrastive result must identify whether it is curated, AI-generated/cached, or a lexicon fallback.
- Never retain an analysis panel whose originating passage does not match the passage currently displayed.
- Mobile acceptance viewport: 390 x 844 CSS pixels. Desktop acceptance viewport: 1440 x 1200 CSS pixels.

---

## Current User Problems

1. AI synthesis is enabled by default, while curated, generated, cached, and fallback results are visually indistinguishable.
2. Lexical source and English translation provenance are absent from the reader.
3. The mobile header wraps and crowds navigation at 390 px.
4. The expanded mobile passage form pushes scripture below the first viewport.
5. Passage controls do not reflect the active route and expose range complexity before it is needed.
6. The last selected token can remain visible after passage navigation, detaching analysis from its source context.
7. Word interaction and the dotted-underline convention are not sufficiently explained, especially on touch devices.
8. Token buttons and the AI control need clearer accessible names.
9. Imported lexical glosses contain low-quality fragments that should not be presented as polished scholarship.
10. Direct word-analysis links need regression verification on compact viewports.

## File Map

- `src/lib/corpus/types.ts` — add the analysis provenance type returned to the UI.
- `src/lib/corpus/index.ts` — attach provenance to curated, AI/cache, and lexicon results.
- `src/components/word-analysis-panel.tsx` — render provenance, source information, and clearer loading/failure states.
- `src/hooks/use-settings.tsx` — change the first-run AI default if approved by product policy.
- `src/components/site-chrome.tsx` — implement compact mobile chrome and accessible settings controls.
- `src/routes/reader.$ref.tsx` — clear stale analysis, provide compact browse behavior, and keep deep links working.
- `src/components/passage-picker.tsx` — accept current passage state and offer compact/mobile presentation.
- `src/components/bcv-selector.tsx` — initialize controls from the active passage and progressively reveal ranges.
- `src/components/verse-reader.tsx` — add interaction guidance, translation attribution, and descriptive token labels.
- `src/lib/corpus/data/nt/john/1.json` and ingestion/build scripts — repair bad records at their durable source rather than applying display-only patches.
- `src/routes/about.tsx` — explain data sources, AI behavior, and limitations in user-facing language.

---

### Task 1: Add Explicit Analysis Provenance

**Files:**
- Modify: `src/lib/corpus/types.ts`
- Modify: `src/lib/corpus/index.ts`
- Modify: `src/components/word-analysis-panel.tsx`
- Modify: `src/routes/about.tsx`

**Interfaces:**
- Produces: `AnalysisProvenance = { kind: "curated" | "ai" | "cache" | "lexicon"; label: string; source?: string; generatedAt?: string }`.
- Produces: every `WordAnalysis` returned by `getWordAnalysis()` includes `provenance`.
- Consumes: the existing curated analysis map, Gemini/cache result, and lexicon fallback branches.

- [ ] **Step 1: Define the provenance contract**

Add `AnalysisProvenance` to `src/lib/corpus/types.ts` and add a required `provenance` field to `WordAnalysis`. Use the four exact `kind` values above so the UI never infers origin from missing fields.

- [ ] **Step 2: Attach provenance at every return branch**

In `getWordAnalysis()`, return a new object rather than mutating shared entries. Use these labels:

```ts
const provenanceLabels = {
  curated: "Curated analysis",
  ai: "AI-generated analysis",
  cache: "Cached AI analysis",
  lexicon: "Lexicon entry",
} as const;
```

Curated records should name the maintained project dataset. Lexicon results should name the actual dictionary dataset used. The server/cache boundary must return enough metadata to distinguish a fresh Gemini response from a cached one; extend that boundary if necessary rather than guessing in the component.

- [ ] **Step 3: Render provenance next to the panel heading**

Add a compact text badge beneath “Word analysis.” It must remain visible while the panel scrolls and must not rely on colour alone. For AI results, include plain language stating that the output may contain errors.

- [ ] **Step 4: Add source details to the About page**

Describe the original-language corpus, English text source, lexicon, curated analyses, and AI synthesis separately. Do not claim a source that cannot be verified from repository metadata; flag missing metadata for resolution.

- [ ] **Step 5: Verify origin states**

Manually open one curated lemma, one AI/cache lemma, and one lexicon-only lemma. Confirm that all three display the correct origin and that toggling AI changes the origin/result as expected.

- [ ] **Step 6: Run project checks**

Run:

```bash
npm run lint
npm run build
```

Expected: both commands exit successfully with no TypeScript or ESLint errors.

- [ ] **Step 7: Commit**

```bash
git add src/lib/corpus/types.ts src/lib/corpus/index.ts src/components/word-analysis-panel.tsx src/routes/about.tsx
git commit -m "feat: expose analysis provenance"
```

---

### Task 2: Make AI Controls Understandable and Accessible

**Files:**
- Modify: `src/hooks/use-settings.tsx`
- Modify: `src/components/site-chrome.tsx`
- Modify: `src/components/word-analysis-panel.tsx`

**Interfaces:**
- Consumes: `useSettings()` and `updateSettings({ aiSynthesisEnabled })`.
- Produces: an AI control with visible state, `aria-label`, `aria-pressed`, and explanatory copy.

- [ ] **Step 1: Decide and encode first-run policy**

Prefer `aiSynthesisEnabled: false` for new users because generated theological/lexical material should be knowingly enabled. Preserve stored preferences for existing users.

- [ ] **Step 2: Replace the unexplained icon behavior**

Keep the sparkle icon, but expose the state through an accessible label and pressed state:

```tsx
aria-label={aiSynthesisEnabled ? "Disable AI-generated analysis" : "Enable AI-generated analysis"}
aria-pressed={aiSynthesisEnabled}
```

On narrow screens, place the control inside the settings/overflow menu created in Task 3. On desktop, a tooltip may supplement but must not replace the accessible name.

- [ ] **Step 3: Explain disabled AI fallback**

Where the panel currently says “Activate AI synthesis,” add an adjacent action that enables it and states what will happen: a generated contextual comparison may be sent to the configured AI service and cached.

- [ ] **Step 4: Verify keyboard and screen-reader semantics**

Tab to the control, toggle with Space, and confirm focus remains visible. Inspect the accessibility tree or DOM to verify `aria-label` and `aria-pressed` update.

- [ ] **Step 5: Run checks and commit**

```bash
npm run lint
npm run build
git add src/hooks/use-settings.tsx src/components/site-chrome.tsx src/components/word-analysis-panel.tsx
git commit -m "fix: clarify AI analysis controls"
```

---

### Task 3: Repair the Mobile Header

**Files:**
- Modify: `src/components/site-chrome.tsx`

**Interfaces:**
- Produces: a single-line 56 px mobile header with home/brand, Reader, and settings access.

- [ ] **Step 1: Define responsive content priority**

At widths below `md`, show the square logo, a non-wrapping abbreviated or hidden wordmark, the Reader link, and one settings/menu trigger. Move Home, About, AI, and theme actions into the menu where necessary. Keep the existing full navigation at `md` and above.

- [ ] **Step 2: Implement compact chrome with existing primitives**

Use the repository's DropdownMenu or Sheet primitive. Do not add a navigation dependency. Ensure the brand link uses `shrink-0`, the text uses `whitespace-nowrap`, and the menu trigger is at least 40 x 40 px.

- [ ] **Step 3: Verify responsive layout**

At 320, 390, 768, and 1440 px, confirm:

- no wordmark wrapping;
- no horizontal overflow;
- no overlapping controls;
- all destinations remain reachable;
- active-page indication remains understandable.

- [ ] **Step 4: Run checks and commit**

```bash
npm run lint
npm run build
git add src/components/site-chrome.tsx
git commit -m "fix: make site header responsive"
```

---

### Task 4: Put Scripture First on Mobile

**Files:**
- Modify: `src/routes/reader.$ref.tsx`
- Modify: `src/components/passage-picker.tsx`
- Modify: `src/components/bcv-selector.tsx`

**Interfaces:**
- Produces: `PassagePicker` props for the active passage and compact presentation.
- Consumes: the existing `parsePassageRef()` result and passage metadata.

- [ ] **Step 1: Add controlled initialization to the selector**

Add an `initialRef` or parsed-value prop to `BcvSelector`. When the active route is `/reader/john-1`, its controls should show John and chapter 1 rather than “Select a book.” Update controlled state when navigation changes the active reference.

- [ ] **Step 2: Progressively disclose range controls**

Show Book and Chapter first. Put From/To verse and multi-chapter range fields behind an “Add verse or range” action. Preserve all current URL formats and the ten-chapter maximum.

- [ ] **Step 3: Collapse browsing on compact viewports**

Replace the always-expanded mobile picker with a button such as `John 1 · Change passage`. Open the full picker in a Sheet or Collapsible. Keep the desktop left sidebar behavior unchanged.

- [ ] **Step 4: Keep recent passages secondary**

Place Recent inside the compact picker rather than before scripture. Opening a reader URL at 390 x 844 should show the passage title and at least the beginning of verse 1 without requiring a scroll.

- [ ] **Step 5: Verify passage workflows**

Check full chapter, single verse, same-chapter range, and cross-chapter range navigation. Confirm the picker reflects the destination after each navigation and that invalid verse feedback remains visible.

- [ ] **Step 6: Run checks and commit**

```bash
npm run lint
npm run build
git add src/routes/reader.$ref.tsx src/components/passage-picker.tsx src/components/bcv-selector.tsx
git commit -m "fix: prioritize scripture in mobile reader"
```

---

### Task 5: Prevent Stale or Contextless Analysis

**Files:**
- Modify: `src/routes/reader.$ref.tsx`
- Modify: `src/components/word-analysis-panel.tsx`

**Interfaces:**
- Produces: analysis state whose token always belongs to the active `passage.id`.
- Consumes: `w` search state and the currently loaded passage.

- [ ] **Step 1: Remove cross-passage token retention**

Delete the behavior described by “Persist the last valid token/verse.” Derive the selected token exclusively from the current passage and current `w`. If it cannot be found, clear the query parameter and close the analysis rather than showing old content.

- [ ] **Step 2: Display the originating verse**

Show `verse.ref` in the panel heading so users can always see the context being analysed.

- [ ] **Step 3: Preserve valid deep links**

Loading `/reader/john-1?w=john-1-1-4` must select λόγος and open the desktop panel or compact sheet after hydration. Refreshing the page and using browser Back must preserve predictable state.

- [ ] **Step 4: Verify invalid and cross-chapter tokens**

Open a valid selected word, navigate to John 2, and confirm no John 1 analysis remains. Then load a URL containing a token ID absent from the passage and confirm the app recovers without an empty overlay or console exception.

- [ ] **Step 5: Run checks and commit**

```bash
npm run lint
npm run build
git add src/routes/reader.$ref.tsx src/components/word-analysis-panel.tsx
git commit -m "fix: keep word analysis tied to its passage"
```

---

### Task 6: Improve Word Discoverability and Accessibility

**Files:**
- Modify: `src/components/verse-reader.tsx`
- Modify: `src/routes/reader.$ref.tsx`

**Interfaces:**
- Produces: descriptive token-button names and a one-time visible interaction legend.

- [ ] **Step 1: Add descriptive accessible labels**

Each token button should expose its surface form, lemma, and purpose. Use this shape:

```tsx
aria-label={`${t.word ?? t.surface}, lemma ${t.lemma}, open word analysis`}
```

Retain `aria-pressed` for the selected state.

- [ ] **Step 2: Explain interaction before the first verse**

Add concise copy near the reader heading: “Select any original-language word for lexical analysis. Dotted underlines mark entries with curated comparisons.” Do not repeat it for every verse.

- [ ] **Step 3: Increase touch reliability**

Preserve natural inline text, but ensure focus and selected states are not communicated by colour alone. Confirm tokens remain comfortably selectable at 390 px without corrupting Greek/Hebrew spacing or punctuation.

- [ ] **Step 4: Verify keyboard navigation**

Tab through tokens, activate a token with Enter and Space, close the analysis, and verify focus does not disappear behind the sticky header or overlay.

- [ ] **Step 5: Run checks and commit**

```bash
npm run lint
npm run build
git add src/components/verse-reader.tsx src/routes/reader.$ref.tsx
git commit -m "fix: improve word analysis accessibility"
```

---

### Task 7: Identify the English Translation and Corpus Sources

**Files:**
- Modify: `src/lib/corpus/types.ts`
- Modify: corpus chapter metadata or the corpus loader in `src/lib/corpus/index.ts`
- Modify: `src/components/verse-reader.tsx`
- Modify: `src/routes/about.tsx`
- Modify: `README.md`

**Interfaces:**
- Produces: explicit source metadata for original-language and English text.

- [ ] **Step 1: Trace the real English text source**

Inspect ingestion scripts, repository history, licences, and corpus files. Do not infer the translation from wording. If the source cannot be established, label it “English working translation — source verification pending” and create a clear repository follow-up rather than attributing it incorrectly.

- [ ] **Step 2: Add source metadata to the corpus contract**

Represent the English and original-language sources explicitly at passage or corpus level so components do not hard-code `SBLGNT` or `WLC (BHS)` based only on language.

- [ ] **Step 3: Render attribution without clutter**

Place concise source labels in each verse header or the passage header, with fuller licence/source details on About. Avoid repeating long licence names for every verse.

- [ ] **Step 4: Document source and licence status**

Update README and About with verified source names, versions, licences, and any known limitations.

- [ ] **Step 5: Run checks and commit**

```bash
npm run lint
npm run build
git add src/lib/corpus/types.ts src/lib/corpus/index.ts src/components/verse-reader.tsx src/routes/about.tsx README.md
git commit -m "docs: identify reader text sources"
```

---

### Task 8: Repair Lexical Data at the Ingestion Boundary

**Files:**
- Inspect and modify: `scripts/ingest-ot.ts`
- Inspect and modify: the NT/lexicon ingestion script if present
- Modify generated data only through the responsible script where possible
- Validate: `src/lib/corpus/data/nt/john/1.json`
- Validate: `src/lib/corpus/data/lexicon.json`

**Interfaces:**
- Produces: distinct `glosses`, `etymology`, morphology, and source fields instead of mixing them into one display string.

- [ ] **Step 1: Audit representative John 1 records**

At minimum inspect λόγος, καί, εἰμί/ἦν, πρός, θεός, and the article. Compare token morphology with the displayed surface form and identify whether bad values originate in chapter ingestion, lexicon conversion, or curated overrides.

- [ ] **Step 2: Separate lexical fields**

Do not display etymologies such as “from λέγω” as glosses. Store etymology separately or omit it from the concise UI. A gloss must be a usable meaning, and morphology must describe the selected inflected form.

- [ ] **Step 3: Add a lightweight validation command**

Extend an existing build script or create a narrowly scoped validation script that fails on empty lemmas, morphology/part-of-speech contradictions detectable from structured data, and known placeholder-definition patterns such as bare “from …” glosses. Do not introduce a test runner.

- [ ] **Step 4: Regenerate and inspect data**

Run the responsible ingestion/build command, review its diff, and verify that unrelated corpus records did not change unexpectedly. Preserve user changes already present in corpus files.

- [ ] **Step 5: Verify rendered output**

Open John 1:1 and confirm the panel no longer presents “from λέγω,” “apparently,” or a first-person description for ἦν as polished glosses.

- [ ] **Step 6: Run checks and commit**

```bash
npm run lint
npm run build
git add scripts src/lib/corpus/data/nt/john/1.json src/lib/corpus/data/lexicon.json
git commit -m "fix: validate lexical data quality"
```

Before staging, narrow `git add` to the actual responsible scripts/data if unrelated files under `scripts/` are modified.

---

### Task 9: Reduce Analysis-Panel Density

**Files:**
- Modify: `src/components/word-analysis-panel.tsx`

**Interfaces:**
- Produces: scannable Lexical, Contrast, and Examples sections while retaining all existing content.

- [ ] **Step 1: Establish information priority**

Keep lemma, morphology, concise definition, origin badge, and originating verse visible first. Place neighbour details, replacement implications, and examples in labelled collapsible sections using the existing Accordion primitive.

- [ ] **Step 2: Preserve scholarly content and keyboard behavior**

Do not truncate or discard analysis. Accordion triggers must be keyboard accessible, expose expanded state, and remain usable inside the mobile Sheet.

- [ ] **Step 3: Verify desktop reading width**

At 1440 px with both sidebars open, confirm the main English and Greek text remains readable and the panel does not require horizontal scrolling.

- [ ] **Step 4: Run checks and commit**

```bash
npm run lint
npm run build
git add src/components/word-analysis-panel.tsx
git commit -m "refactor: make analysis panel easier to scan"
```

---

### Task 10: End-to-End Acceptance Pass

**Files:**
- Modify only files needed to resolve defects discovered by this pass.

- [ ] **Step 1: Run static verification**

```bash
npm run lint
npm run build
git diff --check
```

Expected: all commands exit successfully.

- [ ] **Step 2: Verify desktop core journey at 1440 x 1200**

1. Open the home page.
2. Enter John 1 through the Reader action.
3. Select λόγος.
4. Confirm the analysis origin, verse context, morphology, and sources are visible.
5. Collapse and reopen each sidebar.
6. Navigate to John 2 and confirm the John 1 selection is cleared.
7. Use browser Back and confirm state is understandable and URL-driven.

- [ ] **Step 3: Verify mobile core journey at 390 x 844**

1. Confirm the header stays on one line without horizontal scrolling.
2. Confirm scripture appears in the first viewport.
3. Open Change passage, navigate to a different chapter, and confirm the picker reflects it.
4. Select a word and confirm the analysis Sheet opens.
5. Close the Sheet and confirm focus returns to the selected word.
6. Load a selected-word deep link directly and confirm the Sheet opens after hydration.

- [ ] **Step 4: Verify accessibility basics**

Navigate the header, passage picker, token list, analysis panel, accordions, and close controls using only the keyboard. Confirm visible focus, descriptive accessible names, logical heading order, and no keyboard trap.

- [ ] **Step 5: Verify light and dark themes**

Repeat the main reader and analysis checks in both themes. Ensure badges, focus rings, dotted underlines, disabled controls, and disclaimers meet readable contrast expectations.

- [ ] **Step 6: Review the final diff for scope and user changes**

Use `git status --short` and `git diff --stat`. Do not stage or rewrite unrelated pre-existing changes, especially current corpus, roadmap, and ingestion work.

- [ ] **Step 7: Commit final integration fixes**

```bash
git add <only-files-changed-by-this-task>
git commit -m "fix: complete reader usability acceptance pass"
```

## Definition of Done

- Users can tell where every analysis came from and whether AI produced it.
- The English and original-language text sources are identified or explicitly marked as unresolved.
- The 390 px header does not wrap or overflow.
- Scripture appears in the first mobile viewport; browsing controls are available on demand.
- Passage controls reflect the active reference and advanced ranges are progressively disclosed.
- Analysis never survives into an unrelated passage.
- A selected-word deep link works after refresh on desktop and mobile.
- Token actions and AI settings have descriptive accessible names and keyboard behavior.
- Representative John 1 lexical records no longer expose ingestion fragments as polished glosses.
- `npm run lint`, `npm run build`, and `git diff --check` pass.

## Execution Notes for the Next Agent

- Read `AGENTS.md`, `README.md`, and this plan before editing.
- The worktree already contains unrelated user changes. Preserve them and inspect diffs before staging.
- Execute tasks in order because later UI tasks depend on the provenance and route-state contracts established earlier.
- If source/licence provenance cannot be proven locally, stop that task with a precise evidence report rather than inventing attribution.
- Do not add authentication, bookmarks, search, or unrelated roadmap features as part of this plan.
