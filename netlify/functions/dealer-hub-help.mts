import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { sessionFromRequest } from '../lib/dealer-hub-auth.mjs';
import {
  HELP_STORE,
  PACK_PREFIX,
  HANDOFF_LINES,
  entriesFromPacks,
  mergeEntries,
  helpConfig,
  cleanQuestion,
  cleanHistory,
  cleanPage,
  cleanEntries,
  isQuestionId,
  selectEntries,
  buildRequest,
  readReply,
  askModel,
  sendToPerson,
  countQuestion,
  dayKey,
  newQuestionId,
} from '../lib/dealer-hub-help.mjs';
import { HubSpotClient } from './submission-created/hubspot.mjs';
import { createMailer, sendMail } from './submission-created/mail.mjs';
import { team, generalSupport } from '../../src/data/dealerHub/team';

// The Dealer Hub help desk: an AI assistant for signed-in designers.
//
//   GET  /api/dealer-hub/help                       → { enabled, person }
//   POST /api/dealer-hub/help { question, history?, page?, line? }
//                                                   → { id, answer, sources, handoff?, person }
//   POST /api/dealer-hub/help { action: 'handoff', id }
//                                                   → { handoff: { sent } , person }
//
// It answers only from the hub's own reading list (/dealer-hub/help-kb.json), says it is
// an AI on every answer, and hands anything it should not answer to a person: a HubSpot
// ticket on the designer's record. The rules are in netlify/lib/dealer-hub-help.mjs.
//
// OFF BY DEFAULT. It runs only when DEALER_HUB_HELP_ENABLED=1 and ANTHROPIC_API_KEY are
// both set in Netlify. Until then GET reports { enabled: false } and the hub shows nothing.

const HANDOFF_EMAIL = 'gillian@pinnaclesales.biz';

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** The person questions go to, as the hub already lists them. */
function person() {
  const member = team.find((m) => m.email === HANDOFF_EMAIL);
  return member
    ? { name: member.name, role: member.role, phone: member.phone, phoneDisplay: member.phoneDisplay, email: member.email }
    : { name: generalSupport.label, role: '', phone: generalSupport.phone, phoneDisplay: generalSupport.phoneDisplay, email: generalSupport.email };
}

// The reading list has two parts, both kept in memory for ten minutes.
//
// 1. The hub's own pages: /dealer-hub/help-kb.json, fetched with the designer's own session
//    cookie so the hub's gate stays the only place that decides who may read it.
// 2. Private packs: the factory spec books and the team answers a person has confirmed.
//    Spec books are dealer-only and this repository is public, so they are never in the
//    repo or the build. They sit in the help store under kb/ and are loaded with
//    scripts/dealer-hub-help-kb.mjs. If a pack cannot be read the help desk still works
//    from the hub's pages, and the failure is logged.
let cached: { at: number; origin: string; entries: ReturnType<typeof cleanEntries> } | null = null;
const KB_TTL_MS = 10 * 60 * 1000;

async function privatePacks(store: ReturnType<typeof getStore>) {
  try {
    const { blobs } = await store.list({ prefix: PACK_PREFIX });
    const packs = await Promise.all(blobs.filter((b) => b.key.endsWith('.json')).map((b) => store.get(b.key, { type: 'json' })));
    return entriesFromPacks(packs);
  } catch (error) {
    console.error('dealer-hub-help: private packs not loaded:', (error as Error).message);
    return [];
  }
}

async function readingList(req: Request, store: ReturnType<typeof getStore>) {
  const origin = new URL(req.url).origin;
  if (cached && cached.origin === origin && Date.now() - cached.at < KB_TTL_MS) return cached.entries;
  const [res, extra] = await Promise.all([
    fetch(new URL('/dealer-hub/help-kb.json', origin), {
      headers: { cookie: req.headers.get('cookie') || '' },
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
    }),
    privatePacks(store),
  ]);
  if (res.status !== 200) throw new Error(`reading list returned ${res.status}`);
  const hub = cleanEntries(await res.json());
  if (!hub.length) throw new Error('reading list is empty');
  const entries = mergeEntries(hub, extra);
  cached = { at: Date.now(), origin, entries };
  return entries;
}

type Entry = {
  id: string;
  at: string;
  username: string;
  displayName: string;
  state: string;
  rep: boolean;
  page: string;
  question: string;
  answer: string;
  sources: { id: string; k: string; t: string; u: string }[];
  handoff: boolean;
  reason: string;
  topic: string;
  error?: string;
  sent?: { why: string; at: string; ticketId: string; noteId: string; emailed: boolean };
};

