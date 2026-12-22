// Build-time helpers for the dealer hub: caption parsing, the shared video player
// markup, and the loader that wraps older hub pages in the current layout.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { team } from '../data/dealerHub/team';
import { videoByFile, formatDuration, type HubVideo } from '../data/dealerHub/videos';

const ROOT = process.cwd();
const LEGACY_DIR = join(ROOT, 'src', 'legacy-hub');

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------

export interface Cue {
  t: number;
  text: string;
}

const toSeconds = (stamp: string) => {
  const parts = stamp.trim().split(':').map(Number);
  return parts.reduce((total, part) => total * 60 + part, 0);
};

/** Read a WebVTT file from public/ and return its cues. Missing file returns []. */
export function readCues(publicPath?: string): Cue[] {
  if (!publicPath) return [];
  const file = join(ROOT, 'public', publicPath);
  if (!existsSync(file)) return [];
  const cues: Cue[] = [];
  const blocks = readFileSync(file, 'utf8').replace(/\r/g, '').split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.split('\n').filter(Boolean);
    const at = lines.findIndex((l) => l.includes('-->'));
    if (at === -1) continue;
    const text = lines.slice(at + 1).join(' ').replace(/<[^>]+>/g, '').trim();
    if (text) cues.push({ t: toSeconds(lines[at].split('-->')[0]), text });
  }
  return cues;
}

// ---------------------------------------------------------------------------
// Video player markup (one definition, used by components and by older pages)
// ---------------------------------------------------------------------------

export function playerHtml(v: HubVideo, opts: { id?: string; extraAttrs?: string } = {}): string {
  if (!v.file) return '';
  const id = opts.id ? ` id="${opts.id}"` : '';
  const poster = v.poster ? ` poster="${v.poster}"` : '';
  const track = v.captions
    ? `<track kind="captions" src="${v.captions}" srclang="en" label="${escapeHtml(v.captionsLabel ?? 'English')}" default>`
    : '';
  return `<video${id} class="hub-video" controls preload="none" playsinline${poster} aria-label="${escapeHtml(v.title)}" data-video-id="${v.id}"${opts.extraAttrs ?? ''}><source src="${v.file}" type="video/mp4">${track}</video>`;
}

export const durationLabel = (v: HubVideo) =>
  v.seconds ? formatDuration(v.seconds) : v.plannedMinutes ? `about ${v.plannedMinutes} min` : '';

// ---------------------------------------------------------------------------
// Team table
// ---------------------------------------------------------------------------

