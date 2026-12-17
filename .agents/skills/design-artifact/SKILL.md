---
name: design-artifact
description: How to brainstorm or compare designs for the blog in an artifact. Use whenever we brainstorm a design, I ask for design suggestions or variations, or you are about to build a before/after or comparison artifact for how the site looks.
---

# Design artifacts

## Brainstorming

- When we brainstorm a design, make an artifact that shows the before and after, then build it based on my suggestions.
- Use an artifact, never artboards (the artifacts server's Design canvas), even if its guide suggests them.
- Mockups look like the real site. Don't leave change markers (dashed outlines, highlights, strike-throughs) on all the time; put them behind a "Highlight changes" toggle that is off by default.
- Before sending the artifact, check that every before/after frame renders. Run `node .agents/skills/design-artifact/check-artifact.mjs file://<page>/index.html <out-dir>` from the repo root. It loads the page in headless Chrome at full width (1440) and pane width (720) and prints one line per size: sideways overflow, script errors. Look at its full-screen screenshot, and at the others only if their line isn't "ok". It never opens the built-in browser. Open the browser pane only to try hover or other live states, and close every tab you opened before sending; never leave a localhost or `file://` tab open.

## Variations: compare anything with anything

- Every option is pickable, the original included. The original (what's live today) is one entry in the list, not a fixed column.
- A multi-select picker on the right lists every option with a checkbox, its short id (Original, N1, M3…) and its name. On a phone it becomes a sticky row of chips along the top.
- Each ticked option is a column, side by side, in the order I ticked them. Unticking removes the column. With nothing ticked, show a one-line "tick cards to compare" message. Start with the original and your recommended variation ticked.
- Cases stack vertically: when the design has several cases (short / medium / long content, light / dark, states), give each case a labelled row, so every row compares that case across all the ticked columns.
- Each column header has the option's id, its name, and a folded "What changes" list that says everything it changes against the original.
- Keep the ticked options in the URL hash, joined with `-` (e.g. `#orig-n1-m3`; the hash only keeps letters, digits and hyphens, so not commas), so a reload or a shared link reopens the same comparison.
- Frames look and behave like the real thing: the site's fonts, real screenshots for the original, and live where the real one is (scroll, hover, copy). Each frame grows up to its real size, never past it, and is labelled with its % of real size. With many columns, columns keep a readable minimum width and the grid scrolls sideways.
- New variations go into the same artifact as new options in the list. Never remove existing ones unless I ask.
