// Single source for every dealer hub video.
//
// TO ADD A FINISHED VIDEO
//   1. Put the MP4, captions (.vtt) and poster JPG in public/dealer-hub/media/.
//      Everything under /dealer-hub/ is served only to signed-in dealers, so training
//      videos that show order documents belong there, not in public/videos/.
//   2. Find its entry in `series` below and set status: 'live', then fill in
//      file, captions, poster, seconds and chapters.
//   That is all. The video library, its own page, the step page it belongs to, the
//   first-order path and every embed on older pages pick it up from here.
//
// Rep-only videos are deliberately not in this file. Hub pages are screen-shared with
// designers and this repository is readable by anyone, so they live elsewhere.

import existing from './existingVideos.json';
// The six videos to watch before a first order. Also read by the progress function.
import firstOrderIds from './firstOrder.json';
import type { StepId } from './steps';

export type VideoStatus = 'live' | 'in-review' | 'planned';
export type Audience = 'designers' | 'dealers' | 'everyone';

export interface Chapter {
  /** Seconds from the start. */
  t: number;
  label: string;
}

export interface HubVideo {
  id: string;
  title: string;
  description: string;
  step: StepId;
  status: VideoStatus;
  audience: Audience;
  /** Library filter. */
  category: 'ordering' | 'software' | 'product' | 'process' | 'expectations' | 'warranty' | 'getting-started' | 'dealer-spotlight';
  /** Number in the "Order Right the First Time" series, when it is part of it. */
  seriesNumber?: number;
  /** One of the six videos to watch before a first order. */
  firstOrder?: boolean;
  /** Planned running time in minutes, shown until the video is live. */
  plannedMinutes?: number;
  file?: string;
  seconds?: number;
  poster?: string;
  captions?: string;
  captionsLabel?: string;
  chapters?: Chapter[];
  /** "Apply this lesson" prompt. */
  apply?: string;
  transcriptNote?: string;
  /** Hide this video automatically once the named video is live. */
  retireWhenLive?: string;
  /** Notes for us. Never rendered on a page. */
  internalNote?: string;
}

/** While true, steps and the library list videos that are in production. Set to
 *  false to show only finished videos. */
export const SHOW_IN_PRODUCTION = true;

// ---------------------------------------------------------------------------
// Videos already in the hub (details extracted from the old pages into JSON).
// ---------------------------------------------------------------------------

const placement: Record<string, Partial<HubVideo>> = {
  'how-to-fill-out-shiloh-cabinetry-cover-sheet': {
    step: 'prepare',
    retireWhenLive: 'cover-sheet-governs',
    internalNote:
      'Recorded December 2023. Never mentions that the PDF cover sheet must not be sent with a 2020 report, which is the error "The cover sheet governs" teaches. Retires automatically when that video goes live.',
  },
  'custom-quote-worksheet-overview': { step: 'quote' },
  'lead-times': { step: 'delivery' },
  'warranty-request-form-review': { step: 'fix-a-problem', category: 'warranty' },
  'painted-hardwood-selection-2020': { step: 'prepare' },
  'fill-a-blind-base': { step: 'prepare' },
  'make-a-copy-of-2020-catalog': { step: 'prepare' },
  'appliance-cutouts': { step: 'prepare' },
  'appliance-panels': { step: 'prepare' },
  'eclipse-standard-modifications': { step: 'quote' },
  'gola-channel-training-overview': {
    step: 'sell-and-spec',
    internalNote: 'States that cabinets are factory-prepped with the groove for the LED strip. LED prep is unresolved with the factory; confirm before this stays up.',
  },
  'caruso-eclipse-kitchen': { step: 'sell-and-spec', audience: 'everyone' },
  'greenwood-eclipse-grain-matched-oak': { step: 'sell-and-spec', audience: 'everyone' },
  'process-acknowledgment': { step: 'confirmation' },
  'process-delivery': { step: 'delivery' },
  'process-wood-variation': { step: 'sell-and-spec', category: 'expectations' },
  'process-parts': { step: 'fix-a-problem' },
  'process-closeout': { step: 'delivery' },
};