export function teamTableHtml(): string {
  const rows = team
    .map(
      (m) =>
        `<tr><td>${escapeHtml(m.name)}</td><td>${escapeHtml(m.role)}</td><td><a href="tel:${m.phone}">${m.phoneDisplay}</a></td><td><a href="mailto:${m.email}">${m.email}</a></td></tr>`,
    )
    .join('');
  return `<div class="team-table"><table><thead><tr><th>Name</th><th>Role</th><th>Mobile</th><th>Email</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

// ---------------------------------------------------------------------------
// Older hub pages
//
// The pages in src/legacy-hub/ are the previous hub pages exactly as they were
// published. Only their own content, styles and scripts are used: the header, sidebar,
// sign-in check and footer now come from DealerHubLayout, the team table from
// data/dealerHub/team.ts and every video player from data/dealerHub/videos.ts.
// As a page is rewritten into the step structure, delete its file here.
// ---------------------------------------------------------------------------

export interface LegacyPage {
  slug: string;
  title: string;
  description: string;
  styles: string[];
  stylesheets: string[];
  main: string;
  scripts: string;
}

// Older pages whose content now lives on the step pages. They are no longer published;
// their old addresses redirect (see netlify.toml) and links to them are rewritten here.
export const RETIRED: Record<string, string> = {
  'ordering': '/dealer-hub/order/send/',
  'project-workflows': '/dealer-hub/order/confirmation/',
  'training': '/dealer-hub/start/',
  'training-2020-prokitchen': '/dealer-hub/order/prepare/',
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
const END = `(?=["'#?\\\\])`;
const path = (from: string, to: string): [RegExp, string] => [new RegExp(`${esc(from)}\\/?${END}`, 'g'), to];
const anchor = (from: string, hash: string, to: string): [RegExp, string] => [
  new RegExp(`${esc(from)}\\/?#${hash}(?=["'\\\\])`, 'g'),
  to,
];

const linkFixes: [RegExp, string][] = [
  // Lessons that moved from Project Workflows onto their step.
  anchor('/dealer-hub/downloads', 'photos', '/dealer-hub/marketing/photos/'),
  anchor('/dealer-hub/project-workflows', 'acknowledgment', '/dealer-hub/order/confirmation/#practice'),
  anchor('/dealer-hub/project-workflows', 'delivery', '/dealer-hub/order/delivery/#practice'),
  anchor('/dealer-hub/project-workflows', 'closeout', '/dealer-hub/order/delivery/#practice'),
  anchor('/dealer-hub/project-workflows', 'parts', '/dealer-hub/order/fix-a-problem/#practice'),
  anchor('/dealer-hub/project-workflows', 'wood-variation', '/dealer-hub/order/sell-and-spec/#practice'),
  ...Object.entries(RETIRED).map(([slug, to]) => path(`/dealer-hub/${slug}`, to)),
  // Pages that were linked but never published.
  path('/dealer-hub/order-packet', '/dealer-hub/order/prepare/'),
  path('/dealer-hub/kitchen-cycles', '/dealer-hub/activation/'),
  path('/dealer-hub/current-guidance', '/dealer-hub/downloads/'),
  path('/playbook/nevara-cabinetry', '/dealer-hub/product-deep-dives/nevara/'),
];
const fixLinks = (html: string) =>
  linkFixes
    .reduce((out, [pattern, to]) => out.replace(pattern, to), html)
    .replace(/Use the kitchen-cycle worksheet/g, 'Open your Activation Plan');

// Styles and scripts that belonged to the old page shell, now supplied by the layout.
const SHELL_STYLESHEETS = ['activation.VOSMuuuA', 'become-a-shiloh-dealer'];
const SHELL_SCRIPT_MARKERS = ['hub-nav-toggle', 'pinnacle_dealer_auth'];

// The older pages set many labels at 10-12px. Lift anything under .8rem / 13px.
const liftSmallText = (css: string) =>
  css
    .replace(/font-size:\s*(0?\.\d+)rem/g, (whole, n) => (Number(n) < 0.8 ? 'font-size:.82rem' : whole))
    .replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, (whole, n) => (Number(n) < 13 ? 'font-size:13px' : whole));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.html') ? [full] : [];
  });
}

// Emoji were used as icons on the older pages. They are removed; layout no longer relies on them.
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu;
const EMOJI_ENTITY = /&#(?:x1F[0-9A-Fa-f]{3}|1[23]\d{4}|x2[67][0-9A-Fa-f]{2});/g;
const stripEmoji = (html: string) => html.replace(EMOJI, '').replace(EMOJI_ENTITY, '');

// ---------------------------------------------------------------------------
// Forms (read once from the older Forms & Downloads page)
// ---------------------------------------------------------------------------

export interface HubForm {
  name: string;
  brand: string;
  href: string;
  category: string;
}

const FORM_CATEGORIES: Record<string, string> = {
  'order-forms': 'Order forms',
  'sample-forms': 'Sample forms',
  'cutout-sheets': 'Appliance cutout sheets',
  'warranty': 'Warranty',
  'logos': 'Logos',
  'other': 'Other',
};
const FORM_BRANDS = ['Shiloh', 'Eclipse', 'Aspect'];

