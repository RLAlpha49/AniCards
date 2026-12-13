---
version: "alpha"
name: AniCards
description: "Paper-first website design system for the AniCards site and card generator. Generated SVG cards use an independent token system and are documented in the appendix."
colors:
  primary: "#b83a24"
  paper-light:
    paper: "#f3e9d5"
    paper-deep: "#e8dcc3"
    paper-raise: "#fbf4e5"
    ink: "#191512"
    ink-soft: "#4d443a"
    ink-faint: "rgba(25, 21, 18, 0.68)"
    line: "rgba(25, 21, 18, 0.2)"
    line-strong: "rgba(25, 21, 18, 0.4)"
    vermillion: "#b83a24"
    vermillion-wash: "rgba(184, 58, 36, 0.14)"
    indigo: "#2b4768"
    gold: "#a67c33"
    shadow: "rgba(25, 21, 18, 0.55)"
  paper-dark:
    paper: "#16120f"
    paper-deep: "#1e1915"
    paper-raise: "#221c17"
    ink: "#ece1c9"
    ink-soft: "#b6a88f"
    ink-faint: "rgba(236, 225, 201, 0.72)"
    line: "rgba(236, 225, 201, 0.2)"
    line-strong: "rgba(236, 225, 201, 0.4)"
    vermillion: "#d4573c"
    vermillion-wash: "rgba(212, 87, 60, 0.16)"
    indigo: "#6f92bb"
    gold: "#c69a52"
    shadow: "rgba(0, 0, 0, 0.8)"
  base-light:
    background: "hsl(0 0% 100%)"
    foreground: "hsl(0 0% 3.9%)"
    primary: "hsl(0 0% 9%)"
    primary-foreground: "hsl(0 0% 98%)"
    muted-foreground: "hsl(0 0% 40%)"
    border: "hsl(0 0% 89.8%)"
    destructive: "hsl(0 84.2% 60.2%)"
  base-dark:
    background: "hsl(210 50% 10%)"
    foreground: "hsl(210 50% 90%)"
    primary: "hsl(210 50% 90%)"
    primary-foreground: "hsl(210 50% 10%)"
    muted-foreground: "hsl(210 50% 65%)"
    border: "hsl(210 50% 20%)"
    destructive: "hsl(0 62.8% 30.6%)"
typography:
  # Fluid size clamp(2.2rem, 4vw, 3.6rem). See Typography.
  paper-hero-title:
    fontFamily: "Shippori Mincho"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  # Fluid size clamp(1.7rem, 3vw, 2.5rem). See Typography.
  paper-section-heading:
    fontFamily: "Shippori Mincho"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  paper-lede:
    fontFamily: "Zen Kaku Gothic New"
    fontSize: 0.97rem
    lineHeight: 1.85
  paper-lede-note:
    fontFamily: "Zen Kaku Gothic New"
    fontSize: 0.74rem
    lineHeight: 1.7
  paper-kicker:
    fontFamily: "Zen Kaku Gothic New"
    fontSize: 0.62rem
    letterSpacing: "0.3em"
  paper-edition:
    fontFamily: "Zen Kaku Gothic New"
    fontSize: 0.58rem
    letterSpacing: "0.32em"
  paper-meta-figure:
    fontFamily: "Shippori Mincho"
    fontSize: 1.45rem
    fontWeight: 600
    lineHeight: 1
  paper-button:
    fontFamily: "Zen Kaku Gothic New"
    fontSize: 0.78rem
    letterSpacing: "0.16em"
  ui-button:
    fontFamily: Roboto
    fontSize: 0.875rem
    fontWeight: 500
  ui-nav-link:
    fontFamily: Roboto
    fontSize: 0.875rem
    fontWeight: 500
rounded:
  paper: 0px
  sm: 4px
  md: 6px
  lg: 8px
spacing:
  header-offset: 61px
  paper-sheet-inline: "clamp(1.25rem, 4vw, 4.5rem)"
  generator-sheet-inline: "clamp(1rem, 3vw, 3.5rem)"
  collection-block: "clamp(2.5rem, 6vw, 4.6rem)"
