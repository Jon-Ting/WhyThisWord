# Brand asset map

The current identity uses a compact `W?` monogram and serif wordmark in deep navy, warm gold, and ivory. SVG is the source format so the artwork stays crisp at interface and display sizes.

| Asset                                                                       | Use                                                                |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `assets/logos/brand-primary-light.svg` / `brand-primary-dark.svg`           | Full primary logo with tagline; used on the home page.             |
| `assets/logos/brand-horizontal-light.svg` / `brand-horizontal-dark.svg`     | Horizontal brand lockup for documentation and narrow placements.   |
| `assets/logos/brand-mark-light.svg` / `brand-mark-dark.svg`                 | Transparent standalone monogram.                                   |
| `assets/logos/brand-icon-square-light.svg` / `brand-icon-square-dark.svg`   | Square app icon; used in the site header.                          |
| `assets/logos/brand-icon-rounded-light.svg` / `brand-icon-rounded-dark.svg` | Rounded icon; used in the word-analysis empty state.               |
| `assets/logos/favicon.svg`                                                  | Theme-aware browser favicon, linked from the root route.           |
| `public/favicon.ico`                                                        | Multi-size ICO fallback for browsers that do not use SVG favicons. |

Light and dark assets are selected with the app's `dark` theme class. The standalone favicon artwork also responds to the browser's preferred color scheme. Existing PNG logo files remain in the repository but are no longer used by the app.
