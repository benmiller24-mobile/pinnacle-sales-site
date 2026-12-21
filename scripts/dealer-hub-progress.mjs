#!/usr/bin/env node
// Who has watched what in the Dealer Hub.
//
// Setup is the same as scripts/dealer-hub-users.mjs:
//   export NETLIFY_SITE_ID=...    export NETLIFY_AUTH_TOKEN=...
//
// Usage:
//   node scripts/dealer-hub-progress.mjs            # one line per account
//   node scripts/dealer-hub-progress.mjs --csv      # username,displayName,first-order watched,completed,total watched
import { readFileSync } from 'node:fs';
import { getStore } from '@netlify/blobs';
import { PROGRESS_STORE } from '../netlify/lib/dealer-hub-progress.mjs';

const siteID = process.env.NETLIFY_SITE_ID;
const token = process.env.NETLIFY_AUTH_TOKEN;
if (!siteID || !token) {
  console.error('Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN first (see scripts/dealer-hub-users.mjs).');
  process.exit(1);
}
const required = JSON.parse(readFileSync(new URL('../src/data/dealerHub/firstOrder.json', import.meta.url), 'utf8'));
const store = getStore({ name: PROGRESS_STORE, siteID, token });
const csv = process.argv.includes('--csv');
const cell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

if (csv) console.log('username,displayName,firstOrderWatched,firstOrderCompleted,totalWatched');
const { blobs } = await store.list();
for (const blob of blobs) {
  const record = (await store.get(blob.key, { type: 'json' })) || {};
  const watched = record.watched || {};
  const first = required.filter((id) => watched[id]).length;
  const done = record.firstOrderCompletedAt ? String(record.firstOrderCompletedAt).slice(0, 10) : '';
  const total = Object.keys(watched).length;
  if (csv) console.log([blob.key, record.displayName || '', `${first}/${required.length}`, done, String(total)].map(cell).join(','));
  else console.log(`${blob.key}\t${record.displayName || ''}\tfirst order ${first}/${required.length}${done ? ` (done ${done})` : ''}\t${total} watched`);
}
