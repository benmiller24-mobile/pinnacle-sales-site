#!/usr/bin/env node
// Checks for the Dealer Hub sign-in and progress helpers. Run: npm run test:hub
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, signSession, verifySession, sessionFromRequest, normalizeState, safeHubPath, SESSION_COOKIE } from '../netlify/lib/dealer-hub-auth.mjs';
import * as gate from '../netlify/lib/dealer-hub-gate-core.mjs';
import { recordWatch, publicView, isVideoId, completionMessage, MAX_VIDEOS_PER_ACCOUNT } from '../netlify/lib/dealer-hub-progress.mjs';

const secret = 'x'.repeat(40);
let passed = 0;
const check = async (name, fn) => { await fn(); passed++; console.log(`ok  ${name}`); };

await check('password hash verifies, wrong password and missing account do not', async () => {
  const hash = await hashPassword('correct horse');
  assert.equal(await verifyPassword('correct horse', hash), true);
  assert.equal(await verifyPassword('wrong', hash), false);
  assert.equal(await verifyPassword('anything', undefined), false);
});

await check('session round-trips', () => {
  const token = signSession({ username: 'a@b.com', displayName: 'A · B' }, secret);
  assert.deepEqual(verifySession(token, secret), { username: 'a@b.com', displayName: 'A · B', state: '', role: '' });
});

await check('state travels in the session and bad values are dropped', () => {
  assert.equal(verifySession(signSession({ username: 'a@b.com', displayName: 'A', state: 'co' }, secret), secret).state, 'CO');
  assert.equal(verifySession(signSession({ username: 'a@b.com', displayName: 'A', state: 'Colorado' }, secret), secret).state, '');
  for (const bad of ['', 'C', 'COL', '12', null, undefined]) assert.equal(normalizeState(bad), '');
});

await check('tampered, wrongly signed, malformed and expired sessions are rejected', () => {
  const token = signSession({ username: 'a@b.com', displayName: 'A' }, secret);
  const [payload, sig] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ u: 'admin@b.com', n: 'A', x: 9999999999 })).toString('base64url');
  assert.equal(verifySession(`${forged}.${sig}`, secret), null);
  assert.equal(verifySession(token, 'y'.repeat(40)), null);
  assert.equal(verifySession(payload, secret), null);
  assert.equal(verifySession('', secret), null);
  assert.equal(verifySession(`${payload}.`, secret), null);
  const realNow = Date.now;
  Date.now = () => realNow() + 31 * 24 * 60 * 60 * 1000;
  try { assert.equal(verifySession(token, secret), null); } finally { Date.now = realNow; }
});

await check('session is read from the Cookie header', () => {
  const token = signSession({ username: 'a@b.com', displayName: 'A' }, secret);
  const req = new Request('https://example.test/', { headers: { cookie: `other=1; ${SESSION_COOKIE}=${token}; x=2` } });
  assert.equal(sessionFromRequest(req, secret)?.username, 'a@b.com');
  assert.equal(sessionFromRequest(new Request('https://example.test/'), secret), null);
});

const required = ['one', 'two'];
await check('watching records once and completion fires exactly once', () => {
  let state = recordWatch(null, 'one', required, new Date('2027-01-05T10:00:00Z'));
  assert.equal(state.changed, true);
  assert.equal(state.justCompleted, false);
  const again = recordWatch(state.record, 'one', required);
  assert.equal(again.changed, false);
  state = recordWatch(state.record, 'two', required, new Date('2027-01-06T10:00:00Z'));
  assert.equal(state.justCompleted, true);
  assert.equal(state.record.firstOrderCompletedAt, '2027-01-06T10:00:00.000Z');
  const later = recordWatch(state.record, 'three', required);
  assert.equal(later.changed, true);
  assert.equal(later.justCompleted, false);
  assert.deepEqual(publicView(later.record, required).firstOrder.watched, 2);
});

await check('bad ids and oversized records are refused', () => {
  for (const bad of ['', '../x', 'A', 'x'.repeat(81), 5, null]) assert.equal(isVideoId(bad), false);
  assert.equal(recordWatch(null, '../x', required).changed, false);
  const full = { watched: Object.fromEntries(Array.from({ length: MAX_VIDEOS_PER_ACCOUNT }, (_, i) => [`v${i}`, 'x'])) };
  assert.equal(recordWatch(full, 'new-one', required).changed, false);
});

