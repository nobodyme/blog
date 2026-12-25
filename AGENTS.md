# Personal blog

`CLAUDE.md` is a symlink to this file, so every agent reads the same rules. Edit `AGENTS.md`, not the symlink.

## Priorities

- It's important to me it works in mobile also in safari and iphone
- I want it fast as well, so any change I ask that'll hinder performance, warn me and always optimize for it without losing accuracy or reliability

## Code

- Don't keep backwards-compat shims (e.g. legacy anchors). Explain what one does before removing it.

## Verifying

- For mobile checks, open the dev server in Safari in the iOS Simulator and show me the live panel, as part of verifying, without asking.
- Dev doesn't minify CSS, prod does (it once broke `animation-timeline`, #29). For CSS/JS behaviour changes, check `npm run build && npm run preview`, not just dev.

## Branches

- Local main could be out of date: always pull the latest main and branch your work from it.
- Things could be done in parallel: use a worktree unless I say otherwise.
- Offer to raise a PR for typos you find, even when we are working on some other task.
- When a task ends, stop the dev/preview servers you started.
- Preview with `npm run preview -- --port <n>`, not `npx astro preview`: it stops if an old server still has the port, which otherwise hangs every request to `localhost`. Before serving any other way (`python3 -m http.server`), check the port is free with `lsof -nP -iTCP:<n> -sTCP:LISTEN`. Give `curl` a limit (`--max-time 10`).
