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

## Sign-in

Dealers sign in on `public/dealer-hub/index.html`. The check happens on the server:

- `netlify/edge-functions/dealer-hub-gate.ts` serves `/dealer-hub/*` (pages and `/dealer-hub/media/`) only with a valid session.
- `netlify/functions/dealer-hub-login.mts` and `dealer-hub-logout.mts` start and end a session.
- Accounts are stored hashed in Netlify, managed with `scripts/dealer-hub-users.mjs`. No usernames or passwords are in this repository.

**Before this goes live:** set `DEALER_HUB_SESSION_SECRET` in Netlify and load accounts with the script, or nobody can sign in. Issue new passwords; the old ones were public.

## Who watched what

A finished video is recorded against the signed-in account by `netlify/functions/dealer-hub-progress.mts`. When an account finishes the six videos in `firstOrder.json`, a note is added to the matching HubSpot contact and an email goes to `LEAD_ALERT_TO`. `node scripts/dealer-hub-progress.mjs --csv` lists everyone.

Checks: `npm run test:hub`.

## Help desk (AI assistant)

A signed-in designer can ask a question in the "Ask a question" panel. It is an AI assistant and says so on every answer.

**It is off.** It runs only when both `DEALER_HUB_HELP_ENABLED=1` and `ANTHROPIC_API_KEY` are set in Netlify. Until then nothing shows in the hub.

- **What it reads:** `src/pages/dealer-hub/help-kb.json.ts` builds its reading list from the same data as the pages: steps, videos (rules, chapters, transcripts), the two checklists, FAQs, forms and the reference pages. Add a video or a rule and it knows it at the next build. Rep-only fields are never included.
- **Spec books and team answers (private packs):** the factory spec books and the answers a person on the team has confirmed are not in this repository, because the spec books are dealer-only and the repository is public. They are built into `help-kb-private/` (ignored by git) and loaded into Netlify:
  - `python3 scripts/help-kb/build_spec_pack.py --line eclipse --version 8.8.1 --pdf <catalog.pdf> --out help-kb-private/spec-eclipse.json` makes one entry per catalog page plus an index of which page each item is on.
    A page with no page label (warranty, change log, order forms) is named by its PDF page (`spec-eclipse-pdf190`). Tables of contents and indexes are read for their rows, not kept as pages; the change log is kept. `python3 scripts/help-kb/test_build_spec_pack.py` checks the builder with made-up pages.
  - `python3 scripts/help-kb/build_sku_pack.py …` lists which catalog codes exist and their page. No prices: a price is only quoted from a spec book page.
  - `help-kb-private/team-answers.json` holds answers taken from the team's replies to dealers. An entry marked `"hold": true` is waiting for a person to confirm it and is never used.
  - `node scripts/dealer-hub-help-kb.mjs check|put|list|remove` validates and uploads. The help desk picks up a change within ten minutes.
  - `node scripts/help-kb/eval_retrieval.mjs <questions.json>` shows what the help desk would be given to read for a list of questions, without calling the model.
  - When a new spec book is issued, rebuild and `put` that pack. Until the whole book is loaded, the help desk says which page an item is on and hands the question to a person.
- **Which source wins:** the spec book. Where a hub page disagrees with it, the help desk goes with the spec book and hands off so the page gets corrected.
- **What it covers:** ordering and confirmations, how custom quotes and charges work, 2020, product and specs.
- **What it hands to a person:** pricing for a dealership, anything about one particular order, dates for a real job, warranty and credit decisions, anything the hub does not cover. The rules are the `RULES` text in `netlify/lib/dealer-hub-help.mjs`.
- **Where a handed-off question goes:** a HubSpot ticket on the designer's contact and company (`DEALER_HUB_HELP_TICKET_PIPELINE`, `_STAGE`, `_OWNER_ID`). If the HubSpot token cannot write tickets, a note goes on the contact instead. Set `DEALER_HUB_HELP_ALERT_TO` to also send an email. The designer is told who has the question and is never given a reply time.
- **Every question is kept** in the `dealer-hub-help` blob store (`questions/<id>`), answered or not, so the questions designers ask can be read back.
- **Limits:** 30 questions a day per account and 400 a day in total, both adjustable. Rep sign-ins get answers but never create tickets.
- **The function:** `netlify/functions/dealer-hub-help.mts`. The panel: `src/components/hub/HelpDesk.astro`.

