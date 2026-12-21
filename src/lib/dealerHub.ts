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
    ? `<track kind="captions" src="${v.captions}" srclang="en" label="${escapeHtml(v.captionsLabel ?? 'English')}">`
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

// Links to pages that were referenced but never published.
const linkFixes: [RegExp, string][] = [
  [/\/dealer-hub\/order-packet\/?(?=["'#?\\])/g, '/dealer-hub/order/prepare/'],
  [/\/dealer-hub\/kitchen-cycles\/?(?=["'#?\\])/g, '/dealer-hub/activation/'],
  [/\/dealer-hub\/current-guidance\/?(?=["'#?\\])/g, '/dealer-hub/downloads/'],
  [/\/playbook\/nevara-cabinetry\/?(?=["'#?\\])/g, '/dealer-hub/product-deep-dives/nevara/'],
];
const fixLinks = (html: string) => linkFixes.reduce((out, [pattern, to]) => out.replace(pattern, to), html);

// Styles and scripts that belonged to the old page shell, now supplied by the layout.
const SHELL_STYLESHEETS = ['activation.VOSMuuuA', 'become-a-shiloh-dealer'];
const SHELL_SCRIPT_MARKERS = ['hub-nav-toggle', 'pinnacle_dealer_auth'];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.html') ? [full] : [];
  });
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
  main = fixLinks(main);
  main = main.replace(/<!--HUB:TEAM-->/g, teamTableHtml());
  main = replacePlayers(main);

  const scripts = [...html.slice(mainEnd).matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)]
    .map((m) => m[0])
    .filter((s) => !SHELL_SCRIPT_MARKERS.some((marker) => s.includes(marker)))
    .join('\n');
  const pageScripts = fixLinks(scripts);

  const title = (head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? slug)
    .replace(/\s*\|\s*Pinnacle Sales.*$/, '')
    .replace(/&amp;/g, '&')
    .trim();
  const description = (head.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '').replace(/&amp;/g, '&');

  return {
    slug,
    title,
    description,
    styles: [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]),
    stylesheets: [...head.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+)"/g)]
      .map((m) => m[1])
      .filter((href) => !SHELL_STYLESHEETS.some((name) => href.includes(name))),
    main,
    scripts: pageScripts,
  };
}

export const legacyPages = (): LegacyPage[] => walk(LEGACY_DIR).map(parse);
