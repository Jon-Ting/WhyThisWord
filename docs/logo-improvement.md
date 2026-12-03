1. Fix dark-mode logo support everywhere
   Only the home page ( index.tsx ) switches between primary-light.png and primary-dark.png . The header ( site-chrome.tsx ) hardcodes icon-square-light.png and the word-analysis empty state ( word-analysis-panel.tsx ) hardcodes icon-rounded-light.png . These should also respond to dark mode — e.g.:
   // tsx
   <img src={logoIconLight} className="h-6 w-6 dark:hidden" />
   <img src={logoIconDark} className="hidden h-6 w-6 dark:block" />
2. Replace PNGs with SVGs for crisp scaling
   You have 9 PNG logo files. Switching to SVG would:

- Eliminate blurriness on retina displays (the header icon is only 24×24px, which is where PNG softness is most noticeable)
- Allow CSS styling — you could use currentColor fills so a single SVG adapts to both light and dark themes, halving your asset count
- Make the favicon scale perfectly across all device sizes

3. Reconsider the empty-state opacity
   In word-analysis-panel.tsx , the empty-state logo is at opacity-25 (light) / opacity-40 (dark). At that level it reads as a smudge rather than an intentional design element. Consider opacity-60 – 70 so it still feels muted but actually registers as a logo.
4. Unify the header branding
   Right now the header manually pairs a 24px icon with the text "Why This Word". The horizontal-light.png / horizontal-dark.png assets exist but aren't used anywhere. Using the horizontal logo in the header would:

- Give you precise control over letter-spacing and lockup
- Eliminate the tiny gap between icon and text ( gap-2.5 ) that can feel slightly off-kilter
- Let the brand mark breathe at larger sizes

5. Add a subtle hover state to the header logo link
   The header logo is the primary way home, but it has no hover feedback. A very subtle scale ( hover:scale-[1.02] ) or opacity shift would signal interactivity.
6. Use srcset or responsive sizes for the hero logo
   On the home page, primary-light.png is rendered at h-20 (80px). If the source PNG is much larger, you're shipping unnecessary bytes. If it's exactly 80px, it'll be soft on 2× displays. Either export at 160px for retina, or better, switch to SVG.
7. Consider a single dynamic favicon
   You have favicon.png . An SVG favicon with media="(prefers-color-scheme: dark)" support would let the icon stay crisp and adapt to the user's system theme automatically.
