# Profile README capsule

Last updated 2026-12-25 by Claude Code.

## Project

The public [lyaxsho profile](https://github.com/lyaxsho) embeds SVG cards from [lyaxsho/lyaxsho](https://github.com/lyaxsho/lyaxsho).

## Layout

`src/cards.tsx` defines the React card layouts. `src/data.ts` reads GitHub data. `src/render.tsx` renders Satori SVGs into `assets/`. The README embeds those SVGs.

`src/config.ts` is the file to edit for text, project cards and the toolbox. `src/media.ts` bakes the blurred card backgrounds and scales logos. `media/` holds backgrounds and wordmarks, `icons/` holds the square badges. `scripts/capture.mjs` recaptures `media/` using the installed Microsoft Edge.

## Run locally

Use Node.js 22 or newer. Run `npm ci` and `npm run render` from the repository root. Set `GITHUB_TOKEN` to use authenticated GitHub API limits. Set `PREVIEW` to an existing folder to write PNG previews there. Set `DEV_CACHE=1` to reuse one GitHub fetch from `.cache/data.json` across local renders. Run `npm run capture -- flingering` to recapture one site; without a name it recaptures every site.

## Test

Run `npm run typecheck` and `npm run render`. Inspect the generated activity card for legible labels and a nonempty calendar.

## Deploy

Push the source and matching generated card to `main`. GitHub renders the README from that branch. `.github/workflows/render.yml` also regenerates the cards on relevant pushes, manual dispatch, and daily at 03:00 UTC.

## Rules from the user

- Use the commit-first activity layout and real counts.
- Keep the dark theme with purple accents (the "command palette" design).
- No LinkedIn link in the README. The Satori credit line was removed by the user; do not add it back.
- Project cards use a blurred background, "blur them enough that text is readable properly", with the project's logo as the title.
- FlingeRing goes first; the `status` project was removed (2026-12-25).
- FlingeRing's background is its share image, https://flingering.com/link.jpg.
- Merge the user's own GitHub edits with `git pull --rebase`; never reset over the remote.

## Current state

The project cards are, in order, FlingeRing, AB/0, VoidBox and RephraserAI. The header lists the first three.

The activity renderer uses public default-branch commit search and public merged PR search. The purple heatmap displays GitHub's contribution calendar and its published total.

## In progress / next

The FlingeRing change is committed locally on 2026-12-25 and waits for the user's approval to push. After pushing, check that the render workflow succeeds.

The existing workflow refreshes the numbers on its daily schedule.

## Decisions

The headline counts unique commit SHAs and the public non-fork repositories that contain them. The merged PR count uses the merge date. Both queries use the dates from the contribution calendar.

FlingeRing has no public repository, so its config entry has no `repo` and its card shows no star count. Its `dim: 0.5` darkens the light share image so the text stays readable.

Blur is baked into PNGs at build time because live SVG blur filters made the page lag.

## Gotchas

The daily workflow commits to `main`, so pull before working. Unauthenticated local renders can get a 403 from the GitHub search API; wait a minute and retry with `DEV_CACHE=1`.

GitHub's calendar includes other contribution types and can temporarily retain old contributions after a history rewrite. GitHub search caps each query at 1,000 hits. The renderer fails visibly if the commit query exceeds that limit or GitHub returns incomplete results.

## Recent log

- 2026-12-25 Added FlingeRing as the first project card, removed `status`, brightened the domain text on cards, deleted a stray screenshot (`media$1.png`).
- 2026-12-11 Replaced the activity summary with live public commit, repository, and merged PR counts.