motion:
  state-change:
    duration: 180ms
    timingFunction: "cubic-bezier(0.22, 0.8, 0.3, 1)"
  surface-enter:
    duration: 620ms
    timingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
  flat-fade:
    duration: 480ms
    timingFunction: ease-out
  print-settle:
    duration: 700ms
    timingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
  hero-enter:
    duration: 920ms
    delay: 80ms
    timingFunction: "cubic-bezier(0.22, 0.8, 0.3, 1)"
  idle-drift:
    duration: 9500ms
    timingFunction: ease-in-out
components:
  button-primary:
    backgroundColor: "{colors.base-light.primary}"
    textColor: "{colors.base-light.primary-foreground}"
    typography: "{typography.ui-button}"
    rounded: "{rounded.md}"
    height: 2.25rem
  button-paper-primary:
    backgroundColor: "{colors.paper-light.ink}"
    textColor: "{colors.paper-light.paper}"
    typography: "{typography.paper-button}"
    rounded: "{rounded.paper}"
    padding: "0.95rem 2rem"
  seal:
    backgroundColor: "{colors.primary}"
    textColor: "#f8efdc"
    typography: "{typography.paper-meta-figure}"
  plate:
    backgroundColor: "{colors.paper-light.paper-raise}"
  plate-action:
    textColor: "{colors.paper-light.vermillion}"
  craft-card-hover:
    backgroundColor: "{colors.paper-light.vermillion-wash}"
  lede:
    textColor: "{colors.paper-light.ink-soft}"
    typography: "{typography.paper-lede}"
  meta-label:
    textColor: "{colors.paper-light.ink-faint}"
  seigaiha-divider:
    textColor: "{colors.paper-light.indigo}"
  button-paper-primary-dark:
    backgroundColor: "{colors.paper-dark.ink}"
    textColor: "{colors.paper-dark.paper}"
    typography: "{typography.paper-button}"
    rounded: "{rounded.paper}"
  button-primary-dark:
    backgroundColor: "{colors.base-dark.primary}"
    textColor: "{colors.base-dark.primary-foreground}"
    typography: "{typography.ui-button}"
    rounded: "{rounded.md}"
    height: 2.25rem
---

# AniCards design

This file records the design system as it exists in code. The frontmatter
tokens are the normative values. The prose states how to apply them and where
the exceptions live. If this file and the code disagree, the code wins. Fix
this file in the same change that changes the code.

AniCards has two design surfaces with independent tokens. The website uses a
warm paper theme. The generated stat cards are standalone SVG images that
other sites embed. Do not apply website values to cards, or card values to
the website.

## Overview

`PaperSurface` wraps every content page, including the generator through
`GeneratorShell`. The header and footer render above the surface in
`LayoutShell`, so chrome cannot read the paper variables. See the traps
appendix.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2. A paper editorial system with a playful
hero collage. Sections vary by sheet, and motion stays at reveals, hover, and
transitions.

Rules the current code follows:

- Paper surfaces are square. Structure comes from hairline rules, not filled
  panels or shadows.
- Entrances animate opacity and blur only. Hover and idle motion own
  `transform` and `translate`.
- Copy that holds a control fades in place. It does not slide.
- In the home hero collage, no layer covers the front card content.
- Vermillion marks the current and focused thing: active nav, active filter,
  seal, kicker, and every paper focus outline.
- Idle motion stays on the hero collage. Everything else moves on hover or
  on entry, then rests.

## Colors

Paper token roles, from `src/components/shared/paper.module.css`:

- `paper` is the page ground. Prints and plates fill with a 155deg to 160deg
  gradient from `paper-raise` to `paper-deep`.
- `ink` is primary text, strong rules, and the primary button fill.
  `ink-soft` is secondary text. `ink-faint` is captions and meta labels.
- `line` and `line-strong` are hairline rules at 20% and 40% ink.
- `vermillion` is the accent, seal ground, and focus colour.
  `vermillion-wash` is the highlight behind italic title words and the craft
  card hover fill.
- `indigo` appears only in the seigaiha wave. `gold` appears only in the top
  left ground wash. `shadow` colours print shadows.

