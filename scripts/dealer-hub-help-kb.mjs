#!/usr/bin/env node
// Load the help desk's private packs (factory spec books, confirmed team answers) into
// the `dealer-hub-help` Netlify Blobs store on the pinnaclewebsiterep site.
//
// Packs are dealer-only material and this repository is public, so they are built into
// help-kb-private/ (ignored by git) and uploaded from your machine. Nothing here is
// written to the repo.
//
// Setup (once, on your machine):
//   export NETLIFY_SITE_ID=21274407-dd99-4e6f-a024-a9445bacf3f5
//   export NETLIFY_AUTH_TOKEN=<personal access token: app.netlify.com/user/applications>
//
// Usage:
//   node scripts/dealer-hub-help-kb.mjs check help-kb-private/*.json   # validate only; no Netlify needed
//   node scripts/dealer-hub-help-kb.mjs put   help-kb-private/*.json   # validate, then upload (replaces a pack of the same name)
//   node scripts/dealer-hub-help-kb.mjs list                           # what is loaded now
//   node scripts/dealer-hub-help-kb.mjs remove spec-aspect             # take one pack out
//
// The help desk picks up a change within ten minutes. Build a spec book pack with
// scripts/help-kb/build_spec_pack.py.
import { readFileSync } from 'node:fs';
import { HELP_STORE, PACK_PREFIX, cleanEntries } from '../netlify/lib/dealer-hub-help.mjs';

const [command, ...args] = process.argv.slice(2);
const PACK_NAME = /^[a-z0-9][a-z0-9-]{1,60}$/;

function readPack(file) {
  const pack = JSON.parse(readFileSync(file, 'utf8'));
  if (!pack || !PACK_NAME.test(pack.pack ?? '')) throw new Error(`${file}: "pack" must be a short lower-case name`);
  if (!Array.isArray(pack.entries) || !pack.entries.length) throw new Error(`${file}: no entries`);
  const held = pack.entries.filter((e) => e?.hold).length;
  const usable = cleanEntries(pack.entries);
  const broken = pack.entries.length - held - usable.length;
  // A pack with malformed entries is refused whole: a half-loaded spec book answers wrongly.
  if (broken) throw new Error(`${file}: ${broken} of ${pack.entries.length} entries are malformed (bad id, missing text, or a link outside the hub)`);
  const chars = usable.reduce((n, e) => n + e.x.length, 0);
  return { pack, summary: { pack: pack.pack, title: pack.title ?? '', entries: usable.length, held, characters: chars, complete: pack.complete !== false, pages: pack.pagesRead ? `${pack.pagesRead} of ${pack.pagesInBook ?? pack.pagesRead}` : '' } };
}

async function store() {
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_AUTH_TOKEN;
  if (!siteID || !token) {
    console.error('Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN first (see the header of this file).');
    process.exit(1);
  }
  const { getStore } = await import('@netlify/blobs');
  return getStore({ name: HELP_STORE, siteID, token });
}

const show = (rows) => console.table(rows);

try {
  if (command === 'check' || command === 'put') {
    if (!args.length) throw new Error('Name at least one pack file.');
    const packs = args.map(readPack);
    show(packs.map((p) => p.summary));
    for (const p of packs) if (!p.summary.complete) console.warn(`NOTE: ${p.summary.pack} is incomplete (${p.summary.pages} pages). The help desk will hand off questions about the missing pages.`);
    if (command === 'put') {
      const s = await store();
      for (const { pack } of packs) {
        await s.setJSON(`${PACK_PREFIX}${pack.pack}.json`, { ...pack, uploadedAt: new Date().toISOString() });
        console.log(`uploaded ${pack.pack}`);
      }
    }
  } else if (command === 'list') {
    const s = await store();
    const { blobs } = await s.list({ prefix: PACK_PREFIX });
    const rows = [];
    for (const b of blobs) {
      const pack = await s.get(b.key, { type: 'json' });
      rows.push({ pack: pack?.pack, title: pack?.title, entries: pack?.entries?.length ?? 0, complete: pack?.complete !== false, uploadedAt: pack?.uploadedAt });
    }
    rows.length ? show(rows) : console.log('No packs loaded. The help desk is answering from the hub pages only.');
  } else if (command === 'remove') {
    if (!PACK_NAME.test(args[0] ?? '')) throw new Error('Name the pack to remove, e.g. spec-aspect');
    const s = await store();
    await s.delete(`${PACK_PREFIX}${args[0]}.json`);
    console.log(`removed ${args[0]}`);
  } else {
    console.error('Usage: node scripts/dealer-hub-help-kb.mjs check|put <pack.json…> | list | remove <pack>');
    process.exit(1);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