let formsCache: HubForm[] | undefined;
export function hubForms(): HubForm[] {
  if (formsCache) return formsCache;
  const html = readFileSync(join(LEGACY_DIR, 'downloads.html'), 'utf8');
  formsCache = [...html.matchAll(/<a href="([^"]+)"[^>]*class="dl-card"[^>]*data-cat="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    category: m[2],
    name: decode(m[3].match(/class="dl-name"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ''),
    brand: decode(m[3].match(/class="dl-meta"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ''),
  }));
  return formsCache;
}
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** Forms as one table: a row per form, a column per line. */
export function formsTableHtml(): string {
  const forms = hubForms();
  const sections = Object.entries(FORM_CATEGORIES)
    .map(([category, label]) => {
      const inCategory = forms.filter((f) => f.category === category);
      if (inCategory.length === 0) return '';
      const names = [...new Set(inCategory.map((f) => f.name))];
      const rows = names
        .map((name) => {
          const same = inCategory.filter((f) => f.name === name);
          const cells = FORM_BRANDS.map((brand) => {
            const form = same.find((f) => f.brand.toLowerCase() === brand.toLowerCase());
            return `<td${form ? '' : ' class="forms-empty-cell"'}>${form ? `<a href="${escapeHtml(form.href)}" target="_blank" rel="noopener" aria-label="${escapeHtml(`${name}, ${brand}`)}"><span class="forms-line">${brand}</span><span class="forms-verb">Download</span></a>` : '<span class="forms-none" aria-label="Not available">–</span>'}</td>`;
          }).join('');
          const general = same.filter((f) => !FORM_BRANDS.some((b) => b.toLowerCase() === f.brand.toLowerCase()));
          const generalCell = general.length
            ? general.map((f) => `<a href="${escapeHtml(f.href)}" target="_blank" rel="noopener" aria-label="${escapeHtml(`${name}, ${f.brand}`)}"><span class="forms-line">${escapeHtml(f.brand)}</span><span class="forms-verb">Download</span></a>`).join(' ')
            : '<span class="forms-none" aria-label="Not available">–</span>';
          return `<tr data-search="${escapeHtml(`${name} ${label} ${same.map((f) => f.brand).join(' ')}`.toLowerCase())}"><th scope="row">${escapeHtml(name)}</th>${cells}<td${general.length ? '' : ' class="forms-empty-cell"'}>${generalCell}</td></tr>`;
        })
        .join('');
      return `<tbody data-category="${category}"><tr class="forms-group"><th colspan="5" scope="colgroup">${label}</th></tr>${rows}</tbody>`;
    })
    .join('');
  return `<div class="forms-tools"><label for="forms-search">Find a form</label><input id="forms-search" type="search" placeholder="Try order form, cutout, warranty…"><p id="forms-count" aria-live="polite"></p></div>
<div class="forms-table-wrap"><table class="forms-table"><thead><tr><th scope="col">Form</th>${FORM_BRANDS.map((b) => `<th scope="col">${b}</th>`).join('')}<th scope="col">All lines</th></tr></thead>${sections}</table></div>
<p id="forms-empty" hidden>No forms match. Clear the search to see them all.</p>`;
}

const FORMS_SCRIPT = `<script>
(function () {
  var input = document.getElementById('forms-search');
  if (!input) return;
  var rows = Array.prototype.slice.call(document.querySelectorAll('.forms-table tbody tr[data-search]'));
  function update() {
    var q = input.value.trim().toLowerCase(), shown = 0;
    rows.forEach(function (row) { var hit = !q || row.getAttribute('data-search').indexOf(q) !== -1; row.hidden = !hit; if (hit) shown++; });
    document.querySelectorAll('.forms-table tbody').forEach(function (body) {
      body.querySelector('.forms-group').hidden = !body.querySelector('tr[data-search]:not([hidden])');
    });
    document.getElementById('forms-count').textContent = shown + (shown === 1 ? ' form' : ' forms');
    document.getElementById('forms-empty').hidden = shown > 0;
  }
  input.addEventListener('input', update);
  update();
})();
</script>`;

// ---------------------------------------------------------------------------
// FAQs (read from the data inside the older FAQ page)
// ---------------------------------------------------------------------------

export interface HubFaq {
  cat: string;
  q: string;
  a: string;
}
export function hubFaqs(): HubFaq[] {
  const html = readFileSync(join(LEGACY_DIR, 'faq.html'), 'utf8');
  const source = html.match(/var FAQS = (\[[\s\S]*?\n\s*\]);/)?.[1];
  if (!source) return [];
  // The page's own data literal, evaluated at build time only.
  const faqs = new Function(`return ${source};`)() as HubFaq[];
  return faqs.map((f) => ({ cat: f.cat, q: f.q, a: f.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }));
}

