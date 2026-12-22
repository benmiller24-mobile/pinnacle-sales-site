#!/usr/bin/env node
// Make a personal Dealer Hub link from the command line. Reps normally do this
// from the rep page; this is for testing and for bulk jobs.
//
//   export DEALER_HUB_SESSION_SECRET=<the same value set in Netlify>
//   node scripts/dealer-hub-links.mjs <hubspot-contact-id> <path> [STATE] [days]
//   node scripts/dealer-hub-links.mjs 123456 /dealer-hub/videos/acknowledgment-check/ CA 90
//
// The link signs the holder in as that HubSpot contact until it expires.
import { signLink, LINK_PARAM } from '../netlify/lib/dealer-hub-gate-core.mjs';
import { normalizeState } from '../netlify/lib/dealer-hub-auth.mjs';

const [contactId, path, state, days = '90'] = process.argv.slice(2);
const secret = process.env.DEALER_HUB_SESSION_SECRET;
const site = process.env.DEALER_HUB_SITE || 'https://pinnaclesales.biz';

if (!secret || secret.length < 32) {
  console.error('Set DEALER_HUB_SESSION_SECRET first (at least 32 characters, the value used in Netlify).');
  process.exit(1);
}
if (!/^[0-9]{1,20}$/.test(contactId || '') || !/^\/dealer-hub\/[a-z0-9\-/]*$/.test(path || '') || !(Number(days) > 0)) {
  console.error('Usage: node scripts/dealer-hub-links.mjs <hubspot-contact-id> <path under /dealer-hub/> [STATE] [days]');
  process.exit(1);
}

const key = await signLink({ contactId, state: normalizeState(state), ttlSeconds: Math.round(Number(days) * 86400) }, secret);
const url = new URL(path, site);
url.searchParams.set(LINK_PARAM, key);
console.log(url.toString());