**Before switching it on:** give the HubSpot private app the tickets scope, decide which ticket pipeline these land in (today the only one is Warranty Claims), sign in as a rep and ask it twenty real questions.

Checks: `npm run build && npm run test:help`.

## Pages folded into the steps

Ordering SOPs, Project Workflows, Training and 2020 / ProKitchen Training are no longer pages. Their content appears on the step pages (see `procedure` and `practice` in `steps.ts`), and their old addresses redirect.

## Layout and tools (December 2026 UX pass)

- **Hub bar:** hub pages use their own slim bar (`DealerHubLayout.astro`), not the public site header. It holds search, Present, and sign-out.
- **Search:** `src/pages/dealer-hub/search-index.json.ts` builds one index of steps, videos, forms, FAQs and pages. Nothing to maintain by hand.
- **Presentation view:** the Present button hides the menu and enlarges the text for screen sharing. It stays on from page to page until switched off.
- **Step pages:** forms and the request button sit at the top, then `rules` from `steps.ts`, then videos. Procedure and practice open on click.
- **Forms & Downloads:** generated as a table (`formsTableHtml` in `src/lib/dealerHub.ts`) from the form list in `src/legacy-hub/downloads.html`.
- **Type:** body text is Assistant, headings Questrial. Sizes under 13px on older pages are lifted at build time.

## Each dealer's own rep

Give an account a state and the dashboard shows that state's rep (`states` in `team.ts`):

    node scripts/dealer-hub-users.mjs add kat@shop.com "Kat · Shop" CO
    node scripts/dealer-hub-users.mjs state kat@shop.com CO

The import CSV accepts an optional `state` column. A change takes effect the next time the person signs in.

## Photo archive and video library

- The dealer photo archive is its own page, `/dealer-hub/marketing/photos/`, built from the photo section of `src/legacy-hub/downloads.html`.
- The video library shows one compact row per video; opening a row shows the player. `/dealer-hub/videos/#<video id>` opens that row.

## How videos are delivered (December 2026 rebuild)

Reps deliver the videos, one at a time, when a designer has the problem. The hub is where the link lands.

- **`delivery.ts`** holds, for each video: the mistake it prevents (the page headline), its three rules, the lines it applies to, when a rep should send it, and a message to paste. `hold` hides a video from dealers.
- **`/dealer-hub/videos/<id>/`** is the page a rep sends. It plays with captions on and writes the three rules under the player.
- **`/dealer-hub/rep/`** is for reps only (accounts with `role rep`, set with `node scripts/dealer-hub-users.mjs role <username> rep`). It lists every video by moment with its message and a copy button.
- **Personal links.** With a designer's email entered on the rep page, the copied link signs that designer in on click and records what they watch against their HubSpot contact. It needs `HUBSPOT_PRIVATE_APP_TOKEN` and works for 90 days for whoever holds it. Set `DEALER_HUB_LINK_EPOCH` (Unix seconds) to cancel every link made before that time. `scripts/dealer-hub-links.mjs` makes one from the command line.
- **Video files** go in `public/dealer-hub/media/` as `<id>.mp4` (plus `.vtt` and `.jpg`). A video is playable when its file is there at build time. They are not committed while this repository is public; see the README in that folder.
- **`checks.ts`** is the pre-send check and the confirmation check at `/dealer-hub/check/`. Each item is a rule from a video; keep the two files in step.
- **Cabinet line.** The switch at the top hides anything marked `data-lines` for another line. Only videos, check items and rep rows are tagged so far; the older reference pages are not.