async function handOff(entry: Entry, why: 'assistant' | 'designer', req: Request) {
  const config = helpConfig();
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  const client = token ? new HubSpotClient({ token, log: console.log }) : null;
  const mailer = config.alertTo ? createMailer(process.env) : null;
  const result = await sendToPerson({
    entry,
    why,
    config,
    client,
    mail: mailer ? (msg: { to: string; subject: string; text: string; html: string }) => sendMail(mailer, { ...msg, tag: 'dealer-hub-help' }) : null,
    site: new URL(req.url).origin,
    log: console.log,
  });
  if (result.sent) entry.sent = { why, at: new Date().toISOString(), ticketId: result.ticketId, noteId: result.noteId, emailed: result.emailed };
  return result.sent;
}

export default async (req: Request) => {
  const secret = process.env.DEALER_HUB_SESSION_SECRET;
  const session = secret && secret.length >= 32 ? sessionFromRequest(req, secret) : null;
  if (!session) return json(401, { error: 'Not signed in.' });

  const config = helpConfig();
  if (req.method === 'GET') return json(200, { enabled: config.enabled, person: config.enabled ? person() : undefined });
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!config.enabled) return json(503, { error: 'The help desk is not switched on.' });

  let body: { action?: unknown; id?: unknown; question?: unknown; history?: unknown; page?: unknown; line?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Invalid request' });
  }

  const store = getStore(HELP_STORE);
  const isRep = session.role === 'rep';

  // ---- "Send this to a person" under an answer ------------------------------------
  if (body.action === 'handoff') {
    if (!isQuestionId(body.id)) return json(400, { error: 'Unknown question.' });
    const entry = (await store.get(`questions/${body.id}`, { type: 'json' })) as Entry | null;
    // Only the account that asked may send its own question on.
    if (!entry || entry.username !== session.username) return json(404, { error: 'Unknown question.' });
    if (entry.sent) return json(200, { handoff: { sent: true }, person: person() });
    if (isRep) return json(200, { handoff: { sent: false, rep: true }, person: person() });
    const sent = await handOff(entry, 'designer', req);
    if (sent) await store.setJSON(`questions/${entry.id}`, entry);
    return json(200, { handoff: { sent }, person: person() });
  }

  // ---- A question -----------------------------------------------------------------
  const cleaned = cleanQuestion(body.question);
  if (cleaned.error) return json(400, { error: cleaned.error });
  const question = cleaned.question as string;
  const page = cleanPage(body.page);

  const limitKey = `limits/${dayKey()}`;
  const counted = countQuestion(await store.get(limitKey, { type: 'json' }), session.username, config);
  if (!counted.ok) {
    return json(429, {
      error: counted.reason === 'account' ? 'You have reached today\u2019s limit for questions. It resets at midnight Pacific.' : 'The help desk has reached today\u2019s limit. It resets at midnight Pacific.',
      person: person(),
    });
  }
  await store.setJSON(limitKey, counted.record);

  const entry: Entry = {
    id: newQuestionId(),
    at: new Date().toISOString(),
    username: session.username,
    displayName: session.displayName,
    state: session.state,
    rep: isRep,
    page,
    question,
    answer: '',
    sources: [],
    handoff: false,
    reason: 'none',
    topic: 'other',
  };

  try {
    const line = typeof body.line === 'string' ? body.line : '';
    const entries = await readingList(req, store);
    const chosen = selectEntries(entries, question, { budget: config.sourceBudget, page, line });
    const response = await askModel({
      key: process.env.ANTHROPIC_API_KEY!.trim(),
      timeoutMs: config.timeoutMs,
      body: buildRequest({ model: config.model, entries: chosen.entries, question, history: cleanHistory(body.history), page, line }),
    });
    const reply = readReply(response, chosen.entries);
    Object.assign(entry, { answer: reply.answer, sources: reply.sources, handoff: reply.handoff, reason: reply.reason, topic: reply.topic });
    if (reply.invalid) entry.error = 'reply rejected';
  } catch (error) {
    // The model or the reading list could not be reached. Nothing is sent on by itself:
    // an outage must not fill HubSpot with tickets. The designer can still press the button.
    console.error('dealer-hub-help:', (error as Error).message);
    entry.error = String((error as Error).message).slice(0, 200);
    await store.setJSON(`questions/${entry.id}`, entry);
    return json(502, { id: entry.id, error: 'The help desk could not answer just now. Try again, or send your question to a person.', canHandoff: !isRep, person: person() });
  }

  let sent = false;
  if (entry.handoff && !isRep) sent = await handOff(entry, 'assistant', req);
  await store.setJSON(`questions/${entry.id}`, entry);

  return json(200, {
    id: entry.id,
    answer: entry.answer,
    sources: entry.sources,
    handoff: entry.handoff ? { sent, rep: isRep || undefined, why: HANDOFF_LINES[entry.reason as keyof typeof HANDOFF_LINES] ?? HANDOFF_LINES.not_in_sources } : undefined,
    person: person(),
  });
};

export const config: Config = { path: '/api/dealer-hub/help' };
