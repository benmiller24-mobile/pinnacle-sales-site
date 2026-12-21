#!/usr/bin/env node
// Checks for the Dealer Hub sign-in and progress helpers. Run: npm run test:hub
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, signSession, verifySession, sessionFromRequest, normalizeState, SESSION_COOKIE } from '../netlify/lib/dealer-hub-auth.mjs';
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
  assert.deepEqual(verifySession(token, secret), { username: 'a@b.com', displayName: 'A · B', state: '' });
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

console.log(`\n${passed} checks passed`);