function replacePlayers(main: string): string {
  return main.replace(/<video\b([^>]*)>[\s\S]*?<\/video>/g, (whole, attrs: string) => {
    const src = whole.match(/<source[^>]*src="([^"#]+)/)?.[1];
    const video = src ? videoByFile(src) : undefined;
    if (!video) return whole;
    // Keep the page's own scoped-style attribute so its video styling still applies.
    const scope = attrs.match(/\sdata-astro-cid-[a-z0-9]+/)?.[0] ?? '';
    return playerHtml(video, { extraAttrs: scope });
  });
}

function parse(file: string): LegacyPage {
  const html = readFileSync(file, 'utf8');
  const slug = relative(LEGACY_DIR, file).replace(/\\/g, '/').replace(/\.html$/, '');
  const bodyAt = html.indexOf('<body');
  const head = html.slice(0, bodyAt);
  const mainOpen = html.indexOf('<main');
  const mainStart = html.indexOf('>', mainOpen) + 1;
  const mainEnd = html.lastIndexOf('</main>');
  if (mainOpen === -1 || mainEnd === -1) throw new Error(`No <main> in ${file}`);

  let main = html.slice(mainStart, mainEnd);
  main = stripEmoji(fixLinks(main));
  if (slug === 'downloads') {
    // The grid of 48 tiles becomes one table: a row per form, a column per line.
    const from = main.indexOf('<div class="dl-controls"');
    const to = main.indexOf('<h2 class="photos-heading"');
    if (from === -1 || to === -1) throw new Error('Forms & Downloads page layout changed; update dealerHub.ts');
    // The photo archive now has its own page under Marketing Kit (see photosPage()).
    main =
      main.slice(0, from) +
      formsTableHtml() +
      '<p class="forms-photos-link">Looking for project and showroom photos? They are in the <a href="/dealer-hub/marketing/photos/">dealer photo archive</a> in the Marketing Kit.</p>';
    main = main.replace('Use the category tabs or search to find what you need.', 'Each form is listed once, with a download for every line that has it.');
  }
  main = main.replace(/<!--HUB:TEAM-->/g, teamTableHtml());
  main = replacePlayers(main);

  const scripts = [...html.slice(mainEnd).matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)]
    .map((m) => m[0])
    .filter((s) => !SHELL_SCRIPT_MARKERS.some((marker) => s.includes(marker)))
    .join('\n');
  let pageScripts = stripEmoji(fixLinks(scripts));
  if (slug === 'downloads') {
    pageScripts = FORMS_SCRIPT;
  }

  const title = (head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? slug)
    .replace(/\s*\|\s*Pinnacle Sales.*$/, '')
    .replace(/&amp;/g, '&')
    .trim();
  const description = (head.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '').replace(/&amp;/g, '&');

  return {
    slug,
    title,
    description,
    styles: [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => liftSmallText(m[1])),
    stylesheets: [...head.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+)"/g)]
      .map((m) => m[1])
      .filter((href) => !SHELL_STYLESHEETS.some((name) => href.includes(name))),
    main,
    scripts: pageScripts,
  };
}

let cache: LegacyPage[] | undefined;
const allLegacy = () => (cache ??= walk(LEGACY_DIR).map(parse));

/** The dealer photo archive, lifted off Forms & Downloads onto its own page. */
function photosPage(): LegacyPage {
  const file = join(LEGACY_DIR, 'downloads.html');
  const html = readFileSync(file, 'utf8');
  const downloads = parse(file);
  const mainEnd = html.lastIndexOf('</main>');
  const from = html.indexOf('<h2 class="photos-heading"');
  if (from === -1) throw new Error('Dealer photo section not found in downloads.html');
  const section = stripEmoji(fixLinks(html.slice(from, mainEnd)))
    .replace(/<h2 class="photos-heading"[^>]*>[\s\S]*?<\/h2>/, '')
    .replace(/see the <a href="[^"]*">Marketing Kit photo library<\/a>/, 'see the <a href="/dealer-hub/marketing/#photos">Marketing Kit photo library</a>')
    // 124 photos: load each one only as it scrolls into view.
    .replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async" ');
  const script = html.slice(mainEnd).match(/\/\/ Dealer Photos filter[\s\S]*?(?=<\/script>)/)?.[0] ?? '';
  return {
    slug: 'marketing/photos',
    title: 'Dealer Photo Archive',
    description: 'Project and showroom photos for your marketing. Click any photo to download.',
    styles: downloads.styles,
    stylesheets: downloads.stylesheets,
    main: `<p class="hub-crumbs"><a href="/dealer-hub/dashboard/">Dealer Hub</a> › <a href="/dealer-hub/marketing/">Marketing Kit</a></p><h1>Dealer Photo Archive</h1>${section}`,
    scripts: script ? `<script>\n${script}\n</script>` : '',
  };
}

/** Older pages that are still published as pages of their own. */
export const legacyPages = (): LegacyPage[] => [...allLegacy().filter((p) => !(p.slug in RETIRED)), photosPage()];

// ---------------------------------------------------------------------------
// Pieces of older pages, shown on the step they belong to
// ---------------------------------------------------------------------------

