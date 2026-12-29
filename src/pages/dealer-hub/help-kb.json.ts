// The reading list for the hub help desk (netlify/functions/dealer-hub-help.mts).
//
// One entry per thing a designer can already read or watch in the hub: order steps,
// videos (rules, chapters and transcript), the two checklists, FAQs, forms and the
// older reference pages. The help desk answers from these entries and nothing else,
// so what it can say is exactly what a signed-in dealer can already see.
//
// Served under /dealer-hub/, so only signed-in dealers (and the help function, which
// forwards the dealer's own session cookie) can fetch it.
//
// NEVER add rep-only fields here: internalNote, sendWhen, message and anything from the
// rep page stay out. Dealer multipliers, pricing and lead times are not in the hub and
// must not be added to make the help desk "smarter"; it hands those to a person.
import type { APIRoute } from 'astro';
import { steps, stepHref } from '../../data/dealerHub/steps';
import { videos, videoHref, categoryLabels } from '../../data/dealerHub/videos';
import { preSend, confirmation, type CheckGroup } from '../../data/dealerHub/checks';
import { lineLabels, type Line } from '../../data/dealerHub/delivery';
import { hubForms, hubFaqs, legacyPages, readCues } from '../../lib/dealerHub';

export interface HelpEntry {
  /** Stable id the model cites. */
  id: string;
  /** Kind, shown beside a cited source. */
  k: 'Step' | 'Video' | 'Checklist' | 'FAQ' | 'Forms' | 'Page';
  /** Title. */
  t: string;
  /** Address a designer can open. */
  u: string;
  /** Cabinet lines it applies to. Left out when it applies to all. */
  l?: Line[];
  /** The text to answer from. */
  x: string;
}

/**
 * Older pages left out of the reading list. The FAQ and the forms list are added entry by
 * entry instead. The rest are outside the four subjects the help desk covers (ordering and
 * confirmations, custom quotes and charges, 2020, product and specs): add a page here
 * rather than widening what the help desk answers.
 */
const SKIPPED_PAGES = new Set(['faq', 'downloads', 'submit', 'marketing', 'marketing/photos', 'showroom', 'pronorm', 'us-stone-group']);

/** Longest text kept from one older page. They are long, and most of each is navigation. */
const PAGE_LIMIT = 7000;

const DECODE: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', times: '×', deg: '°', frac12: '1/2', frac14: '1/4', frac34: '3/4', hellip: '…', rarr: '→', larr: '←', middot: '·', bull: '•', trade: '™', reg: '®', copy: '©' };

/** Page markup to plain text: scripts, styles and tags dropped, block ends kept as line breaks. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|svg|video|form|nav)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr|section|summary|details|dt|dd|th|td)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z0-9]+);/gi, (whole, name) => DECODE[name.toLowerCase()] ?? whole)
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

const linesOf = (lines?: Line[]) => (lines && lines.length && lines.length < Object.keys(lineLabels).length ? lines : undefined);
const bullets = (items?: string[]) => (items?.length ? items.map((r) => `- ${r}`).join('\n') : '');
const join = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join('\n');

function checklist(id: string, title: string, groups: CheckGroup[]): HelpEntry {
  const body = groups
    .map((g) =>
      join(
        `${g.title}:`,
        ...g.items.map((i) => {
          const scope = [i.how === '2020' ? '2020 orders' : i.how === 'pdf' ? 'PDF order form' : '', i.lines?.map((l) => lineLabels[l]).join(' and ')].filter(Boolean).join(', ');
          return `- ${i.text}${i.detail ? ` ${i.detail}` : ''}${scope ? ` (${scope} only)` : ''}`;
        })
      )
    )
    .join('\n');
  return { id, k: 'Checklist', t: title, u: `/dealer-hub/check/#${id === 'check-confirmation' ? 'confirmation' : 'send'}`, x: body };
}

export function helpEntries(): HelpEntry[] {
  const entries: HelpEntry[] = [];

  for (const s of steps) {
    entries.push({
      id: `step-${s.id}`,
      k: 'Step',
      t: s.number > 0 ? `Step ${s.number}: ${s.title}` : s.title,
      u: stepHref(s.id),
      x: join(s.summary, s.intro, s.rules?.length ? 'What to get right at this step:' : '', bullets(s.rules), s.forms.length ? `Forms used here: ${s.forms.map((f) => f.label).join('; ')}.` : ''),
    });
  }

  for (const v of videos) {
    const planned = v.status === 'planned';
    const transcript = planned ? '' : readCues(v.captions).map((c) => c.text).join(' ');
    entries.push({
      id: `video-${v.id}`,
      k: 'Video',
      t: v.title,
      // A video still in production has no page of its own; its rules are shown on its step.
      u: planned ? `${stepHref(v.step)}#coming` : videoHref(v),
      l: linesOf(v.lines),
      x: join(
        `${categoryLabels[v.category]} video${planned ? ' (in production, not yet watchable; the rules below are final)' : ''}.`,
        v.problem ? `The mistake it prevents: ${v.problem}.` : '',
        v.description,
        v.rules?.length ? 'The three things to remember:' : '',
        bullets(v.rules),
        v.chapters?.length ? `Chapters: ${v.chapters.map((c) => c.label).join('; ')}.` : '',
        transcript ? `Transcript: ${transcript}` : ''
      ),
    });
  }

  entries.push(checklist('check-send', 'Pre-send check: before an order goes to the factory', preSend));
  entries.push(checklist('check-confirmation', 'Confirmation check: the day your confirmation arrives', confirmation));

  hubFaqs().forEach((f, i) => {
    entries.push({ id: `faq-${i + 1}`, k: 'FAQ', t: f.q, u: '/dealer-hub/faq/', x: f.a });
  });

  const forms = hubForms();
  if (forms.length) {
    entries.push({
      id: 'forms',
      k: 'Forms',
      t: 'Forms & Downloads',
      u: '/dealer-hub/downloads/',
      x: join('Every form and download in the hub, by brand:', ...forms.map((f) => `- ${f.name} (${f.brand}, ${f.category.replace(/-/g, ' ')})`)),
    });
  }

  for (const p of legacyPages()) {
    if (SKIPPED_PAGES.has(p.slug)) continue;
    const text = htmlToText(p.main);
    if (text.length < 200) continue;
    entries.push({
      id: `page-${p.slug.replace(/[^a-z0-9]+/g, '-')}`,
      k: 'Page',
      t: p.title,
      u: `/dealer-hub/${p.slug}/`,
      x: join(p.description, text.length > PAGE_LIMIT ? `${text.slice(0, PAGE_LIMIT)} …` : text),
    });
  }

  return entries;
}

export const GET: APIRoute = () =>
  new Response(JSON.stringify(helpEntries()), { headers: { 'Content-Type': 'application/json' } });
