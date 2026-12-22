import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { sessionFromRequest } from '../lib/dealer-hub-auth.mjs';
import { PROGRESS_STORE, recordWatch, publicView, completionMessage, isVideoId } from '../lib/dealer-hub-progress.mjs';
import { HubSpotClient } from './submission-created/hubspot.mjs';
import { createMailer, sendMail } from './submission-created/mail.mjs';
import firstOrderIds from '../../src/data/dealerHub/firstOrder.json';

// GET  /api/dealer-hub/progress              → who is signed in and what they have watched
// POST /api/dealer-hub/progress { videoId }  → record a finished video
//
// Progress is stored per account in the `dealer-hub-progress` blob store. When an
// account finishes all six first-order videos for the first time, a note is added to
// the matching HubSpot contact and an email goes to LEAD_ALERT_TO. Both are best
// effort: a failure there never loses the dealer's progress.

const required = firstOrderIds as string[];

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function announce(username: string, displayName: string, completedAt: string) {
  const message = completionMessage({ username, displayName, completedAt });
  const env = process.env;

  // Password accounts are email addresses. Accounts that arrived on a personal link
  // are "hs:<contact id>", so the contact is already known.
  const linked = /^hs:([0-9]{1,20})$/.exec(username);
  if (env.HUBSPOT_PRIVATE_APP_TOKEN && (linked || username.includes('@'))) {
    try {
      const client = new HubSpotClient({ token: env.HUBSPOT_PRIVATE_APP_TOKEN, log: console.log });
      const contact = linked ? { id: linked[1] } : await client.getContactByEmail(username);
      if (contact?.id) {
        await client.request('POST', '/crm/v3/objects/notes', {
          properties: { hs_timestamp: completedAt, hs_note_body: message.note },
          // 202 = HubSpot's built-in note-to-contact association.
          associations: [{ to: { id: contact.id }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }] }],
        });
      } else {
        console.log(`dealer-hub-progress: no HubSpot contact for ${username}`);
      }
    } catch (error) {
      console.error('dealer-hub-progress: HubSpot note failed', error);
    }
  }

  const to = env.DEALER_HUB_ALERT_TO || env.LEAD_ALERT_TO;
  if (to) {
    try {
      const mailer = createMailer(env);
      if (mailer) await sendMail(mailer, { to, subject: message.subject, text: message.text, tag: 'dealer-hub-progress' });
    } catch (error) {
      console.error('dealer-hub-progress: alert email failed', error);
    }
  }
}

export default async (req: Request) => {
  const secret = process.env.DEALER_HUB_SESSION_SECRET;
  const session = secret && secret.length >= 32 ? sessionFromRequest(req, secret) : null;
  if (!session) return json(401, { error: 'Not signed in.' });

  const store = getStore(PROGRESS_STORE);
  const stored = (await store.get(session.username, { type: 'json' })) as any;

  if (req.method === 'GET') {
    return json(200, { username: session.username, displayName: session.displayName, state: session.state, role: session.role || undefined, ...publicView(stored, required) });
  }
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });

  let body: { videoId?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Invalid request' });
  }
  if (!isVideoId(body.videoId)) return json(400, { error: 'Unknown video.' });

  const { record, changed, justCompleted } = recordWatch(stored, body.videoId as string, required);
  if (changed) {
    record.displayName = session.displayName;
    await store.setJSON(session.username, record);
  }
  if (justCompleted) await announce(session.username, session.displayName, record.firstOrderCompletedAt);

  return json(200, { username: session.username, displayName: session.displayName, state: session.state, role: session.role || undefined, ...publicView(record, required) });
};

export const config: Config = { path: '/api/dealer-hub/progress' };
