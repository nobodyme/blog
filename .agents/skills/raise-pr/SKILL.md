---
name: raise-pr
description: Checklist for opening, updating and finishing a blog pull request, and checking the deploy. Use before you commit for a PR, run `gh pr create` or `gh pr edit`, or once a PR merges and deploys.
---

# Raising a PR

## Before opening it

- `npm run build` passes.
- For CSS/JS behaviour changes, check `npm run build && npm run preview`, not just dev (dev doesn't minify CSS, prod does).

## The PR

- PRs go to `main`.
- When it involves a design change, include before and after screenshots.

## After it merges

- GitHub Pages caches pages and CSS for ~10 min. After the deploy, check prod with `?v=<sha>` before deciding it's broken. A fix isn't done until it works on the live site.
- PRs are squash-merged, so `git branch --merged` gets it wrong. Check `gh pr view` before deleting a branch or worktree.
- Stop the dev/preview servers you started, shut down the simulator if you booted it, and remove the worktree once `gh pr view` says merged.
