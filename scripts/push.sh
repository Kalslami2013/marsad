#!/usr/bin/env bash
# Keeps the results on a "data" branch that always holds one commit, so the repository does not grow.
set -e
cd out
[ -d .git ] || { git init -q; git checkout -q --orphan data; git remote add origin "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"; git config user.name marsad-bot; git config user.email marsad-bot@users.noreply.github.com; }
git add -A; if git rev-parse -q --verify HEAD >/dev/null; then git commit -q --amend -m "Latest news"; else git commit -q -m "Latest news"; fi
git push -q -f origin data
git reflog expire --expire=now --all; git gc -q --prune=now
