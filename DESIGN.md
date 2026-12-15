---
name: spite-9b
description: A bare llama.cpp-style chat shell for trading insults with a toxic bot.
colors:
  accent: "#7b5ce0"
  on-accent: "#ffffff"
  accent-ink: "#704fd2"
  ground: "#f9f9fb"
  sidebar: "#f1f1f4"
  raised: "#ffffff"
  ink: "#1b1b1e"
  muted: "#66656d"
  hairline: "#e2e1e7"
  hover: "#e6e6eb"
  online: "#2f9a63"
  ground-dark: "#141416"
  sidebar-dark: "#19191c"
  raised-dark: "#1d1d21"
  ink-dark: "#e8e8ed"
  muted-dark: "#9a9aa3"
  hairline-dark: "#2a292f"
  hover-dark: "#25252a"
  online-dark: "#4cc283"
typography:
  title:
    fontFamily: '"Readex Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    fontSize: "1.05rem"
    fontWeight: 650
    lineHeight: 1.55
  brand:
    fontFamily: '"Readex Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    fontSize: "15px"
    fontWeight: 650
    letterSpacing: "-0.01em"
  body:
    fontFamily: '"Readex Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: '"Readex Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    fontSize: "0.85rem"
    fontWeight: 400
  count:
    fontFamily: '"Readex Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    fontSize: "0.8rem"
    fontFeature: "tnum"
rounded:
  tick: "2px"
  tail: "4px"
  sm: "8px"
  md: "10px"
  lg: "14px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1.25rem"
  lg: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.9rem"
  button-send:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    size: "2.25rem"
  button-icon:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    size: "2.25rem"
  button-icon-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.ink}"
  composer:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.lg}"
    padding: "0.65rem 0.65rem 0.55rem 1rem"
  bubble-user:
    rounded: "{rounded.lg}"
    padding: "0.55rem 0.9rem"
  thread-row:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0.45rem 0.5rem 0.45rem 0.75rem"
  dialog:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "1.5rem"
    width: "24rem"
---

# Design System: spite-9b

## Overview

**Creative North Star: "The Bare Shell"**

A llama.cpp-style chat shell played straight and stripped to the bone: thread sidebar, one centered conversation column, a floating composer. The bot's lines are the content; every piece of chrome is quiet, cool-gray, and hairline-thin. There is no welcome copy, no feature hints, no landing-page dressing. Craft lives in states: focus rings, the accent caret, selection color, thin scrollbars, the tick meter.

Neutrals are tinted toward the accent's violet hue in both modes (cool paper in light, violet-black in dark), so the single violet accent reads as belonging to the ground rather than pasted on.

