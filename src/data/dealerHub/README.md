# Dealer hub data

Everything the dealer hub repeats lives here, once.

| File | What it holds | Used by |
|---|---|---|
| `videos.ts` | Every video: finished, in review and in production | Video library, each video's own page, the step pages, the first-order path, and every player on older pages |
| `existingVideos.json` | Details of the videos recorded before December 2026 | `videos.ts` |
| `steps.ts` | The seven order steps plus "Start here": text, forms, reference links, button | Dashboard, sidebar, step pages |
| `team.ts` | The team roster and support contacts | Dashboard, Support, Onboarding, Designer Onboarding |
| `nav.ts` | The sidebar | Every hub page |

## Add a finished video

1. Put the MP4 in `public/videos/`, captions (`.vtt`) in `public/videos/captions/`, and a poster JPG in `public/videos/posters/`. Keep the MP4 compressed (720p).
2. In `videos.ts`, find the entry and set `status: 'live'`, then add `file`, `captions`, `poster`, `seconds` and `chapters`.

Nothing else needs editing. A video marked `retireWhenLive` disappears when its replacement goes live.

## Before publishing

- `SHOW_IN_PRODUCTION` in `videos.ts` controls whether unfinished videos are listed. Set it to `false` to show finished videos only.
- `internalNote` fields are never shown on a page, but this file is readable by anyone who can read the repository.

## Older pages

`src/legacy-hub/` holds the previous hub pages. Their own content is shown inside the current layout by `src/pages/dealer-hub/[...legacy].astro`. When a page is rewritten into the step structure, delete its file there.

The sign-in page is still `public/dealer-hub/index.html`.
