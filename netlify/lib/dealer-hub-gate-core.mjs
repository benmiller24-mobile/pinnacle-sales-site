// Dealer Hub gate logic, shared by the edge function and the tests.
//
// Uses only Web Crypto and URL, so the same file runs on Netlify's edge runtime
// and in Node. It decides what to do with one request to /dealer-hub/*:
//
//   - a valid session cookie            -> serve the page
//   - a valid personal link (?k=...)    -> set a session cookie, then redirect
//                                          to the same address without the key
//   - anything else                     -> redirect to the sign-in page
//
// A personal link is how a rep sends one video to one designer: the link signs
// the designer in when they click it, so there is no password step between the
// email and the video. It carries a HubSpot contact id, never a name or email.

export const SESSION_COOKIE = 'ph_session';
export const SESSION_TTL_S = 30 * 24 * 60 * 60; // 30 days
export const LINK_PARAM = 'k';
export const LINK_PREFIX = 'l1';
export const REP_PATH = '/dealer-hub/rep/';
export const HOME_PATH = '/dealer-hub/dashboard/';
export const LOGIN_PATH = '/dealer-hub/';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlToBytes(s) {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const keyFor = (secret, usage) =>
  crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);

/** Verify `payload.signature`, where the signature covers `domain + payload`. Returns the parsed payload or null. */
async function open(token, secret, domain) {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const payloadPart = token.slice(0, dot);
  let sig;
  try {
    sig = b64urlToBytes(token.slice(dot + 1));
  } catch {
    return null;
  }
  // crypto.subtle.verify compares in constant time.
  const ok = await crypto.subtle.verify('HMAC', await keyFor(secret, 'verify'), sig, encoder.encode(domain + payloadPart));
  if (!ok) return null;
  try {
    return JSON.parse(decoder.decode(b64urlToBytes(payloadPart)));
  } catch {
    return null;
  }
}

async function seal(payload, secret, domain) {
  const payloadPart = bytesToB64url(encoder.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await keyFor(secret, 'sign'), encoder.encode(domain + payloadPart)));
  return `${payloadPart}.${bytesToB64url(sig)}`;
}

const nowSeconds = (now) => Math.floor((now ?? Date.now()) / 1000);

/** A session cookie value: { u: username, n: display name, s?: state, r?: 1 for a rep, x: expiry }. */
export async function verifySession(token, secret, now) {
  const payload = await open(token, secret, '');
  if (!payload || typeof payload.u !== 'string' || typeof payload.x !== 'number') return null;
  if (payload.x < nowSeconds(now)) return null;
  return payload;
}

export const signSession = (payload, secret) => seal(payload, secret, '');

/**
 * A personal link key: "l1." + { c: HubSpot contact id, s?: state, i: issued, x: expiry }.
 * Signed over "link:" + payload so a link key can never be used as a session cookie
 * or the other way round. Keys issued before `epoch` (seconds) are refused, which is
 * how every outstanding link is cancelled at once.
 */
export async function verifyLink(key, secret, { now, epoch = 0 } = {}) {
  if (typeof key !== 'string' || !key.startsWith(`${LINK_PREFIX}.`)) return null;
  const payload = await open(key.slice(LINK_PREFIX.length + 1), secret, 'link:');
  if (!payload || typeof payload.c !== 'string' || !/^[0-9]{1,20}$/.test(payload.c)) return null;
  if (typeof payload.x !== 'number' || typeof payload.i !== 'number') return null;
  if (payload.x < nowSeconds(now) || payload.i < epoch) return null;
  return payload;
}

export async function signLink({ contactId, state, ttlSeconds, now }, secret) {
  const issued = nowSeconds(now);
  const payload = { c: String(contactId), i: issued, x: issued + ttlSeconds };
  if (state) payload.s = state;
  return `${LINK_PREFIX}.${await seal(payload, secret, 'link:')}`;
}

const cookieHeader = (token) =>
  `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_TTL_S}; HttpOnly; Secure; SameSite=Lax`;

/**
 * Decide what to do with one request.
 * @returns {{ action: 'next' } | { action: 'redirect', location: string, setCookie?: string }}
 */
export async function decide({ url, cookie, secret, linkEpoch = 0, now }) {
  const target = new URL(url);
  const key = target.searchParams.get(LINK_PARAM);
  const clean = new URL(target);
  clean.searchParams.delete(LINK_PARAM);

  const toLogin = () => {
    const login = new URL(LOGIN_PATH, target);
    login.searchParams.set('redirect', clean.pathname + clean.search);
    return { action: 'redirect', location: login.toString() };
  };

  // Fail closed: without a configured secret nobody gets in.
  if (!secret || secret.length < 32) return toLogin();

  let session = cookie ? await verifySession(cookie, secret, now) : null;
  let setCookie;

  if (!session && key) {
    const link = await verifyLink(key, secret, { now, epoch: linkEpoch });
    if (link) {
      session = { u: `hs:${link.c}`, n: '', x: nowSeconds(now) + SESSION_TTL_S };
      if (link.s) session.s = link.s;
      setCookie = cookieHeader(await signSession(session, secret));
    }
  }
  if (!session) return toLogin();

  // The rep area is for Pinnacle staff. A designer who follows a stray link lands on the hub home.
  if (clean.pathname.startsWith(REP_PATH) && session.r !== 1) {
    return { action: 'redirect', location: new URL(HOME_PATH, target).toString(), setCookie };
  }

  // Never leave the key in the address bar, where it would be copied along with the link.
  if (key) return { action: 'redirect', location: clean.toString(), setCookie };
  return { action: 'next' };
}