The base token set in `src/app/globals.css` is a neutral grey scale in light
mode and a blue-grey scale at hue 210 in dark mode. Dark `primary` equals
dark `foreground`, so the base primary button inverts between modes. Chart
tokens `--chart-1` to `--chart-5` for both modes live in `globals.css` only.
Three variables there, `--foreground-rgb`, `--background-start-rgb`, and
`--background-end-rgb`, have no readers under `src/`.

Dark mode uses `next-themes` with the `class` attribute and
`defaultTheme="system"` in `src/app/providers.tsx`. The paper dark set keeps
the same accents lightened for a warm near-black ground. Cards never follow
the site theme. Each card follows its own preset.

## Typography

Fonts:

- Roboto is `--font-sans`, set on the root element in `src/app/layout.tsx`.
  Geist Sans and Geist Mono publish `--font-geist-sans` and
  `--font-geist-mono` on `body`.
- Shippori Mincho (400, 600, 800) is `--font-display`. It carries hero
  titles, section heads, numerals, and meta figures.
- Zen Kaku Gothic New (400, 500, 700) is `--font-body`. It carries paper
  body copy.
- `PaperSurface` imports the two paper faces, so their CSS ships only with
  paper routes. Both use `preload: false` because Google serves each weight
  as roughly 120 `unicode-range` slices. Eager preloading pulled about 9 MB
  into every page load. The paper page sets `font-feature-settings: "palt" 1`.

Fluid sizes cannot be dimension tokens, so they live here instead of the
frontmatter. Hero title: `clamp(2.2rem, 4vw, 3.6rem)`, weight 800,
line-height 1.02, letter-spacing -0.02em. The print hero caps at 3.4rem.
Section heading: `clamp(1.7rem, 3vw, 2.5rem)`, weight 600, line-height 1.1.
The pattern: display sizes are fluid serif, body copy is 0.72rem to 0.97rem
with leading 1.5 to 1.85, and micro-labels sit near 0.6rem, uppercase, with
tracking near 0.3em. Reuse those rows before adding a size.

Base kit type is Tailwind defaults. `Button` is `text-sm` medium, dropping
to `text-xs` at size `sm`. The header wordmark is `text-xl` extrabold.

## Layout

Sheet widths: paper `max-width: 1500px` with inline padding
`clamp(1.25rem, 4vw, 4.5rem)`. Generator `max-width: 1560px` with
`clamp(1rem, 3vw, 3.5rem)`. Ledes cap at 34rem. There is no spacing scale.
Each component carries its own fluid `clamp()` values in its CSS module.
Section rhythm comes from those values, for example collection padding
`clamp(2.5rem, 6vw, 4.6rem)` top and `clamp(3rem, 7vw, 6rem)` bottom.

Hero grids: standard 1.04fr and 0.96fr, print 1.08fr and 0.92fr, centred
1.02fr and 0.98fr, gaps between 2rem and 5rem by viewport. The gallery is
three columns with a 1.9rem stagger on even plates. The craft grid is four
columns divided by hairlines. `LayoutShell` reserves 61px for the fixed
header (`pt-[61px]`), and paper pages fill `calc(100dvh - 61px)`.

Breakpoints by surface:

- Tailwind config adds `xs: 24rem` to the defaults. Masthead links show from
  `lg`. Below `lg` the mobile sheet is `w-[min(20rem,85vw)]`.
- Paper `max-width` 1080px: gallery and craft drop to two columns, standard
  and centred heroes stack. 860px: print hero stacks and shrinks, gallery
  stagger turns off. 560px: one column, seal shrinks to 2.7rem, decorative
  edition notes hide.
- Generator modules use 1180px, 960px, and 620px. `globals.css` caps the
  search container at 50% width from 1100px.

## Elevation & Depth

Depth on paper pages comes from tonal layering, hairline borders, and soft
shadows under lifted prints. Prints and plates share one treatment: 1px
`line-strong` border, 0.7rem padding, the raise-to-deep gradient, and a long
soft shadow in `shadow`. The hero print adds an inset top highlight. Card
images use `object-fit: contain` at their intrinsic size, and plates reserve
space from the card aspect ratio before the SVG loads.

