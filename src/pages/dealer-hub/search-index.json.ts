// One index for the hub-wide search box: steps, videos, forms, FAQs and pages.
// Served under /dealer-hub/, so only signed-in dealers can fetch it.
import type { APIRoute } from 'astro';
import { steps, stepHref, momentFor } from '../../data/dealerHub/steps';
import { videos, videoHref, categoryLabels } from '../../data/dealerHub/videos';
import { hubForms, hubFaqs, legacyPages } from '../../lib/dealerHub';

interface Entry {
  /** Type shown beside the result. */
  k: 'Step' | 'Video' | 'Form' | 'FAQ' | 'Page';
  /** Title. */
  t: string;
  /** Address. */
  u: string;
  /** One line shown under the title. */
  d?: string;
  /** Extra words to match on, never shown. */
  x?: string;
}

export const GET: APIRoute = () => {
  const entries: Entry[] = [
    { k: 'Page', t: 'Pre-send check', u: '/dealer-hub/check/', d: 'The short list to run before an order goes to the factory, and the one for the day your confirmation arrives.', x: 'checklist before you send confirmation acknowledgment one business day' },
    ...steps.map((s): Entry => ({ k: 'Step', t: s.number > 0 ? `${s.number}. ${s.title}` : s.title, u: stepHref(s.id), d: s.summary, x: [momentFor(s.id)?.label ?? '', ...(s.rules ?? [])].join(' ') })),
    ...videos.map((v): Entry => ({
      k: 'Video',
      t: v.title,
      u: v.status === 'planned' ? `${stepHref(v.step)}#coming` : videoHref(v),
      d: v.status === 'planned' ? `In production. ${v.description}` : v.description,
      x: [categoryLabels[v.category], v.problem ?? '', ...(v.rules ?? []), ...(v.chapters ?? []).map((c) => c.label)].join(' '),
    })),
    ...hubForms().map((f): Entry => ({ k: 'Form', t: `${f.name} (${f.brand})`, u: f.href, x: f.category.replace(/-/g, ' ') })),
    ...hubFaqs().map((f): Entry => ({ k: 'FAQ', t: f.q, u: '/dealer-hub/faq/', d: f.a.slice(0, 140) + (f.a.length > 140 ? '…' : '') })),
    ...legacyPages().map((p): Entry => ({ k: 'Page', t: p.title, u: `/dealer-hub/${p.slug}/`, d: p.description })),
  ];
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json' } });
};
