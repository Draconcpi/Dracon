---
version: alpha
name: Dracon
description: >-
  Portfolio of a fantasy illustrator and animator. A night-sky gallery: the art is the light source,
  everything else is a dark stage around it. Structure borrowed from Runway's editorial, gallery-grade
  system (one display face, generous air, hairline rules, artwork as content); identity is Dracon's own
  (violet starlight, ember accent, Cinzel capitals, runes).

colors:
  void: "#050010"          # page ground
  dark: "#0a0015"          # art frames, inputs
  midnight: "#110a24"      # raised panels
  starlight: "#f1ebfb"     # headings, primary text
  mist: "#c4b8d8"          # body text
  dust: "#9a8db1"          # meta, captions (>= 4.5:1 on void)
  violet: "#7c22ce"        # primary action fill
  violet-light: "#a855f4"  # glow, focus halos
  ember: "#f97316"         # commission action, single warm accent
  ember-light: "#fdba74"   # star points, rune glyphs, active markers
  hairline: "rgba(196, 184, 216, 0.15)"

typography:
  display:  { fontFamily: Cinzel, fontWeight: 600, fontSize: "clamp(2.25rem, 4.6vw, 3.75rem)", lineHeight: 1.04 }
  hero:     { fontFamily: Cinzel, fontWeight: 700, fontSize: "clamp(3.5rem, 14vw, 10.5rem)", letterSpacing: 0.12em }
  body:     { fontFamily: Jost, fontWeight: 300-400, fontSize: 18px, lineHeight: 1.6 }
  meta:     { fontFamily: Jost, fontWeight: 500, fontSize: 14px, color: dust }
  runes:    { fontFamily: Noto Sans Runic, use: decorative scramble glyphs only }

rounded: { input: 8px, button: 8px, card: 16px, panel: 32px, pill: 9999px }
spacing: { section: "112-144px", block: "48-64px", gap: "20-32px" }
---

## Overview
The site is a gallery at night. The artwork is the only full-colour element; UI chrome stays violet-on-void
so the illustrations read as the light sources. Every page opens with one hero moment, then alternates
editorial reading bands with art.

## Rules
### Do
- Keep text on the `.section-container` edges; blocks inside a section share its left and right lines.
- One display face (Cinzel) for headings, one text face (Jost) for everything else.
- Headline lockup: display heading → orbit rule (`.rule-orbit`) → body lead in `mist`.
- Three button roles only: `primary` (violet, main action), `fire` (ember, commission/quote),
  `secondary` (outline). At most one `primary` or `fire` per screen.
- Art sits in 16px-radius frames with a 1px inner hairline; it zooms 1.03-1.05 on hover, never tilts.
- Magic is ambient and earned: starfield, constellation glyphs, rune decrypts, ember sparks on click.
- Every control is >= 44px tall on touch screens; focus ring is 2px ember with 3px offset.
- Reduced motion: every animation rests, nothing stays hidden.

### Don't
- No captions or explanations under artwork beyond title and category.
- No second accent colour beyond violet and ember.
- No text on top of artwork; no drop shadows on text blocks.
- No new animation that fades every section in; reveals are reserved for headings and art.
- Don't put runes or scramble effects on body copy or form labels.

## Components
- **Nav**: floating glass bar, 64px, links 14px Jost; active link marked by a violet pill and an ember dot.
- **MagicButton**: 8px radius, 48px min height, travelling StarBorder light on its edge.
- **Card / form panel** (`.card-arcane`): midnight gradient, 1px violet hairline, cursor Spotlight.
- **Section heading** (`SectionHeading`): SplitText conjure on scroll, orbit rule underneath.
- **Closing band** (home `CommissionCall`): one panel, one headline, ember + outline buttons, planet horizon.

## Responsive
- 1440 / 1024 / 768 / 390 / 320. One column below 768; buttons full width below 640.
- Horizontal art orbit pins only at >= 1024; below that it is a native snap scroller.
