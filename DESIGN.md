# Design System — Five-Year Horizon (2026–2031)

## 1. Visual Thesis
A personal five-year countdown is lived with for nearly two thousand days. The interface borrows from precision horology and quiet editorial stationery rather than consumer SaaS dashboards: matte obsidian surfaces, architectural 1px hairlines, tabular numerals, and a single brushed-brass accent reserved strictly for elapsed time, primary actions, and keyboard focus.

## 2. Color Tokens (`src/styles/tokens.css`)
All text pairings meet WCAG 2.1 AA (`>= 4.5:1`) or AAA (`>= 7.0:1`).

| Token | Value | Role | Verified Contrast |
| --- | --- | --- | --- |
| `--bg-canvas` | `#0E0E10` | Primary viewport ground | — |
| `--bg-surface` | `#151518` | Clock instrument rail and journal container | — |
| `--bg-subtle` | `#1C1C21` | Input wells and subtle hover fills | — |
| `--border-hairline` | `#27272C` | Structural 1px dividers and container edges | — |
| `--border-strong` | `#3A3A42` | Interactive hover/active borders | — |
| `--ink-primary` | `#F2F0EB` | Headings, numerals, primary journal prose | `16.9:1` on canvas |
| `--ink-secondary` | `#A8A59D` | Body copy, labels, email identity | `7.4:1` on surface |
| `--ink-muted` | `#8B8880` | Unit captions, timestamps, counts | `5.15:1` on surface / `4.79:1` on subtle |
| `--accent` | `#D4A359` | Elapsed bar fill, primary CTA, `:focus-visible` ring | `8.0:1` on surface |
| `--accent-hover` | `#E0B470` | Primary CTA hover fill | — |
| `--accent-ink` | `#12110E` | Text inside `--accent` buttons | `8.26:1` on accent |
| `--status-ok` | `#7FB685` | Saved confirmation & sign-in link sent | `7.75:1` on surface |
| `--status-error` | `#E88484` | Actionable load/save/auth error messages | `7.00:1` on surface |

## 3. Typography
- **Display & Editorial (`--font-serif`)**: `Newsreader`, Georgia, serif — used for the identity heading, milestone banner, and focused journal writing.
- **Interface (`--font-sans`)**: `Plus Jakarta Sans`, system-ui, sans-serif — labels, controls, form inputs, and helper copy.
- **Horological Numerals (`--font-mono`)**: `JetBrains Mono`, ui-monospace, monospace — always paired with `font-variant-numeric: tabular-nums lining-nums` on every counter, percentage, date stamp, and word/character count.
- **Prose Measure**: Journal content and explanatory copy stay within `55ch–68ch` for comfortable sustained reading and writing.

## 4. Layout & Spacing Discipline
- Single centered editorial column (`max-width: 820px`) with aligned left and right edges across header, clock rail, horizon bar, journal panel, and footer.
- Macro-spacing between major bands (`clamp(2.5rem, 6vw, 4rem)`), tight micro-spacing inside controls (`8px–16px`).
- Zero nested cards, zero ambient gradient blobs, zero glassmorphism, zero decorative status pills, and zero UI emojis.

## 5. Motion & Accessibility
- Quiet transitions only: `160ms ease-out` on color, border, and background; `scale(0.985)` press response on active buttons.
- Every interactive control supports full keyboard navigation and displays a crisp `2px solid var(--accent)` `:focus-visible` ring with `2px` offset.
- `@media (prefers-reduced-motion: reduce)` disables all transitions and animations.