Hover lifts a plate 6px with a -0.5deg rotation and scales its image to
1.035. The hero print fans its slips outward and the seal scales to 1.07.

The page ground carries three radial washes over `paper`: gold top left,
indigo middle right, ink at the bottom. `PaperSurface` paints an SVG grain
layer over the content (`feTurbulence`, baseFrequency 0.9, 4 octaves,
desaturated) at opacity 0.14 multiply in light mode and 0.09 soft-light in
dark mode, at z-index 40 with pointer events off. Portalled dialogs render
outside it. Base kit shadows are Tailwind defaults. See `Button.tsx` and
`Sheet.tsx`.

## Shapes

Paper components are square and set no `border-radius`. Heroes close with a
2px solid ink rule. Sections separate with 1px `line` or `line-strong`
rules. The primary paper button is a 2px ink box with paper text and a hard
shadow, `5px 5px 0 var(--vermillion)`, shortening to `2px 2px 0` as the
button presses 2px down and right on hover. The secondary action is a 1px
ink underline link whose gap and colour turn vermillion on hover.

The seal is a 3.2rem vermillion square, rotated 6deg, with a display glyph
in `#f8efdc`. Tape is a 5.5rem by 1.4rem translucent strip rotated -11deg
with dashed side borders.

The seigaiha divider in `src/components/primitives/` uses a fixed tile:
radius 34, three rows, rings at 1, 0.72, 0.44, and 0.18 of the radius,
1.1 stroke in `indigo`, faded into the paper by a linear mask. The SVG has
no `viewBox`, so the tile keeps its pixel size at every width. Height is
`clamp(2.9rem, 4.2vw, 3.8rem)`.

Base radius is defined twice and the definitions differ. The frontmatter
`rounded` scale follows `tailwind.config.ts` against `--radius: 0.5rem`.
The `@theme inline` block in `globals.css` uses multiples of `--radius`
instead. Check the built CSS before relying on `sm` or `md`. The native
scrollbar is hidden globally. `CustomScrollbar` draws a 10px overlay thumb
in `muted-foreground` at 0.3 alpha, rising on hover or drag, at z-index 9999.

## Motion & Micro-interaction

One easing curve carries the paper system: `cubic-bezier(0.22, 0.8, 0.3, 1)`.
Duration rises with the size of the move. State changes run 180ms. Local
interactions run 220ms, plates 320ms, craft cards 340ms, and the hero print
hover 420ms. Entrances run 480ms (flat fade) to 620ms (reveal) to 700ms
(settle). Hero collage layers enter over 880ms to 920ms with delays at 80ms,
220ms, 380ms, and 520ms, then drift on 9.5s to 17s loops, each layer with
its own `--drift` travel. The base accordion keyframes in
`tailwind.config.ts` run 200ms ease-out.

`useRevealInView` in `src/hooks/useRevealInView.ts` marks below-fold blocks
`hidden` before paint and `shown` on entry (threshold 0.08, root margin
`0px 0px -6% 0px`), then disconnects. The `idle` state carries no styles, so
server-rendered content stays visible without JavaScript. `.reveal` slides
children up 16px over 620ms, staggering by 55ms and capping the delay at the
seventh child. `.revealFlat` only fades, over 480ms, for blocks that hold
controls. Gallery plates settle with a rotate and scale over 700ms.

Reduced motion has four layers. `globals.css` forces every animation and
transition to 0.01ms under `prefers-reduced-motion: reduce`.
`paper.module.css` switches off its hover transforms and collage animations
in the same query. `Providers` sets `MotionConfig reducedMotion="user"` for
the `motion` library. `useRevealInView` returns `idle`, and smooth scrolling
checks the same query before running. Generator modules carry their own
blocks. `useReducedMotionPreference` in `src/hooks/` is the subscribed
React hook for components that need the live value. Most site motion is CSS.
Five source files import the `motion` library.

## Voice & Content Strategy

Copy on paper pages follows the `PaperHero` sequence: edition line, kicker,
title, lede, ruled facts. Headings and labels keep sentence case in source.
Tracked micro-labels render uppercase through CSS.

- Edition line is the page name as a short noun phrase, such as "Contact",
  "Card examples", "Saved cards", and "Other projects".