**Key Characteristics:**
- One accent (#7b5ce0), spent on action and state only.
- System sans at 15px; hierarchy by weight, not size.
- Hairline borders and 8/10/14px radii; flat except the composer.
- Light and dark are peers; every neutral has a dark twin.

## Colors

Cool violet-tinted neutrals around one saturated violet accent.

### Primary
- **Spite Violet** (accent): the send button, primary buttons, focus outline, caret, streaming cursor, filled meter ticks, alert icons, and (mixed into the ground) the user bubble, active thread and selection.
- **Spite White** (on-accent): text and icons sitting on Spite Violet. White, because dark ink falls under AA on this mid-tone violet (4.7:1 vs 4.0:1).
- **Deep Violet** (accent-ink): the accent as small text or small icons on light grounds (brand suffix, active-thread delete). In dark mode it lightens to #9377fe so small text keeps AA.

### Neutral
- **Cool Paper / Violet-Black** (ground, ground-dark): the conversation area.
- **Ash** (sidebar, sidebar-dark): the thread sidebar, one step off the ground.
- **Raised** (raised, raised-dark): composer, "out of messages" bar, dialog.
- **Ink / Muted** (ink, muted and dark twins): body text; secondary text, placeholders, idle icons, inactive threads.
- **Hairline** (hairline, hairline-dark): every border and divider, and the scrollbar thumb.
- **Hover** (hover, hover-dark): hover fill for icon buttons and thread rows.
- **Online** (online, online-dark): the server-status dot only.

### Named Rules
**The Mixed Accent Rule.** Accent tints are derived, never new hues: user bubble and active thread are `color-mix(in oklab, accent 13%, ground)` (24% in dark); selection is accent at 35% over transparent; the focused composer border is accent 55% into hairline.

**The Small Violet Rule.** Spite Violet as text under ~18px uses Deep Violet instead (light and dark values differ); Spite Violet stays for fills and icons.

## Typography

**Body Font:** Readex Pro (variable, weights 160-700, self-hosted from `fonts/`, SIL OFL 1.1), falling back to system-ui, -apple-system, Segoe UI, Roboto, sans-serif

**Character:** A rounded, open sans chosen by the user; one face at one size for the whole shell, so the bot's lines carry the page.

### Hierarchy
- **Display** (650, clamp(3.5rem, 13vw, 6rem), -0.04em, line-height .95): the landing page wordmark only.
- **Lead** (400, clamp(1.2rem, 3.2vw, 1.45rem), line-height 1.35): the landing page tagline.
- **Section** (650, 1rem): landing page section headings.
- **Title** (650, 1.05rem): the disclaimer heading only.
- **Brand** (650, 15px, -0.01em): the "spite-9b" wordmark, suffix in Deep Violet.
- **Body** (400, 15px, 1.55): messages, input, thread titles. Active thread title steps to 550.
- **Label** (400, 0.85rem): sidebar status, inline error notes.
- **Count** (400, 0.8rem, tabular figures): the "N left" counter.

### Named Rules
**The One Size Rule.** Everything runs at 15px except labels and the dialog title; emphasis comes from weight (550/650) and color, never from larger type.

## Layout

Two columns on desktop: a 264px sidebar with a hairline right border, and a main area whose conversation column and composer share one 760px max width, centered. Messages stack with a 1.25rem gap; user bubbles align right, bot lines align left with no container, both capped at 85% width. The composer docks at the bottom with 1.25rem inset (respecting the safe-area inset).

At 760px and below the sidebar becomes an off-canvas drawer over a dark scrim, a top bar (menu, centered wordmark, new chat) appears, and the dock inset tightens to 0.75rem.

## Elevation & Depth

Flat by default; depth comes from the tonal step between ground, sidebar and raised surfaces plus hairline borders. The only shadow is the composer's soft lift (also carried by the "out of messages" bar that replaces it). The dialog sits on a blurred dark backdrop instead of a shadow.

### Shadow Vocabulary
- **Composer lift** (`box-shadow: 0 6px 24px -12px rgb(0 0 0 / .18)`): composer and its replacement bar only.

### Named Rules
**The One Lift Rule.** Only the composer floats. Cards, dialogs, rows and buttons get no shadow.

## Shapes

Gently rounded throughout: 8px for icon buttons and thread rows, 10px for filled buttons, 14px for containers (composer, dialog, bubbles). The user bubble pinches its bottom-right corner to 4px as a speech tail. Meter ticks are 14x4px with 2px corners. Borders are always 1px hairline.

## Motion

One ease for everything: `--ease: cubic-bezier(.16, 1, .3, 1)`. Motion shows state and arrival, never decoration.

- **Logo scowl (landing focal moment):** the bubble pops from its tail (500ms), the brows slam down into the scowl (260ms ease-in, at 420ms), the eyes narrow as they land. Plays once.
- **Arrivals (`.in`):** 280ms fade with an 8px rise and .96 scale. Used for new bubbles, new threads, the composer and the "New chat" bar. History re-renders never animate.
- **Spent tick:** the meter tick a message just used jolts once (550ms), then rests filled.
- **Overlays:** dialog and backdrop enter in 300–400ms and leave in 150ms; the mobile scrim fades with the sidebar slide (opens 350ms, closes 220ms).
- **Feedback:** send icon swaps arrow to stop with a quick turn; icons squeeze to .88 on press; the status dot rings once on coming online; analytics figures count up from their last value (800ms).
- **Theme switch:** the new theme wipes in as a hard-edged circle from the toggle (500ms View Transition clip-path; no crossfade, which turns the page gray midway). Instant under reduced motion.

## Components

### Buttons
- **Primary:** Spite Violet fill, Spite White text, 550 weight, 10px radius. Hover brightens (`filter: brightness(1.08)`); no color swap.
- **Send:** 2.25rem square, same fill; swaps to a stop icon while streaming; disabled at 35% opacity.
- **Icon:** 2.25rem square, Muted icon, no fill; hover adds the Hover fill and Ink color.
- **Focus:** a 2px Spite Violet outline at 2px offset on every focusable element.

### Inputs / Fields
- **Composer:** Raised surface, hairline border, 14px radius, composer lift. The input itself is borderless with a Spite Violet caret; on focus-within the border warms toward the accent.

### Navigation
- **Thread list:** full-width rows, Muted text, 8px radius; hover fills with Hover; the active row takes the user-bubble tint with Ink text at 550 and a Deep Violet delete icon. Delete icons appear on hover/active (always on touch).

### Allowance Meter (signature)
Ten 14x4px ticks in the composer bar. Unused ticks are Ink at 16%; spent ticks fill with Spite Violet and grow 1.25x vertically on a 0.5s `cubic-bezier(.16, 1, .3, 1)`. A tabular "N left" count follows. When all ten are spent the composer is replaced by a single bar: a muted line and a primary "New chat" button.

### Disclaimer Dialog
24rem max, Raised surface, hairline border, 14px radius, 1.5rem padding; title with a Spite Violet warning icon, Muted body, full-width primary button. Backdrop `rgb(8 7 12 / .6)` with 3px blur.

## Do's and Don'ts

### Do:
- **Do** derive every tint from the accent with `color-mix(in oklab, ...)` (The Mixed Accent Rule).
- **Do** put Spite White (#ffffff) on every Spite Violet fill.
- **Do** use Deep Violet for small accent text on light grounds.
- **Do** give every new neutral a dark-mode twin tinted toward violet.
- **Do** use Font Awesome icons; it is a brand commitment.
- **Do** honor reduced motion by dropping movement, scale and loops (`--rise: 0`, `--grow: 1`); keep the short fades and color changes that show state.

### Don't:
- **Don't** add shadows beyond the composer lift (The One Lift Rule).
- **Don't** add a second accent hue or untinted cool grays.
- **Don't** add welcome copy, empty-state wordmarks, or descriptive filler; the empty state is a blank column and the composer.
- **Don't** put dark ink text on Spite Violet; it misses AA.
