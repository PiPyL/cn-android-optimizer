# DESIGN.md — CN Android Optimizer Website

## Brand Essence
An audited, zero-root precision hardware field manual and interactive dry-run showcase for Chinese domestic Android phones.

## Art Direction
- **Register:** Brand editorial showcase paired with crisp, restrained technical widgets.
- **Visual Metaphor:** Swiss hardware calibration sheet (daylight legibility, 1px hairlines, tabular diagnostics, zero dark-hacker cliches).
- **Theme:** Light cool slate-tinted alabaster (`--paper: oklch(98.2% 0.004 245)`). Never warm cream or generic purple gradients.

## Design Tokens
- **Neutrals:** `--paper`, `--paper-2`, `--surface`, `--line`, `--line-strong`, `--ink`, `--ink-2`, `--ink-3` (single cool slate hue `245-248`).
- **Accent:** Hardware Calibration Emerald (`--accent: oklch(46% 0.14 162)`), contrast >= 4.5:1 against white ink.
- **Semantic Status:** Verified Emerald (`162`), Beta Amber (`72`), Fallback Slate (`245`), Unsupported / Red-Zone Crimson (`25`).
- **Typography:** `IBM Plex Serif` (display, 500/600) + `IBM Plex Sans` (body, 400/500/600) + `JetBrains Mono` (CLI/package IDs) + `IBM Plex Sans Arabic` (`dir="rtl"`) + `Noto Sans SC` (`zh-Hans`).
- **Shape & Depth:** Single radius scale (`8px` panels, `6px` controls), single depth strategy (1px hairlines + tonal surface steps; tinted shadow only on floating popovers).
- **Motion:** 120ms press, 220ms state transitions (`transform`, `background-color`, `border-color` only), zero scroll-reveal `opacity: 0` gating, full `prefers-reduced-motion` support.

## Voice & Copy Rules
- Plain, concrete, technically verifiable language grounded in `cn-android-optimizer/references/`.
- Zero em-dashes (`—`) in visible UI strings.
- Zero hype cliches ("Elevate", "Seamless", "Unleash", "Empower", "Supercharge", "Next-Gen", "Game-changer").
- Never fabricate metrics, logos, or testimonials.
