# Brand mark refresh design

## Intent

Refresh the Why This Word logo and icon family because the current favicon is broken and the visual identity needs a cohesive update. Keep the identity scholarly and readable in the app's existing print-inspired interface.

## Scope

- Redesign the primary wordmark, horizontal lockup, app icons, and browser favicon as one coherent family.
- Replace the malformed `public/favicon.ico` and ensure the document head links the new favicon.
- Keep the change to brand assets and their integration points; do not redesign application screens or UI iconography.
- Preserve existing uncommitted user changes while replacing the relevant logo assets deliberately.

## Approaches

1. Refine the Bible and magnifying-glass emblem. This keeps the current concept but remains detail-heavy at favicon size.
2. Build a typographic `W?` monogram and matching serif wordmark. This gives the smallest icon a clear silhouette and retains the app's editorial character. **Recommended default.**
3. Create a new abstract Greek-text symbol. This gives the broadest visual change but risks being less immediately legible and less tied to the app name.

The user asked for a whole visual refresh and selected no specific approach before the draft was prepared. The `W?` route is a proposal, not an approved choice.

## Proposed design

Use a distinctive, compact `W?` monogram as the core mark, paired with a refined serif wordmark for full-size uses. Draw the mark as clean vector artwork that stays recognizable at 16 px. Produce coordinated light and dark variants, square and rounded app-icon treatments, and a standards-based favicon set. Keep a restrained scholarly palette, using the existing deep navy and warm gold as the initial colors to avoid an unrelated palette shift.

## Constraints and calls left to the builder

- Use repository-native SVG for crisp scaling and theme variants; use a generated ICO only for browser compatibility if needed.
- Update every existing app reference to the logo family and the root document's favicon links.
- Preserve the existing PNG files unless the replacement set is approved; inspect and report pre-existing worktree edits before replacing any.
- Include the new asset paths and intended uses in the existing logo documentation.
- No app behavior, layout, or unrelated brand messaging changes.
