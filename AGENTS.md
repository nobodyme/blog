# Personal blog

`CLAUDE.md` is a symlink to this file, so every agent reads the same rules. Edit `AGENTS.md`, not the symlink.

## Priorities

- It's important to me it works in mobile also in safari and iphone
- I want it fast as well, so any change I ask that'll hinder performance, warn me and always optimize for it without losing accuracy or reliability

## Design

- If we are brainstorming a design, create an artifact to show me the diff of before and after - then build it based on my suggestions
- Before sending a design artifact, open it in the built-in browser at phone width and full width, and check every before/after frame renders
- In design artifacts, mockups should look like the real site. Don't leave change markers (dashed outlines, highlights, strike-throughs) on all the time; put them behind a "Highlight changes" toggle that is off by default.
- When I ask for design variations, build the artifact so I can compare anything with anything:
  - Every option is pickable, the original included. The original (what's live today) is one entry in the list, not a fixed column.
  - A multi-select picker on the right lists every option with a checkbox, its short id (Original, N1, M3…) and its name. On a phone it becomes a sticky row of chips along the top.
  - Each ticked option is a column, side by side, in the order I ticked them. Unticking removes the column. With nothing ticked, show a one-line "tick cards to compare" message. Start with the original and your recommended variation ticked.
  - Cases stack vertically: when the design has several cases (short / medium / long content, light / dark, states), give each case a labelled row, so every row compares that case across all the ticked columns.
  - Each column header has the option's id, its name, and a folded "What changes" list that says everything it changes against the original.
  - Keep the ticked options in the URL hash (e.g. `#orig,n1,m3`) so a reload or a shared link reopens the same comparison.
  - Frames look and behave like the real thing: the site's fonts, real screenshots for the original, and live where the real one is (scroll, hover, copy). Each frame grows up to its real size, never past it, and is labelled with its % of real size. With many columns, columns keep a readable minimum width and the grid scrolls sideways.
  - New variations go into the same artifact as new options in the list. Never remove existing ones unless I ask.

## Code

- Don't keep backwards-compat shims (e.g. legacy anchors). Explain what one does before removing it.

## Verifying

- For mobile checks, open the dev server in Safari in the iOS Simulator and show me the live panel, as part of verifying, without asking.
- Make sure things build via `npm run build` before raising PR
- Dev doesn't minify CSS, prod does (it once broke `animation-timeline`, #29). For CSS/JS behaviour changes, check `npm run build && npm run preview`, not just dev.
- GitHub Pages caches pages and CSS for ~10 min. After a deploy, check prod with `?v=<sha>` before deciding it's broken. A fix isn't done until it works on the live site.

## PRs and branches

- Local main, could be out of date, make sure you always pull in the latest main and branch your work from it
- Things could be done in parallel, use a worktree unless specified otherwise
- When you raise a PR that involves a design change, always include the before and after screenshot in the PR
- Offer to raise a PR for typos you find, even when we are working on some other task
- PRs are squash-merged, so `git branch --merged` gets it wrong. Check `gh pr view` before deleting a branch or worktree.
- When a PR merges or a task ends, stop the dev/preview servers you started, and remove that worktree once `gh pr view` says merged