await check('completion message names the account and the day', () => {
  const m = completionMessage({ username: 'a@b.com', displayName: 'A · Shop', completedAt: '2027-01-06T10:00:00.000Z' });
  assert.match(m.text, /A · Shop \(a@b\.com\)/);
  assert.match(m.note, /2027-01-06/);
});


// ---- personal links and the gate ------------------------------------------------
const site = 'https://example.test';
const cookieOf = (header) => header.split(';')[0].split('=').slice(1).join('=');

await check('a personal link round-trips, and expires', async () => {
  const key = await gate.signLink({ contactId: '4411', state: 'CA', ttlSeconds: 3600 }, secret);
  const link = await gate.verifyLink(key, secret);
  assert.equal(link.c, '4411');
  assert.equal(link.s, 'CA');
  assert.equal(await gate.verifyLink(key, secret, { now: Date.now() + 3601 * 1000 }), null);
  assert.equal(await gate.verifyLink(key, 'y'.repeat(40)), null);
  assert.equal(await gate.verifyLink(key.slice(0, -2) + 'AA', secret), null);
  assert.equal(await gate.verifyLink('', secret), null);
});

await check('a link key is not a session, and a session is not a link key', async () => {
  const key = await gate.signLink({ contactId: '4411', ttlSeconds: 3600 }, secret);
  assert.equal(await gate.verifySession(key.slice(3), secret), null);
  assert.equal(verifySession(key.slice(3), secret), null);
  const session = signSession({ username: 'a@b.com', displayName: 'A' }, secret);
  assert.equal(await gate.verifyLink(`l1.${session}`, secret), null);
});

await check('links issued before the cancel date are refused', async () => {
  const key = await gate.signLink({ contactId: '4411', ttlSeconds: 3600 }, secret);
  const issued = (await gate.verifyLink(key, secret)).i;
  assert.equal(await gate.verifyLink(key, secret, { epoch: issued + 1 }), null);
  assert.notEqual(await gate.verifyLink(key, secret, { epoch: issued }), null);
});

await check('only a numeric contact id is accepted in a link', async () => {
  for (const bad of ['a@b.com', '12 34', '', '1'.repeat(21)]) {
    const key = await gate.signLink({ contactId: bad, ttlSeconds: 3600 }, secret);
    assert.equal(await gate.verifyLink(key, secret), null, bad);
  }
});

await check('gate: a signed-in dealer is served, anyone else goes to sign-in', async () => {
  const cookie = signSession({ username: 'a@b.com', displayName: 'A' }, secret);
  assert.deepEqual(await gate.decide({ url: `${site}/dealer-hub/videos/x/`, cookie, secret }), { action: 'next' });
  assert.deepEqual(await gate.decide({ url: `${site}/dealer-hub/media/x.mp4`, cookie, secret }), { action: 'next' });
  for (const bad of [undefined, 'junk', cookie.slice(0, -3) + 'AAA', signSession({ username: 'a@b.com', displayName: 'A' }, 'y'.repeat(40))]) {
    const out = await gate.decide({ url: `${site}/dealer-hub/videos/x/?a=1`, cookie: bad, secret });
    assert.equal(out.action, 'redirect');
    const to = new URL(out.location);
    assert.equal(to.pathname, '/dealer-hub/');
    assert.equal(to.searchParams.get('redirect'), '/dealer-hub/videos/x/?a=1');
    assert.equal(out.setCookie, undefined);
  }
  const media = await gate.decide({ url: `${site}/dealer-hub/media/x.mp4`, cookie: undefined, secret });
  assert.equal(media.action, 'redirect');
});

await check('gate: with no secret configured nobody gets in', async () => {
  const cookie = signSession({ username: 'a@b.com', displayName: 'A' }, secret);
  for (const s of [undefined, '', 'short']) {
    assert.equal((await gate.decide({ url: `${site}/dealer-hub/dashboard/`, cookie, secret: s })).action, 'redirect');
  }
});