const existingVideos: HubVideo[] = (existing as any[]).map((v) => ({
  status: 'live' as VideoStatus,
  audience: 'designers' as Audience,
  step: 'prepare' as StepId,
  ...v,
  chapters: v.chapters ?? [],
  apply: v.apply ?? undefined,
  transcriptNote: v.transcriptNote ?? undefined,
  captions: v.captions ?? undefined,
  captionsLabel: v.captionsLabel ?? undefined,
  ...placement[v.id],
}));

// ---------------------------------------------------------------------------
// "Order Right the First Time" and the training series around it.
// Numbers follow the December 2026 plan. 44-46 are rep-only and are not listed here.
// ---------------------------------------------------------------------------

type Planned = Omit<HubVideo, 'status' | 'audience'> & { status?: VideoStatus; audience?: Audience };
const p = (v: Planned): HubVideo => ({
  status: 'planned',
  audience: 'designers',
  ...v,
  firstOrder: (firstOrderIds as string[]).includes(v.id),
});

const series: HubVideo[] = [
  // Ordering
  p({ id: 'ack-24-hour-clock', seriesNumber: 1, title: 'Your acknowledgment and the 24-hour clock', step: 'confirmation', category: 'ordering', plannedMinutes: 3, status: 'in-review', audience: 'everyone',
      description: 'The 24 hours to change an order start when your first confirmation arrives, and a revised confirmation does not restart them. See how to check your order before you send it and what to do the day the confirmation lands.',
      apply: 'Find out which email address receives your order confirmations. On your next order, check your 2020 order report or PDF order form line by line before you send it, then compare it with the confirmation the same day and send every change in one reply.',
      internalNote: 'Draft built (2:47). Factory has not confirmed the "changes after 24 hours are a courtesy until parts are cut" line or the four-day example. Shows only the Eclipse form.' }),
  p({ id: 'reading-your-acknowledgment', seriesNumber: 2, title: 'Reading an acknowledgment against your 2020 report', step: 'confirmation', category: 'ordering', plannedMinutes: 5,
      description: 'A line-by-line comparison of a real confirmation with the order that was sent, and where entry errors usually hide.' }),
  p({ id: 'cover-sheet-governs', seriesNumber: 3, title: 'The cover sheet governs', step: 'send', category: 'ordering', plannedMinutes: 3, status: 'in-review', audience: 'everyone',
      description: 'Order entry starts with the cover sheet, on Shiloh, Eclipse and Aspect alike. See which document the factory follows, why a PDF cover sheet should not travel with a 2020 report, and the two right ways to send an order.',
      apply: 'Before you send your next order, read the selections at the top against what you sold. When the confirmation arrives, read the Header Options on page one the same day.',
      internalNote: 'Draft built (2:41). To confirm with the factory: where the 2020 order form is found, and that "2020 report by itself" is how they want it sent. Worked example is an Eclipse order.' }),
  p({ id: 'part-numbers-versus-notes', seriesNumber: 4, title: 'Part numbers versus notes', step: 'prepare', category: 'ordering', plannedMinutes: 2,
      description: 'A part number describes one cabinet and a note can change it. How the two work together, and what happens when they disagree.',
      internalNote: 'Overlaps video 19 (real dimensions 2020 hides). Decide whether to merge.' }),
  p({ id: 'grain-direction', seriesNumber: 5, title: 'Grain direction on doors and panels', step: 'prepare', category: 'ordering', plannedMinutes: 3,
      description: 'Horizontal and vertical grain door styles, and why every panel line should state the grain direction you want.' }),
  p({ id: 'clean-order-package', seriesNumber: 6, title: 'Sending a clean order package', step: 'send', category: 'ordering', plannedMinutes: 3, audience: 'everyone',
      description: 'One package, an order form every time, and only the appliance pages that apply.' }),
  p({ id: 'modification-charges', seriesNumber: 7, title: 'Modification charges', step: 'quote', category: 'ordering', plannedMinutes: 4,
      description: 'How size changes, finished interiors and color matches are charged, and where to enter them in 2020.',
      internalNote: 'Charge percentages were explained differently across sessions. Confirm one version with WW before scripting.' }),
  p({ id: '2020-notes-that-print', seriesNumber: 8, title: '2020 notes that actually print', step: 'prepare', category: 'software', plannedMinutes: 3,
      description: 'Which notes and attributes reach the WW order report, and how to check the report before you submit.' }),
  // Appliances
  p({ id: 'appliance-cutout-form', seriesNumber: 9, title: 'The appliance cutout form, start to finish', step: 'prepare', category: 'product', plannedMinutes: 5,
      description: 'Verify the appliance spec sheet, fill in the cutout form and send it with the order.' }),
  p({ id: 'panel-ready-appliances', seriesNumber: 10, title: 'Panel-ready appliances and five-piece doors', step: 'prepare', category: 'product', plannedMinutes: 3,
      description: 'Bracket locations on appliance panels, and when a one-piece door is the better choice.' }),
  // Expectations
  p({ id: 'white-oak', seriesNumber: 11, title: 'White oak: plain, rift, quarter-sawn and veneer', step: 'sell-and-spec', category: 'expectations', plannedMinutes: 4, audience: 'everyone',
      description: 'What each cut looks like, and how veneer panels differ from solid wood in figure and in how they take stain.' }),
  p({ id: 'painted-finish-over-time', seriesNumber: 12, title: 'What a painted finish does over time', step: 'sell-and-spec', category: 'expectations', plannedMinutes: 3, audience: 'everyone',
      description: 'Joint lines, seasonal movement and touch-up, so customers know what a painted kitchen looks like after a year.' }),
  p({ id: 'built-that-way', seriesNumber: 13, title: 'Built that way', step: 'sell-and-spec', category: 'expectations', plannedMinutes: 3, audience: 'everyone',
      description: 'How pantry pull-outs, corner units and pocket doors are designed to work, so normal behavior is understood before install.' }),
  p({ id: 'custom-paint', seriesNumber: 14, title: 'Custom paint and what we do not offer', step: 'sell-and-spec', category: 'expectations', plannedMinutes: 3,
      description: 'How the custom paint program works, from sample door approval to minimums and fees.',
      internalNote: 'Custom stain availability still to confirm with WW.' }),
  // Warranty and samples
  p({ id: 'filing-a-warranty-claim', seriesNumber: 15, title: 'Filing a warranty claim in the portal', step: 'fix-a-problem', category: 'warranty', plannedMinutes: 4, audience: 'dealers',
      description: 'Choosing the line, adding photos and naming the part by position, so the claim is complete the first time.' }),
  p({ id: 'what-warranty-covers', seriesNumber: 16, title: 'What warranty covers and what you budget for', step: 'fix-a-problem', category: 'warranty', plannedMinutes: 3, audience: 'dealers',
      description: 'Where warranty ends and normal job cost begins, and when to call your rep.' }),
  p({ id: 'express-and-replacements', seriesNumber: 17, title: 'Express orders and replacement timing', step: 'delivery', category: 'warranty', plannedMinutes: 2, audience: 'dealers',
      description: 'How replacement parts are scheduled, and what to ask up front when timing is tight.' }),
  p({ id: 'samples', seriesNumber: 18, title: 'Samples', step: 'sell-and-spec', category: 'getting-started', plannedMinutes: 2, audience: 'dealers',
      description: 'How to order samples, how long they take, and keeping stock of your most-sold colors.' }),
  // From Gillian's trainings
  p({ id: 'real-dimensions', seriesNumber: 19, title: 'Real dimensions 2020 hides', step: 'prepare', category: 'software', plannedMinutes: 3,
      description: 'The actual built height, depth and toe dimensions behind the nominal sizes you see in 2020.',
      internalNote: 'Overlaps video 4. Decide whether to merge.' }),
  p({ id: 'finished-ends', seriesNumber: 20, title: 'Finished ends: Shiloh versus Eclipse', step: 'sell-and-spec', category: 'product', plannedMinutes: 4,
      description: 'How finished ends are built on each line, what ships loose, and what an upgrade changes about your finished parts.' }),
  p({ id: 'portal-setup', seriesNumber: 21, title: 'Portal setup and the acknowledgment inbox', step: 'start', category: 'getting-started', plannedMinutes: 3, audience: 'dealers',
      description: 'Admins, power users, and why a shared orders address should receive your confirmations.' }),
  p({ id: 'one-catalog-per-finish', seriesNumber: 22, title: 'One catalog per finish, one order per catalog', step: 'prepare', category: 'software', plannedMinutes: 3,
      description: 'Using catalog copies for jobs with more than one finish or door style.' }),
  p({ id: 'self-check-before-you-send', seriesNumber: 23, title: 'The self-check before you send', step: 'send', category: 'ordering', plannedMinutes: 3,
      description: 'Line numbers on the drawings, then drawings and order side by side, with a second person checking.' }),
  p({ id: 'orders-or-customer-service', seriesNumber: 24, title: 'Orders or customer service: which address', step: 'send', category: 'ordering', plannedMinutes: 2, audience: 'everyone',
      description: 'What goes to the factory orders address and what goes to customer service.' }),
  p({ id: 'setting-up-2020', seriesNumber: 25, title: 'Setting up 2020 for WW', step: 'prepare', category: 'software', plannedMinutes: 4,
      description: 'Catalogs, the order report, file recovery and placement settings.' }),
  p({ id: 'interactive-spec-book', seriesNumber: 26, title: 'Finding anything in the interactive spec book', step: 'prepare', category: 'software', plannedMinutes: 3,
      description: 'Where modifications live, the change log, and searching with the factory\u2019s own terms.' }),
  p({ id: 'oversize-and-scribe', seriesNumber: 27, title: 'Oversize and scribe', step: 'prepare', category: 'product', plannedMinutes: 3,
      description: 'Ordering exposed panels and refrigerator surrounds large so they can be cut to fit on site.' }),
  p({ id: 'toe-kicks-islands-fillers', seriesNumber: 28, title: 'Toe kicks, islands and fillers', step: 'prepare', category: 'product', plannedMinutes: 4,
      description: 'Flush and removable toes, wrapping corners, and which face of a filler is finished.' }),
  p({ id: 'blind-corners', seriesNumber: 29, title: 'Blind corners', step: 'prepare', category: 'product', plannedMinutes: 3,
      description: 'How far to pull a blind cabinet, filling the blind, and the door options.' }),
  p({ id: 'standard-and-not', seriesNumber: 30, title: 'What is standard and what is not', step: 'sell-and-spec', category: 'product', plannedMinutes: 3,
      description: 'Shelves, rollouts, hardware and other items people assume are included.',
      internalNote: 'LED prep is unresolved with the factory. Leave it out until confirmed.' }),
  p({ id: 'species-finish-laminate', seriesNumber: 31, title: 'Species, finish and laminate', step: 'sell-and-spec', category: 'product', plannedMinutes: 3,
      description: 'How species, paint, glaze and laminate selections relate, and which combinations are not available.' }),
  p({ id: 'edge-profiles', seriesNumber: 32, title: 'Edge profiles', step: 'sell-and-spec', category: 'product', plannedMinutes: 2,
      description: 'Which edge profile applies to paint, inset and laminate.' }),
  p({ id: 'cheapest-way-to-hit-a-size', seriesNumber: 33, title: 'The cheapest way to hit a size', step: 'quote', category: 'product', plannedMinutes: 3,
      description: 'Standard depths, sizing down, and width allowances that get the cabinet you need without paying more than necessary.',
      internalNote: 'Depends on the charge rules still to be confirmed with WW.' }),
  p({ id: 'custom-quotes-pricing-by-hand', seriesNumber: 34, title: 'Custom quotes, and pricing by hand', step: 'quote', category: 'ordering', plannedMinutes: 4,
      description: 'When a custom quote is needed and what to send, plus the order of markups for dealers not on 2020.' }),
  p({ id: 'which-line-for-which-job', seriesNumber: 35, title: 'Which line for which job', step: 'sell-and-spec', category: 'product', plannedMinutes: 3, audience: 'everyone',
      description: 'Where Aspect, Eclipse, Shiloh and Nevara each fit.' }),
  p({ id: 'what-to-send-before-you-quote', seriesNumber: 36, title: 'What to send your rep before you quote', step: 'quote', category: 'ordering', plannedMinutes: 2,
      description: 'Drawings, elevations, the design file and appliance specs.' }),
  p({ id: 'tall-cabinets-appliance-walls', seriesNumber: 37, title: 'Tall cabinets and appliance walls', step: 'prepare', category: 'product', plannedMinutes: 3,
      description: 'Maximum heights, deeper talls for refrigerators and ovens, and the removable toe for low ceilings.' }),
  p({ id: 'lift-doors-touch-to-open', seriesNumber: 38, title: 'Lift doors and touch-to-open', step: 'sell-and-spec', category: 'product', plannedMinutes: 3,
      description: 'Size limits and restrictions on lift systems and touch-to-open hardware, and what cannot be added later.' }),
  p({ id: 'mixed-drawer-fronts', seriesNumber: 39, title: 'Mixed and substituted drawer fronts', step: 'prepare', category: 'software', plannedMinutes: 2,
      description: 'Where to set drawer fronts in 2020 and the note that has to go with the change.' }),
  p({ id: 'catalog-updates', seriesNumber: 40, title: 'Catalog updates and old jobs', step: 'prepare', category: 'software', plannedMinutes: 2,
      description: 'Naming catalog versions, and keeping the prior version for jobs already quoted.' }),
  p({ id: 'ship-date-is-not-arrival', seriesNumber: 41, title: 'Ship date is not arrival date', step: 'delivery', category: 'ordering', plannedMinutes: 2, audience: 'dealers',
      description: 'What the portal shows, how parcel and truck shipments differ, and planning install around arrival.' }),
  p({ id: 'ordering-a-showroom-display', seriesNumber: 42, title: 'Ordering a showroom display', step: 'start', category: 'getting-started', plannedMinutes: 3, audience: 'dealers',
      description: 'The extra paperwork a display order needs, and how your rep submits it with you.' }),
  p({ id: 'your-first-30-days', seriesNumber: 43, title: 'Your first 30 days', step: 'start', category: 'getting-started', plannedMinutes: 3, audience: 'dealers',
      description: 'Portal, order form and modifications, samples, your first order, then a review.' }),
];

