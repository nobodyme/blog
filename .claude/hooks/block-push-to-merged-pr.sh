#!/bin/bash
# Claude Code PreToolUse hook (see .claude/settings.json): stops Claude from
# pushing to a branch whose pull request is already merged or closed. Commits
# pushed there never reach main, which happened twice (#46 -> #47, #58 -> #60).
#
# It reads the hook's JSON on stdin, and settings.json only runs it for
# `git push` commands. Exit 2 blocks the push and shows stderr to Claude;
# anything else lets it through. It fails open: no PR, no network or no gh
# means the push goes ahead.

input=$(cat)
command=$(jq -r '.tool_input.command // ""' <<<"$input")
cwd=$(jq -r '.cwd // empty' <<<"$input")

# Only pushes. Deleting a remote branch (cleanup after a merge) is fine.
[[ $command == *"git push"* ]] || exit 0
[[ $command == *"--delete"* || $command =~ [[:space:]]-d([[:space:]]|$) ]] && exit 0

branch=$(git -C "${cwd:-.}" branch --show-current 2>/dev/null)
[[ -n $branch && $branch != main ]] || exit 0

# The newest PR from this branch. None: a new branch, so let it through.
pr=$(gh pr list --head "$branch" --state all --limit 1 --json number,state,url \
  -q '.[0] | select(.) | "\(.number) \(.state) \(.url)"' 2>/dev/null) || exit 0
read -r number state url <<<"$pr"
[[ $state == MERGED || $state == CLOSED ]] || exit 0

state=$(tr '[:upper:]' '[:lower:]' <<<"$state")
cat >&2 <<EOF
Blocked: the PR for branch '$branch' (#$number, $url) is already $state, so
commits pushed to it would never reach main. Branch from the latest
origin/main instead, cherry-pick the new commits, push that branch and open a
new PR.
EOF
exit 2
