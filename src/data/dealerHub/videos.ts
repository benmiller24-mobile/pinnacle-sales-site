// Single source for every dealer hub video.
//
// TO ADD A FINISHED VIDEO
//   1. Put <id>.mp4 in public/dealer-hub/media/, with <id>.vtt (captions) and
//      <id>.jpg (poster) beside it when they exist. Everything under /dealer-hub/
//      is served only to signed-in dealers, so training videos that show order
//      documents belong there, not in public/videos/.
//   2. Make sure it has an entry in `series` below (id, title, step, seconds), and
//      an entry in delivery.ts (the three rules, and what a rep says when sending it).
//   That is all. A video is playable when its file is in the media folder at build
//   time. Its own page, the rep page, the page for its step, the first-order path
//   and the library pick it up from here.
//
// Rep-only videos are deliberately not in this file. Hub pages are screen-shared with
// designers and this repository is readable by anyone, so they live elsewhere.

import existing from './existingVideos.json';
// The six videos to watch before a first order. Also read by the progress function.
import firstOrderIds from './firstOrder.json';
import type { StepId } from './steps';
import { deliveryFor, allLines, type Line } from './delivery';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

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
  /** Series this video belongs to, and its number in that series. */
  series?: string;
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
  /** Notes for us. Shown to reps on the rep page, never to dealers. */
  internalNote?: string;

  // ---- From delivery.ts ----
  /** The mistake this video prevents, in the designer's words. */
  problem?: string;
  /** The three things to remember. */
  rules?: string[];
  /** Cabinet lines it applies to. Always set; all three when delivery.ts names none. */
  lines: Line[];
  /** When a rep should send it. */
  sendWhen?: string;
  /** What a rep says when sending it. */
  message?: string;
  /** A reason not to show or send it yet. Hidden from dealers while set. */
  hold?: string;
  /** Built but not yet signed off: was 'in-review' before its file arrived. */
  draft?: boolean;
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
    internalNote:
      'Recorded December 2023. Never mentions that the PDF cover sheet must not be sent with a 2020 report, which is the error "The cover sheet governs" teaches. Send that one for the rule; this one only for how to fill in the Shiloh form.',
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