await check('gate: a personal link signs the designer in and drops the key from the address', async () => {
  const key = await gate.signLink({ contactId: '4411', state: 'CO', ttlSeconds: 3600 }, secret);
  const out = await gate.decide({ url: `${site}/dealer-hub/videos/x/?k=${encodeURIComponent(key)}&t=30`, cookie: undefined, secret });
  assert.equal(out.action, 'redirect');
  assert.equal(out.location, `${site}/dealer-hub/videos/x/?t=30`);
  assert.match(out.setCookie, /HttpOnly; Secure; SameSite=Lax$/);
  const session = verifySession(cookieOf(out.setCookie), secret);
  assert.deepEqual(session, { username: 'hs:4411', displayName: '', state: 'CO', role: '' });
  // The cookie it set is accepted on the next request.
  assert.deepEqual(await gate.decide({ url: out.location, cookie: cookieOf(out.setCookie), secret }), { action: 'next' });
});

await check('gate: a bad or expired link goes to sign-in without the key', async () => {
  const key = await gate.signLink({ contactId: '4411', ttlSeconds: 3600 }, secret);
  for (const [k, now] of [[key + 'x', undefined], ['l1.nonsense', undefined], [key, Date.now() + 7200 * 1000]]) {
    const out = await gate.decide({ url: `${site}/dealer-hub/videos/x/?k=${encodeURIComponent(k)}`, cookie: undefined, secret, now });
    assert.equal(new URL(out.location).pathname, '/dealer-hub/');
    assert.equal(new URL(out.location).searchParams.get('redirect'), '/dealer-hub/videos/x/');
    assert.equal(out.setCookie, undefined);
  }
});

await check('gate: a link never replaces an existing session', async () => {
  const cookie = signSession({ username: 'rep@pinnacle.test', displayName: 'Rep', role: 'rep' }, secret);
  const key = await gate.signLink({ contactId: '4411', ttlSeconds: 3600 }, secret);
  const out = await gate.decide({ url: `${site}/dealer-hub/videos/x/?k=${encodeURIComponent(key)}`, cookie, secret });
  assert.deepEqual(out, { action: 'redirect', location: `${site}/dealer-hub/videos/x/`, setCookie: undefined });
});

await check('gate: the rep area is for reps only, and a link cannot open it', async () => {
  const rep = signSession({ username: 'rep@pinnacle.test', displayName: 'Rep', role: 'rep' }, secret);
  const dealer = signSession({ username: 'a@b.com', displayName: 'A' }, secret);
  assert.equal(verifySession(rep, secret).role, 'rep');
  assert.equal(verifySession(signSession({ username: 'a@b.com', displayName: 'A', role: 'admin' }, secret), secret).role, '');
  assert.deepEqual(await gate.decide({ url: `${site}/dealer-hub/rep/`, cookie: rep, secret }), { action: 'next' });
  const out = await gate.decide({ url: `${site}/dealer-hub/rep/`, cookie: dealer, secret });
  assert.equal(out.location, `${site}/dealer-hub/dashboard/`);
  const key = await gate.signLink({ contactId: '4411', ttlSeconds: 3600 }, secret);
  const viaLink = await gate.decide({ url: `${site}/dealer-hub/rep/?k=${encodeURIComponent(key)}`, cookie: undefined, secret });
  assert.equal(viaLink.location, `${site}/dealer-hub/dashboard/`);
  assert.equal(verifySession(cookieOf(viaLink.setCookie), secret).role, '');
});

await check('personal links may only point at hub pages', () => {
  assert.equal(safeHubPath('/dealer-hub/videos/acknowledgment-check/'), '/dealer-hub/videos/acknowledgment-check/');
  for (const bad of ['/dealer-hub/rep/', '/dealer-hub/rep/x/', '/', '/pricing/', '//evil.test/dealer-hub/', '/dealer-hub//evil', 'https://evil.test/dealer-hub/', '/dealer-hub/x?k=1', '/dealer-hub/../admin', 42, null]) {
    assert.equal(safeHubPath(bad), null, String(bad));
  }
});

console.log(`\n${passed} checks passed`);