// ---------------------------------------------------------------------------

const all: HubVideo[] = [...series, ...existingVideos];

const ids = new Set<string>();
for (const v of all) {
  if (ids.has(v.id)) throw new Error(`Duplicate dealer hub video id: ${v.id}`);
  ids.add(v.id);
  if (v.status === 'live' && !v.file) throw new Error(`Video "${v.id}" is live but has no file.`);
}

const isLive = (id: string) => all.some((v) => v.id === id && v.status === 'live');

/** Every video a dealer may see: live, not retired, plus those in production when enabled. */
export const videos: HubVideo[] = all.filter((v) => {
  if (v.retireWhenLive && isLive(v.retireWhenLive)) return false;
  if (v.status === 'live') return true;
  return SHOW_IN_PRODUCTION;
});

export const liveVideos = videos.filter((v) => v.status === 'live');
export const upcomingVideos = videos.filter((v) => v.status !== 'live');
export const videoById = (id: string) => all.find((v) => v.id === id);
export const videoByFile = (file: string) => all.find((v) => v.file === file);
export const videosForStep = (step: StepId) => videos.filter((v) => v.step === step);
export const firstOrderVideos = (firstOrderIds as string[]).map((id) => {
  const video = all.find((v) => v.id === id);
  if (!video) throw new Error(`firstOrder.json names an unknown video: ${id}`);
  return video;
});
export const videoHref = (v: HubVideo) => `/dealer-hub/videos/${v.id}/`;

export const categoryLabels: Record<HubVideo['category'], string> = {
  'ordering': 'Ordering',
  'software': '2020 Software',
  'product': 'Product Training',
  'process': 'Process Lessons',
  'expectations': 'Customer Expectations',
  'warranty': 'Warranty',
  'getting-started': 'Getting Started',
  'dealer-spotlight': 'Dealer Spotlights',
};

export const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};