const existingVideos: Omit<HubVideo, 'lines'>[] = (existing as any[]).map((v) => ({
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
// The two series built in December 2026, then the videos still to make.
// Plan numbers 44-46 are rep-only and are not listed here.
// ---------------------------------------------------------------------------

type Planned = Omit<HubVideo, 'status' | 'audience' | 'lines'> & { status?: VideoStatus; audience?: Audience };
const p = (v: Planned): Omit<HubVideo, 'lines'> => ({
  status: 'planned',
  audience: 'designers',
  ...v,
  firstOrder: (firstOrderIds as string[]).includes(v.id),
});

const series: HubVideo[] = [
  // ------------------------------------------------------------------------
  // "Order Right the First Time": built December 2026, in review.
  // ------------------------------------------------------------------------
  p({ id: 'acknowledgment-one-business-day', series: 'Order Right the First Time', seriesNumber: 1, title: 'Your acknowledgment and your one business day', step: 'confirmation', category: 'ordering', seconds: 166, status: 'in-review', audience: 'everyone',
      description: 'What the factory confirmation is, who should receive it, and how to use your one business day to make changes.',
      internalNote: 'Re-cut 22 Dec 2026 with the one-business-day rule. The factory\u2019s own notice on page 3 of the confirmation still reads 24 hours; the video says "The form still says 24 hours. Plan on one business day." Still says later changes are a favor until parts are cut. Covers the same ground as acknowledgment-check (2020 series, 1:39), which is the shorter one to send.' }),
  p({ id: 'cover-sheet-governs', series: 'Order Right the First Time', seriesNumber: 2, title: 'The cover sheet governs', step: 'send', category: 'ordering', seconds: 158, status: 'in-review', audience: 'everyone',
      description: 'Order entry starts with the cover sheet, on Shiloh, Eclipse and Aspect alike. See which document the factory follows, why a PDF cover sheet should not travel with a 2020 report, and the two right ways to send an order.',
      apply: 'Before you send your next order, read the selections at the top against what you sold. When the acknowledgment arrives, read the Header Options on page one the same day.',
      internalNote: 'Review page of 22 Dec 2026 still reads "24 hours from the first confirmation" in the narration; confirm the re-cut changed it. To confirm with the factory: where the 2020 order form is found, and that the 2020 report is sent by itself.' }),
  p({ id: 'notes-override-part-number', series: 'Order Right the First Time', seriesNumber: 3, title: 'Your notes override the part number', step: 'prepare', category: 'ordering', seconds: 142, status: 'in-review',
      description: 'A 30 inch wall cabinet is built 30 1/2 inches tall, and a size written in a note changes the cabinet. When to write a size on a line, and when to leave the part number alone.',
      internalNote: 'Patched 21 Dec 2026: narration, caption and badge now say one business day. States a true-30 exception for Eclipse and Aspect refrigerator wall cabinets that toe-kick-4-inches does not mention.' }),
  p({ id: 'grain-direction-on-panels', series: 'Order Right the First Time', seriesNumber: 4, title: 'Grain direction on panels', step: 'prepare', category: 'ordering', seconds: 133, status: 'in-review',
      description: 'The door grain setting covers doors, drawer fronts and decorative door end panels. Every other panel needs its own grain note, with real dimensions.',
      internalNote: 'Patched 21 Dec 2026: narration, caption and badge now say one business day. The printed rule is confirmed for Eclipse only. Where the note goes in 2020 still needs confirming.' }),
  p({ id: 'send-one-clean-order', series: 'Order Right the First Time', seriesNumber: 5, title: 'Send one clean order', step: 'send', category: 'ordering', seconds: 123, status: 'in-review', audience: 'everyone',
      description: 'One project, sent once, marked "Ship together", with one cutout form and one spec page for each appliance.',
      internalNote: 'CONFLICT with one-catalog-per-finish and submit-your-order: this says one project is one order; those say one order per catalog, each with its own PO. Settle the wording before any of the three goes live. Patched 21 Dec 2026: narration, caption and badge now say one business day.' }),

  p({ id: 'panel-ready-appliances', series: 'Order Right the First Time', title: 'Panel-ready appliances', step: 'prepare', category: 'product', seconds: 145, status: 'in-review',
      description: 'The back of a five-piece door is not flat, so a panel-ready appliance may not mount to it. Which panel to order for a refrigerator, dishwasher or beverage center, and what to send with it.',
      internalNote: 'Based on a real December 2026 job; the dealer would still recognize their own photo. To confirm with the factory: whether a refrigerator panel (REF) would have solved that job, and that they are happy to have the one-piece Malibu offered by request. Shop drawing and "circle the model" rules are printed on the Eclipse page only. Shows list prices per square inch.' }),
  p({ id: 'modification-charges-before-you-quote', series: 'Order Right the First Time', seriesNumber: 6, title: 'Modification charges before you quote', step: 'quote', category: 'ordering', seconds: 151, status: 'in-review',
      description: 'The charges that catch people: resizing, finished interiors and custom paint on Shiloh, Eclipse and Aspect. List every change from standard and price it from the spec book before you give a number.',
      apply: 'On your next quote, list every change from standard (sizes, interiors, paint) and price each one from the modifications page before the number goes to your customer.',
      internalNote: 'Re-cut 22 Dec 2026 with the one-business-day rule. Percentages and dollar figures are read from the spec book pages shown; the video goes out of date if the books reprice. The $600 cabinet is an invented example. Overlaps how-to-change-a-cabinet-size, whose 30/50 figures are flagged as unconfirmed.' }),

  // ------------------------------------------------------------------------
  // "2020 for WW": built December 2026 from the 2020 training sessions, in review.
  // ------------------------------------------------------------------------
  p({ id: 'how-to-change-a-cabinet-size', series: '2020 for WW', seriesNumber: 1, title: 'How to properly change a cabinet size and get the price accurate', step: 'quote', category: 'software', seconds: 168, status: 'in-review',
      description: 'Typing a size on the General tab changes the drawing but not the price. Change sizes in Add-Ons so the modification charge reaches your quote.',
      internalNote: 'Charge percentages (30% and 50%) and the Eclipse no-charge width allowance are not yet confirmed with the factory. The two statements of the 30/50 rule in the narration do not quite agree. Names a dollar figure from a real job.' }),
  p({ id: 'check-your-ww-order-report', series: '2020 for WW', seriesNumber: 2, title: 'Check your WW order report before you quote', step: 'quote', category: 'software', seconds: 113, status: 'in-review',
      description: 'Read the order report line by line against your drawing before you quote. A size change with no charge line under it is a charge missing from your price.',
      internalNote: 'Shows list prices and cabinet codes from a real order; list prices on screen are approved (decision of 21 Dec 2026).' }),
  p({ id: 'finished-ends-and-end-panels', series: '2020 for WW', seriesNumber: 3, title: 'Finished ends and end panels', step: 'prepare', category: 'software', seconds: 107, status: 'in-review',
      description: 'The factory finishes only the ends you call out. How to call out each end, add a door end, and size the end panel when the cabinet size changes.',
      internalNote: 'Does not cover Eclipse laminates, which work differently.' }),
  p({ id: 'notes-that-print', series: '2020 for WW', seriesNumber: 4, title: 'Notes that print', step: 'prepare', category: 'software', seconds: 100, status: 'in-review',
      description: 'Use a modification when 2020 has one, and keep notes for what a modification cannot say. Write each note on the item it applies to, so it reads only one way.',
      internalNote: 'Shows a dealer\u2019s real note word for word. Replace it with an invented example before this goes live.' }),
  p({ id: 'one-catalog-per-finish', series: '2020 for WW', seriesNumber: 5, title: 'One catalog per finish', step: 'prepare', category: 'software', seconds: 100, status: 'in-review',
      description: 'A second finish, door, species, drawer guide or interior is a second catalog and a second order. How to see and move items between catalogs.',
      internalNote: 'CONFLICT with send-one-clean-order (see that entry). Screens are from older catalog versions.' }),
  p({ id: 'standard-depths-at-no-charge', series: '2020 for WW', seriesNumber: 6, title: 'Standard depths at no charge', step: 'quote', category: 'software', seconds: 98, status: 'in-review',
      description: 'A standard depth costs nothing when you pick it in Add-Ons. Typing the depth on the General tab does not count.',
      internalNote: 'Every screen is Eclipse. Tall cabinets and the Shiloh inset-only depth are not covered.' }),
  p({ id: 'half-depth-shelves-and-rollouts', series: '2020 for WW', seriesNumber: 7, title: 'Half-depth shelves and rollouts', step: 'quote', category: 'software', seconds: 90, status: 'in-review',
      description: 'Base and tall cabinets come with half-depth shelves unless the spec book says otherwise. How to add full-depth shelves, and what to know about rollouts in deep cabinets.' }),
  p({ id: 'toe-kick-4-inches', series: '2020 for WW', seriesNumber: 8, title: 'Toe kick: 4 inches, not 4 1/2', step: 'sell-and-spec', category: 'software', seconds: 100, status: 'in-review',
      description: 'The toe space is 4 inches and the box is 30 1/2. A 30 inch wall cabinet is 30 1/2 inches tall. Plan heights, stacks and crown from those numbers.',
      internalNote: 'Says the 30 1/2 rule holds on all three lines with no exception; notes-override-part-number names one.' }),
  p({ id: 'acknowledgment-check', series: '2020 for WW', seriesNumber: 9, title: 'The acknowledgment: one business day to check', step: 'confirmation', category: 'ordering', seconds: 99, status: 'in-review', audience: 'everyone',
      description: 'Check every acknowledgment against your order within one business day of the email. Header first, then every line. Reply only if something needs to change.',
      internalNote: 'This is the version with the current rule.' }),
  p({ id: 'oversized-panels-scribe-to-the-wall', series: '2020 for WW', seriesNumber: 10, title: 'Oversized panels: scribe to the wall', step: 'prepare', category: 'software', seconds: 108, status: 'in-review',
      description: 'Order the end panel bigger than the cabinet and cut it to fit on site. Which panel to use on a face frame line and on Eclipse.',
      internalNote: 'The face frame method was described for Shiloh only and extended to Aspect; confirm.' }),
  p({ id: 'fillers-and-trimming', series: '2020 for WW', seriesNumber: 11, title: 'Fillers and trimming', step: 'prepare', category: 'software', seconds: 99, status: 'in-review',
      description: 'Draw the filler at the size it will be after trimming, so the drawing matches the kitchen. What to do when a filler will not trim.',
      internalNote: 'OPEN: does a trimmed size on the order make the factory cut the filler and charge for it? Confirm before this goes live.' }),
  p({ id: 'custom-quotes', series: '2020 for WW', seriesNumber: 12, title: 'Custom quotes: when 2020 cannot price it', step: 'quote', category: 'software', seconds: 122, status: 'in-review',
      description: 'If it is not a standard modification, get a custom quote before you quote your client. One worksheet and one drawing for each special cabinet.',
      internalNote: 'Says "email it to the quotes desk" without the address.' }),
  p({ id: 'submit-your-order', series: '2020 for WW', seriesNumber: 13, title: 'Submit your order', step: 'send', category: 'software', seconds: 103, status: 'in-review',
      description: 'One order form per catalog, each with its own PO, plus the cutout forms and appliance specifications, all sent together.',
      internalNote: 'CONFLICT with send-one-clean-order (see that entry). Rebuilt 21 Dec 2026: now names the dealer portal and the orders address. Does not mention "Ship together" or cover installing the order form plugin.' }),
  p({ id: 'renderings-what-to-trust', series: '2020 for WW', seriesNumber: 14, title: 'Renderings: what to trust', step: 'sell-and-spec', category: 'software', seconds: 91, status: 'in-review',
      description: 'Sell from the picture, order from the report. What a 2020 rendering may not draw correctly, why textures do not change the order or the price, and two settings worth turning on.',
      internalNote: 'Advice, not a factory rule. The list of items that may draw wrong (corner inserts, lift-up wall doors) is not complete and may be fixed in newer catalogs. Says "newer versions" for Cycles with no version number. To be finished once Gillian sends a screen recording of the parts that could not be built.' }),
  p({ id: 'full-height-doors', series: '2020 for WW', seriesNumber: 15, title: 'Full height doors: a no-charge change', step: 'quote', category: 'software', seconds: 99, status: 'in-review',
      description: 'On Shiloh and Eclipse, making a base cabinet a full height door is a no-charge change. Where it helps, and why to check the spec book for an existing full height door cabinet first.',
      internalNote: 'Says Shiloh and Eclipse and leaves Aspect out; confirm whether Aspect is the same.' }),
  // Video 16 is held for the molding video, which waits on a screen recording.
  p({ id: 'glass-doors-finish-the-interior', series: '2020 for WW', seriesNumber: 17, title: 'Glass doors: finish the interior', step: 'quote', category: 'software', seconds: 130, status: 'in-review',
      description: 'A cabinet with glass doors needs a finished interior, and 2020 does not add it for you. The glass frame door, the finished interior, and the line to use when the size changes too.',
      internalNote: 'Says Eclipse only, because every example is Eclipse; give the Shiloh and Aspect rule to widen it. A catalog warning visible on screen says finished-interior pricing on a modified cabinet "will be slightly lower than the actual price"; confirm that using the FINT line makes the total match the factory. Shows list prices from the training template file.' }),
  p({ id: 'order-of-charges', series: '2020 for WW', seriesNumber: 18, title: 'The order of charges: how the price adds up', step: 'quote', category: 'software', seconds: 111, status: 'in-review',
      description: 'One cabinet can carry several percentage charges. The order to add them in: finished interior, other modifications, species and finish, then your multiplier.',
      internalNote: 'The order is stated outright in one training session and worked through with numbers in three more. "8% + 10% = 18%" is an example, not a price. To confirm: species and finish apply to list including modifications. Eclipse only, for the same reason as video 17.' }),
  p({ id: 'drawer-boxes-and-guides', series: '2020 for WW', seriesNumber: 19, title: 'Drawer boxes and guides: standard and upgrade', step: 'sell-and-spec', category: 'software', seconds: 120, status: 'in-review',
      description: 'Every order carries two drawer choices. What is standard, what is an upgrade, the two extra boxes Eclipse offers, and where to check both on your report.',
      internalNote: 'Says the Eclipse simulated metal box is no upcharge (Ben\u2019s statement); Gillian once called it an upgrade. Confirm. Does not show where to click in 2020, only the report header. Aspect is left out.' }),
  p({ id: 'appliances-in-2020', series: '2020 for WW', seriesNumber: 20, title: 'Appliances: cabinets, panels and paperwork', step: 'prepare', category: 'software', seconds: 122, status: 'in-review',
      description: 'Every appliance item needs three things: the cabinet or panel that fits the install, the model number in its notes, and the spec and cutout form sent with the order.',
      internalNote: 'Mostly text cards: there is no footage yet of an oven cabinet, cutout form or appliance panel being placed in 2020. Overlaps the older appliance-cutouts and appliance-panels videos and notes-that-print. Aspect is left out.' }),
  p({ id: 'prep-for-led-lighting', series: '2020 for WW', seriesNumber: 21, title: 'Prep for LED lighting: what you get, what you add', step: 'prepare', category: 'software', seconds: 116, status: 'in-review',
      description: 'Prep for lighting is the route only. The channel is its own line on the order and the lights come from your installer. How finished ends change the route, and the continuous pull option.',
      internalNote: 'Eclipse only; Shiloh handles lighting differently and the video says "Ask us". Touches the older GOLA channel video, which states cabinets are factory-prepped for the LED strip; the two should agree before both stay up. A spec book diagram is on screen with its price row removed.' }),

  // ------------------------------------------------------------------------
  // Still to make. Numbers are from the December 2026 plan.
  // ------------------------------------------------------------------------
  p({ id: 'appliance-cutout-form', seriesNumber: 9, title: 'The appliance cutout form, start to finish', step: 'prepare', category: 'product', plannedMinutes: 5,
      description: 'Verify the appliance spec sheet, fill in the cutout form and send it with the order.' }),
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
  p({ id: 'portal-setup', seriesNumber: 21, title: 'Portal setup and the acknowledgment inbox', step: 'start', category: 'getting-started', plannedMinutes: 3, audience: 'dealers',
      description: 'Admins, power users, and why a shared orders address should receive your confirmations.' }),
  p({ id: 'orders-or-customer-service', seriesNumber: 24, title: 'Orders or customer service: which address', step: 'send', category: 'ordering', plannedMinutes: 2, audience: 'everyone',
      description: 'What goes to the factory orders address and what goes to customer service.' }),
  p({ id: 'setting-up-2020', seriesNumber: 25, title: 'Setting up 2020 for WW', step: 'prepare', category: 'software', plannedMinutes: 4,
      description: 'Catalogs, the order report, file recovery and placement settings.' }),
  p({ id: 'interactive-spec-book', seriesNumber: 26, title: 'Finding anything in the interactive spec book', step: 'prepare', category: 'software', plannedMinutes: 3,
      description: 'Where modifications live, the change log, and searching with the factory\u2019s own terms.' }),
  p({ id: 'toe-kicks-islands-fillers', seriesNumber: 28, title: 'Toe kicks, islands and fillers', step: 'prepare', category: 'product', plannedMinutes: 4,
      description: 'Flush and removable toes, wrapping corners, and which face of a filler is finished.',
      internalNote: "Toe kicks are covered by 'toe-kick-4-inches' and fillers by 'fillers-and-trimming'. What is left for this one is islands and wrapping corners." }),
  p({ id: 'blind-corners', seriesNumber: 29, title: 'Blind corners', step: 'prepare', category: 'product', plannedMinutes: 3,
      description: 'How far to pull a blind cabinet, filling the blind, and the door options.' }),
  p({ id: 'standard-and-not', seriesNumber: 30, title: 'What is standard and what is not', step: 'sell-and-spec', category: 'product', plannedMinutes: 3,
      description: 'Shelves, rollouts, hardware and other items people assume are included.',
      internalNote: "Half-depth shelves are covered by 'half-depth-shelves-and-rollouts'. LED prep is unresolved with the factory; leave it out until confirmed." }),
  p({ id: 'species-finish-laminate', seriesNumber: 31, title: 'Species, finish and laminate', step: 'sell-and-spec', category: 'product', plannedMinutes: 3,
      description: 'How species, paint, glaze and laminate selections relate, and which combinations are not available.' }),
  p({ id: 'edge-profiles', seriesNumber: 32, title: 'Edge profiles', step: 'sell-and-spec', category: 'product', plannedMinutes: 2,
      description: 'Which edge profile applies to paint, inset and laminate.' }),
  p({ id: 'cheapest-way-to-hit-a-size', seriesNumber: 33, title: 'The cheapest way to hit a size', step: 'quote', category: 'product', plannedMinutes: 3,
      description: 'Standard depths, sizing down, and width allowances that get the cabinet you need without paying more than necessary.',
      internalNote: "'standard-depths-at-no-charge' and 'how-to-change-a-cabinet-size' cover most of this. Decide whether it is still needed." }),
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

// A video in the series is playable once its file is in public/dealer-hub/media/.
// Nothing else has to change: the file's presence at build time is the switch.
const MEDIA_DIR = join(process.cwd(), 'public', 'dealer-hub', 'media');
const MEDIA_URL = '/dealer-hub/media';
const inMedia = (name: string) => existsSync(join(MEDIA_DIR, name));

function resolve(v: Omit<HubVideo, 'lines'>): HubVideo {
  const d = deliveryFor(v.id);
  const out: HubVideo = { ...v, ...d, lines: d.lines ?? allLines };
  if (out.status !== 'live' && inMedia(`${v.id}.mp4`)) {
    out.draft = out.status === 'in-review';
    out.status = 'live';
    out.file = `${MEDIA_URL}/${v.id}.mp4`;
  }
  // A poster and captions can arrive before the video itself; the page shows the script meanwhile.
  if (!out.captions && inMedia(`${v.id}.vtt`)) out.captions = `${MEDIA_URL}/${v.id}.vtt`;
  if (!out.poster && inMedia(`${v.id}.jpg`)) out.poster = `${MEDIA_URL}/${v.id}.jpg`;
  return out;
}

/** Every video we know about, including planned ones and those on hold. For the rep page. */
export const everyVideo: HubVideo[] = [...series, ...existingVideos].map(resolve);
const all = everyVideo;

const ids = new Set<string>();
for (const v of all) {
  if (ids.has(v.id)) throw new Error(`Duplicate dealer hub video id: ${v.id}`);
  ids.add(v.id);
  if (v.status === 'live' && !v.file) throw new Error(`Video "${v.id}" is live but has no file.`);
  if (v.rules && v.rules.length !== 3) throw new Error(`Video "${v.id}" needs exactly three rules, has ${v.rules.length}.`);
}

const isLive = (id: string) => all.some((v) => v.id === id && v.status === 'live');

/** Every video a dealer may see: playable and not on hold or retired, plus those in production when enabled. */
export const videos: HubVideo[] = all.filter((v) => {
  if (v.hold) return false;
  if (v.retireWhenLive && isLive(v.retireWhenLive)) return false;
  if (v.status === 'live') return true;
  return SHOW_IN_PRODUCTION;
});

/** Videos with a page of their own: everything built, whether or not its file is here yet. */
export const pageVideos = videos.filter((v) => v.status !== 'planned');

export const liveVideos = videos.filter((v) => v.status === 'live');
export const upcomingVideos = videos.filter((v) => v.status !== 'live');
export const videoById = (id: string) => all.find((v) => v.id === id);
/** Videos for one cabinet line. */
export const appliesTo = (v: HubVideo, line: Line) => v.lines.includes(line);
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