export interface FragmentSpec {
  /** Page in src/legacy-hub/ the piece comes from. */
  from: string;
  /** 'section' = an <h2> section, 'item' = one numbered item of a procedure list,
   *  'lesson' = a practice lesson (<section id="...">). */
  kind: 'section' | 'item' | 'lesson' | 'tool';
  /** Heading text, the item's bold lead-in, the lesson id, or the tool's element id. */
  match: string;
  /** For a tool: its heading and one-line introduction. */
  title?: string;
  intro?: string;
}

export interface Fragment {
  title: string;
  html: string;
  source: LegacyPage;
}

const stripTags = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// Players are removed from moved pieces: the step page already shows each video once.
const dropPlayers = (html: string) =>
  html
    .replace(/<div class="video-embed"[^>]*>[\s\S]*?<\/video>[\s\S]*?<\/div>/g, '')
    .replace(/<video\b[\s\S]*?<\/video>/g, '')
    .replace(/<p class="narration-note"[^>]*>[\s\S]*?<\/p>/g, '');
const demote = (html: string) => html.replace(/<(\/?)h3\b/g, '<$1h4').replace(/<(\/?)h2\b/g, '<$1h3');

export function fragment(spec: FragmentSpec): Fragment {
  const source = allLegacy().find((p) => p.slug === spec.from);
  if (!source) throw new Error(`Dealer hub: no older page "${spec.from}"`);
  const fail = () => new Error(`Dealer hub: "${spec.match}" not found in ${spec.from}`);
  let title = spec.match;
  let html = '';

  if (spec.kind === 'section') {
    const parts = source.main.split(/(?=<h2\b)/);
    const hit = parts.find((part) => stripTags(part.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? '') === spec.match);
    if (!hit) throw fail();
    html = hit.replace(/<h2\b[^>]*>[\s\S]*?<\/h2>/, '');
  } else if (spec.kind === 'item') {
    const list = source.main.match(/<ol class="step-list"[^>]*>([\s\S]*?)<\/ol>\s*(?=<)/)?.[1] ?? '';
    const hit = list.split(/(?=<li>\s*<strong>)/).find((li) => stripTags(li.match(/<strong>([\s\S]*?)<\/strong>/)?.[1] ?? '') === spec.match);
    if (!hit) throw fail();
    html = hit
      .replace(/^\s*<li>\s*<strong>[\s\S]*?<\/strong>\s*(?:—|&mdash;|-)?\s*/, '<p>')
      .replace(/<\/li>\s*$/, '');
    // The lead paragraph is bare text inside the <li>; close it before the first block.
    html = html.replace(/^<p>([\s\S]*?)(?=<(?:div|ul|ol|p|table)\b|$)/, '<p>$1</p>');
  } else if (spec.kind === 'tool') {
    // An interactive tool is an empty element that the older page's script fills in.
    if (!source.main.includes(`id="${spec.match}"`)) throw fail();
    title = spec.title ?? spec.match;
    html = `${spec.intro ? `<p>${escapeHtml(spec.intro)}</p>` : ''}<div id="${spec.match}"></div>`;
  } else {
    const hit = source.main.match(new RegExp(`<section id="${spec.match}"[^>]*>([\\s\\S]*?)<\\/section>`))?.[1];
    if (!hit) throw fail();
    title = stripTags(hit.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? spec.match);
    html = hit.replace(/<h2\b[^>]*>[\s\S]*?<\/h2>/, '');
  }
  html = demote(dropPlayers(html));
  // A piece cut from the middle of nested markup would break the page around it.
  for (const tag of ['div', 'section', 'ul', 'ol', 'table', 'details']) {
    const opened = (html.match(new RegExp(`<${tag}\\b`, 'g')) ?? []).length;
    const closed = (html.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
    if (opened !== closed) throw new Error(`Dealer hub: "${spec.match}" from ${spec.from} has unbalanced <${tag}> (${opened} opened, ${closed} closed)`);
  }
  return { title, html, source };
}

/** Styles, stylesheets and scripts the given older pages need, without repeats. */
export function assetsFor(slugs: string[], withScripts: string[] = []) {
  const pages = allLegacy().filter((p) => slugs.includes(p.slug));
  return {
    stylesheets: [...new Set(pages.flatMap((p) => p.stylesheets))],
    styles: [...new Set(pages.flatMap((p) => p.styles))],
    scripts: allLegacy().filter((p) => withScripts.includes(p.slug)).map((p) => p.scripts).join('\n'),
  };
}
