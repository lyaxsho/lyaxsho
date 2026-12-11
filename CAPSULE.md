# Profile README capsule

Last updated 2026-12-11 by Codex.

## Project

The public [lyaxsho profile](https://github.com/lyaxsho) embeds SVG cards from [lyaxsho/lyaxsho](https://github.com/lyaxsho/lyaxsho).

## Layout

`src/cards.tsx` defines the React card layouts. `src/data.ts` reads GitHub data. `src/render.tsx` renders Satori SVGs into `assets/`. The README embeds those SVGs.

## Run locally

Use Node.js 22 or newer. Run `npm ci` and `npm run render` from the repository root. Set `GITHUB_TOKEN` to use authenticated GitHub API limits. Set `PREVIEW` to an existing folder to write PNG previews there.

## Test

Run `npm run typecheck` and `npm run render`. Inspect the generated activity card for legible labels and a nonempty calendar.

## Deploy

Push the source and matching generated card to `main`. GitHub renders the README from that branch. `.github/workflows/render.yml` also regenerates the cards on relevant pushes, manual dispatch, and daily at 03:00 UTC.

## Rules from the user

Use the commit-first activity layout and real counts.

## Current state

The activity renderer uses public default-branch commit search and public merged PR search. The purple heatmap displays GitHub's contribution calendar and its published total.

## In progress / next

The existing workflow refreshes the numbers on its daily schedule.

## Decisions

The headline counts unique commit SHAs and the public non-fork repositories that contain them. The merged PR count uses the merge date. Both queries use the dates from the contribution calendar.

## Gotchas

GitHub's calendar includes other contribution types and can temporarily retain old contributions after a history rewrite. GitHub search caps each query at 1,000 hits. The renderer fails visibly if the commit query exceeds that limit or GitHub returns incomplete results.

## Recent log

- 2026-12-11 Replaced the activity summary with live public commit, repository, and merged PR counts.