- Kicker is one short clause of purpose, such as "Where to reach me" and
  "Every card the generator makes".
- Title emphasised words wrap in `em` and render italic vermillion display
  type.
- Generator step labels are single nouns (Username, Palette, Cards, Finish).
  Step titles are questions, such as "Whose stats?" and "Choose your cards",
  paired with kanji numerals in `GeneratorShell`.
- Action labels are verb phrases that name the outcome: "Open the
  generator", "Create your cards", "View examples", "Visit my GitHub".
- Loading copy pairs a spinner label with one explanatory sentence in a
  polite live region, such as "Finding your cards..." and "Reading the
  cards saved for that profile."
- Closing seals carry one kanji glyph: 記 on home and examples, 便 on
  contact, and 庵 on projects.

Terminology follows code names. A catalogue entry is a card type with named
variations. A named colour set is a preset. The generator step is Palette.

## Components

Paper primitives in `src/components/primitives/`, tokens from
`paper.module.css`. `PaperSurface` owns the ground, grain, and paper font
variables. `PaperHero` owns the edition rule, hero grid, kicker, title,
lede, facts, and copy entrance; pages supply words and one aside column,
with layouts `side`, `centred`, and `print`. `PageCta` owns the closing
box, seal, action pair, and back-to-top; an action renders a link, external
anchor, or button by which address it carries. `CardPreviewImage` carries
explicit card dimensions or a built URL, so frames reserve space.

Site chrome in `src/components/layout/` and `src/components/theme/`. The
header is a 2px ink bottom border over a blurred paper ground, with an 8 by
8 vermillion brand mark. `MastheadNav` shows from `lg`. The active item is
vermillion text over a 2px underline at full scale; inactive items grow the
underline on hover at 70% opacity. `MastheadMenu` below `lg` opens a right
sheet with numbered items. The footer stacks centred, then spreads at `md`.
Destinations come from `NAV_ITEMS` in `src/lib/navigation.ts`. The theme
toggle is a pill switch whose label names the mode it will switch to.

Generator workspace in `src/components/generator/`. `GeneratorShell` owns
the draft and the four steps (Username, Palette, Cards, Finish). `StepRail`
collapses at 960px. `PreviewPanel` reflows at 1180px, 960px, and 620px.
`GeneratingOverlay` is fixed below the header with `role="status"`.
`PreviewOptions` in `src/lib/cards/generator-options.ts` is the single
shape behind the preview and the option demos: four colours, frame, corner
radius, status colour toggles, pie percentage toggle, and grid dimensions.

Base kit in `src/components/ui/`, generated from shadcn (`radix-nova`,
`mist`) and extended. The shadcn CLI writes into this folder, so the barrel
re-exports primitives without pinning signatures. `Button` variants are
`default`, `destructive`, `outline`, `secondary`, `ghost`, and `link`.
Sizes are `sm` (h-8, text-xs), `default` (h-9), `lg` (h-10, px-8), and
`icon` (h-9 w-9), all `rounded-md`, with a 1px focus ring, 50% opacity when
disabled, and icons forced to `size-4`. `asChild` renders through Radix
`Slot`. Dialog, sheet, and popover use fade utilities, plus zoom from 95%
and a 2-unit slide on popovers. Sheets run 300ms closed and 500ms open.
Paper pages do not use this kit for primary actions.

Icons come from Hugeicons through `src/lib/icons.tsx`, defaulting to
`currentColor` and sized by class. `AniListBrand` is an inline solid SVG
because Hugeicons ships no AniList logo. GitHub and Discord brands come from
the Hugeicons set. Add new icons as exports in that module.

## Do's and Don'ts

- Inside `PaperSurface`, use the paper tokens. Add new colours to both mode
  blocks in `paper.module.css`.
- In chrome outside the surface, use the matching hard-coded hex pair.
- Reuse a type row before adding a size. New labels follow the tracked
  uppercase pattern near 0.6rem.
- Keep paper components square. Radius belongs to the base kit and to
  generated cards, where the user controls it.
- Entrances animate opacity and blur only. Keep control blocks on the flat
  fade.
