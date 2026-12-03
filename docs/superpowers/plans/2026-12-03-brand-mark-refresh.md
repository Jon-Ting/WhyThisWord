# Brand Mark Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status:** Shipped — 2026-12-04. All tasks complete; `bun run build` passes and every asset path below is present in the working tree. Retained as the record of how the `W?` brand family was introduced.

**Goal:** Replace the Why This Word logo family with crisp, coordinated vector marks and fix favicon delivery.

**Architecture:** Add a small set of standalone SVG assets for the `W?` monogram and full wordmark, each in light and dark palettes. Update the existing React consumers to use the new assets and add explicit favicon links in the root route; leave current PNGs untouched to preserve uncommitted edits.

**Tech Stack:** SVG, React, TanStack Router metadata, Markdown.

**Spec:** `docs/superpowers/specs/2026-12-03-brand-mark-refresh-design.md`

## Global Constraints

- Keep the identity scholarly and readable in the app's existing print-inspired interface.
- Use a distinctive, compact `W?` monogram as the core mark, paired with a refined serif wordmark.
- Produce coordinated light and dark variants, square and rounded app-icon treatments, and a standards-based favicon set.
- Keep a restrained scholarly palette, using the existing deep navy and warm gold as the initial colors.
- Keep the change to brand assets and their integration points; do not redesign application screens or UI iconography.
- Preserve existing uncommitted user changes while replacing the relevant logo assets deliberately.

## Review Focus

- Tiny favicon rendering: `favicon.svg` and `favicon.ico` retain a recognizable `W?` silhouette at 16 and 32 pixels.
- Light and dark theme choice: header, home page, and empty state select the matching SVG asset.
- Transparent background handling: square and rounded icon compositions retain their intended shapes without halos.
- Browser metadata selection: the root route advertises both SVG color-scheme variants and the ICO fallback.
- Existing worktree edits: no pre-existing modified PNG, component, or corpus files are discarded or reformatted.

---

### Task 1: Create the vector brand family

**Files:**

- Create: `assets/logos/brand-mark-light.svg`
- Create: `assets/logos/brand-mark-dark.svg`
- Create: `assets/logos/brand-icon-square-light.svg`
- Create: `assets/logos/brand-icon-square-dark.svg`
- Create: `assets/logos/brand-icon-rounded-light.svg`
- Create: `assets/logos/brand-icon-rounded-dark.svg`
- Create: `assets/logos/brand-primary-light.svg`
- Create: `assets/logos/brand-primary-dark.svg`
- Create: `assets/logos/brand-horizontal-light.svg`
- Create: `assets/logos/brand-horizontal-dark.svg`
- Create: `assets/logos/favicon.svg`

**Interfaces:**

- Produces standalone SVGs that React imports as URL assets and the browser can use as favicon artwork.

- [x] Draw a compact custom serif `W?` mark with a warm-gold question mark and deep-navy or ivory letterform, using SVG paths so it is independent of installed fonts.
- [x] Compose square and rounded icons around the same mark, using ivory backgrounds in the light set and deep-navy backgrounds in the dark set.
- [x] Compose full wordmarks with “Why This Word” in a restrained serif treatment; keep the warm-gold accent on “Word”.
- [x] Keep all artwork crisp at 16 px and include a viewBox and accessible title for standalone SVG use.
- [x] Make `favicon.svg` a compact standalone rendering of the monogram suited to browser tabs.

### Task 2: Wire the assets into app and favicon metadata

**Files:**

- Modify: `src/routes/__root.tsx`
- Modify: `src/routes/index.tsx`
- Modify: `src/components/site-chrome.tsx`
- Modify: `src/components/word-analysis-panel.tsx`
- Create or replace: `public/favicon.ico`

**Interfaces:**

- `src/routes/__root.tsx` provides favicon links through the existing TanStack `head()` metadata.
- Existing logo consumers continue to receive imported asset URL strings.

- [x] Add favicon links for `favicon.svg` in light and dark color schemes and an ICO fallback.
- [x] Replace home-page primary-logo imports with the new light and dark wordmark SVGs.
- [x] Replace header and empty-state icon imports with the new square and rounded SVG variants, retaining the existing theme-selection logic.
- [x] Replace the malformed Targa-encoded `public/favicon.ico` with a valid ICO derived from the new vector mark, without adding a runtime dependency.
- [x] Keep the current layout, image sizing, and all unrelated component behavior unchanged.

### Task 3: Update brand documentation and check the asset set

**Files:**

- Modify: `README.md`
- Modify: `docs/logo-improvement.md`

**Interfaces:**

- Documentation references the new SVG paths and explains their light/dark and icon/wordmark uses.

- [x] Update README brand examples to use the new wordmark and icon assets.
- [x] Replace the completed PNG migration and favicon suggestions in `docs/logo-improvement.md` with the resulting asset map and remaining relevant notes.
- [x] Confirm all imported and documented new asset paths exist and that `public/favicon.ico` is recognized as an ICO file.
- [x] Run `bun run build` and confirm it completes successfully.
