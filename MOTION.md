# TarsOnlineCafe motion

Extends `DESIGN.md` (paper system). It does not override it: cream/oat/packaging grounds, Graphite Ink rules, square corners (0px), Inter, no gradients or glass, amber only as a small accent, reduced-motion respected. Motion here is the paper equivalent of turning a ledger page: slow to start settling, quiet, never bouncy.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--toc-ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances, reveals, hover-in (default) |
| `--toc-ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)` | Moves between two on-screen states |
| `--toc-ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Exits only (faster out than in) |
| `--toc-dur-fast` | 180ms | Hover/focus colour, underline, border shift |
| `--toc-dur-ui` | 240ms | Menus, toggles, small state changes |
| `--toc-dur-ui-slow` | 320ms | Panels, nav drawer |
| `--toc-dur-reveal` | 600–900ms | Scroll reveals (rows, images) |
| `--toc-dur-hero` | 1100ms | Brand mark reveal, hero settle |

Rules: UI 180–320ms. Reveals 600–1200ms. Nothing over 1200ms except slow ambient loops (the 7s video) and the 9s mark breathe. Animate `opacity`, `transform`, `clip-path` only; never `width`, `height`, `top`, `margin`.

## Where motion belongs

- **Brand mark** (`motion/AnimatedMark.tsx` + `animated-mark.css`, or `motion/animated-mark.svg`): one-shot reveal on load, 1100ms, bottom-to-top clip wipe plus fade and a 0.985→1 settle. Optional `breathe` (opacity 1↔0.9, scale 1↔1.012, 9s). Once per page, in the hero or nav only.
- **Ledger rows / list items on scroll**: fade in + translateY 8px→0, 700ms ease-out, stagger 60ms per row, max 5 staggered items then all together. Trigger with IntersectionObserver at ~15% visible, once (don't replay on scroll back).
- **Hairlines drawing in**: `transform: scaleX(0→1)` with `transform-origin: left`, 800ms ease-out. Keep the 1px Graphite Ink / Hairline colour; no colour change.
- **Card hover** (pointer devices only, inside `@media (hover: hover)`): border goes from Hairline `#d6d5cc` to Graphite Ink `#21201c`, plus a 1px translateY lift. 180ms. DESIGN.md says no card shadows; if a shadow is wanted at all, keep it to `0 1px 0 rgba(33,32,28,.06)` and only on hover. Square corners stay square.
- **Image / cover reveals**: `clip-path: inset(0 0 100% 0)` → `inset(0)` or a 1.02→1 scale inside an `overflow: hidden` square frame, 900ms ease-out. No blur.
- **CTA amber underline sweep**: underline drawn with a 1px Amber Glass `#945c26` pseudo-element, `scaleX(0→1)` from the left, 240ms ease-out. Underline only; never fill the button amber.

## Reduced motion

`@media (prefers-reduced-motion: reduce)`: disable reveals, breathe, parallax and the ambient video (show `video/ambient-loop-poster-1280x720`); keep instant state changes for hover/focus colour. Hero falls back to the static poster / packaging field per DESIGN.md.

## Avoid

- Layout shift: reserve space for images/embeds (`width`/`height` or `aspect-ratio`); don't animate layout properties.
- Scroll-jacking or pinned/overridden scroll, especially on the ledger scroll.
- Parallax that moves faster than scroll or on large areas (nausea); if used at all, ≤ 8% offset on decorative layers only.
- Animating everything at once; more than one accent (amber) animation per view.
- Bounce, elastic, spring overshoot, spinning logos.
- Autoplay video with sound (the ambient loop is delivered muted, no audio track).
- Low-contrast text over images: keep text on the cream panel, never directly on a photo.
- Tap targets under 44×44px.
- Hover-only affordances on touch devices.
- Missing focus states: keep the 1px amber focus ring, offset, from DESIGN.md.