- New motion needs a reduced-motion block in the same module.
- New icons go through `src/lib/icons.tsx`.
- Do not copy card values into the website, or website fonts into card
  templates. External sites render embedded cards without this app's CSS.

## Generated SVG cards

Cards are server-built SVG strings that other sites embed. AniList renders
them 150px wide in a profile About field, so numbers stay large relative to
card width. Templates sit in ten families under `src/lib/svg-templates/`,
with shared builders in `common/`. The registry in `src/lib/cards/registry.ts`
holds 54 card types in six groups. This appendix summarises the rules. The
values live in code.

- Colour order is title, background, text, circle, everywhere. Fallbacks and
  radius clamping (default 8, range 0 to 100) live in `src/lib/cards/style.ts`.
  A value that is not a hex colour or valid gradient drops to the fallback.
- `src/lib/cards/colour-presets.ts` defines 56 keys including an empty
  `custom`. The generator lists the other 55, `default` first, the rest by
  label. Each preset carries a `dark`, `light`, or `custom` mode. Gradient
  presets store gradient objects in the same four slots. Validation lives in
  `src/lib/color/gradients.ts`.
- Card type is the stack `'Segoe UI', Ubuntu, Sans-Serif`. Sizes, spacing,
  and shape constants live in `src/lib/svg-templates/common/constants.ts`.
  Text fitting uses measured advance tables in `text-metrics.ts`. Remeasure
  in Chromium if the stack changes.
- Card sizes live in `CARD_DIMENSIONS` in `dimensions.ts`, keyed by type and
  variation. Widths run 220 to 450 units. A new variation needs a row there.
- SVG animation timing constants live in `constants.ts` beside the geometry.
  Template options switch the rank circle, stagger, and fade-in pieces.

## Accessibility behaviour in code

Paper controls show a 2px vermillion outline on `:focus-visible` with a 3px
offset. Masthead links use a 2px offset. `Button` uses a 1px ring. The
current page carries `aria-current="page"` plus vermillion text and a full
underline, so colour is not the only signal. Icon-only controls carry
labels. Decorative layers are `aria-hidden`. The search loading overlay is a
polite live region. Reduced motion is covered in the Motion section. Do not
state a WCAG level for a colour pair until you measure it.

## Known duplication and traps

1. Paper hex values exist twice: as tokens in `paper.module.css` and as
   literals in `Header.tsx`, `MastheadNav.tsx`, and `Footer.tsx`. Change
   both places together.
2. The radius scale is defined in `globals.css` and `tailwind.config.ts`
   with different `sm` and `md` formulas.
3. `--background`, `--primary`, and `--ring` pass through `hsl()` in the
   `@theme inline` block. `--border` and `--card` pass through raw. Values
   are HSL channel lists.
4. `NAV_ITEMS` carries `bgLight` and `textColor` fields that no component
   reads. The masthead colours every icon vermillion.
5. `.container` in `globals.css` caps width at 100%, overriding the 1400px
   container screen in `tailwind.config.ts`.
6. Portalled dialogs outside the paper surface fall back to the base dark
   tokens, not the paper dark set. Check portalled content in both modes.
7. The fluid hero and heading sizes have no frontmatter token. They live in
   the Typography section only.

## Source file map and checking

Paper tokens, type, grids, and effects: `src/components/shared/paper.module.css`.
Paper fonts: `src/lib/fonts.ts`. Base tokens and radius: `src/app/globals.css`
and `tailwind.config.ts`. Chrome: `src/components/layout/`. Generator:
`src/components/generator/`. Base kit: `src/components/ui/`. Icons:
`src/lib/icons.tsx`. Motion timing: `paper.module.css` keyframes and
`src/hooks/useRevealInView.ts`. Card colours: `src/lib/cards/colour-presets.ts`
and `style.ts`. Card sizes and constants:
`src/lib/svg-templates/common/dimensions.ts` and `constants.ts`.

Run the repo checks in `package.json` (`lint`, `typecheck`, `test`,
`format`). Validate this file with
`npx -p @google/design.md designmd lint DESIGN.md`. For visual changes, run
`npm run audit:capture` and inspect the report under `docs/visual-audit/`.
End-to-end coverage lives in `tests/e2e/`.
