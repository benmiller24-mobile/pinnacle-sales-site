import type { Config } from '@netlify/functions';
import { sessionFromRequest, normalizeState, safeHubPath } from '../lib/dealer-hub-auth.mjs';
import { signLink, LINK_PARAM } from '../lib/dealer-hub-gate-core.mjs';
import { HubSpotClient } from './submission-created/hubspot.mjs';

// POST /api/dealer-hub/link  { email, path }   (Pinnacle reps only)
// → 200 { url, expires }   a personal link that opens `path` already signed in.
//
// The rep page calls this so that the message a rep pastes into an email holds a
// link the designer can open with no password. The designer is looked up in
// HubSpot by email; the link carries only their HubSpot contact id, so a video
// they finish is recorded against that contact.
//
// A link works for whoever holds it until it expires, like a password-reset
// link. Set DEALER_HUB_LINK_EPOCH (Unix seconds) to cancel all earlier links.

const LINK_TTL_DAYS = 90;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export default async (req: Request) => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });

  const secret = process.env.DEALER_HUB_SESSION_SECRET;
  const session = secret && secret.length >= 32 ? sessionFromRequest(req, secret) : null;
  if (!session) return json(401, { error: 'Not signed in.' });
  if (session.role !== 'rep') return json(403, { error: 'Only Pinnacle reps can make personal links.' });

  let body: { email?: unknown; path?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Invalid request' });
  }
  const path = safeHubPath(body.path);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!path) return json(400, { error: 'That is not a hub page.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return json(400, { error: 'Enter the designer\u2019s email address.' });

  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) return json(503, { error: 'HubSpot is not connected, so personal links cannot be made yet.' });

  let contact: any;
  try {
    const client = new HubSpotClient({ token, log: console.log });
    contact = await client.request(
      'GET',
      `/crm/v3/objects/contacts/${encodeURIComponent(email)}?idProperty=email&properties=state`,
      undefined,
      { allow404: true },
    );
  } catch (error) {
    console.error('dealer-hub-link: HubSpot lookup failed', error);
    return json(502, { error: 'HubSpot could not be reached. Try again, or send the plain link.' });
  }
  if (!contact?.id) return json(404, { error: 'No HubSpot contact has that email. Add them in HubSpot first, or send the plain link.' });

  const ttlSeconds = LINK_TTL_DAYS * 24 * 60 * 60;
  const key = await signLink({ contactId: contact.id, state: normalizeState(contact.properties?.state), ttlSeconds }, secret!);
  const url = new URL(path, req.url);
  url.searchParams.set(LINK_PARAM, key);
  console.log(`dealer-hub-link: ${session.username} made a link to ${path} for contact ${contact.id}`);
  return json(200, { url: url.toString(), expires: new Date(Date.now() + ttlSeconds * 1000).toISOString().slice(0, 10) });
};

export const config: Config = { path: '/api/dealer-hub/link' };
