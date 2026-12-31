// Price requests from the Example Kitchens pages (/example-kitchens/<slug>/).
//
// Two Netlify forms, routed differently on purpose:
//   price-request-homeowner  ->  Ben and Gillian. Gillian picks one local dealer and emails
//                                the homeowner's details to that dealer; the dealer gives the price.
//   price-request-dealer     ->  Ben only. He decides whether that dealer gets wholesale pricing.
//
// These are internal alerts only. The visitor gets no auto-reply and never gets a price from
// this function, and nothing is written to HubSpot: a price request is not a dealer application.
// Override the recipients with PRICE_REQUEST_HOMEOWNER_TO / PRICE_REQUEST_DEALER_TO
// (comma-separated). LEAD_ALERT_TO is deliberately NOT used here, so a wider dealer-lead
// alert list can never receive a dealer's price request.

import { str, isValidEmail, normalizeState, stateName, normalizeWebsite } from './leads.mjs';

export const PRICE_REQUEST_FORMS = {
  'price-request-homeowner': {
    audience: 'homeowner',
    label: 'Homeowner price request',
    envKey: 'PRICE_REQUEST_HOMEOWNER_TO',
    defaultTo: ['ben@pinnaclesales.biz', 'gillian@pinnaclesales.biz'],
  },
  'price-request-dealer': {
    audience: 'dealer',
    label: 'Dealer price request',
    envKey: 'PRICE_REQUEST_DEALER_TO',
    defaultTo: ['ben@pinnaclesales.biz'],
  },
};

export function isPriceRequestForm(formName) {
  return Object.prototype.hasOwnProperty.call(PRICE_REQUEST_FORMS, str(formName));
}

/** Recipients for one form: the env override when it holds at least one valid address, else the default. */
export function priceRequestRecipients(formName, env = process.env) {
  const spec = PRICE_REQUEST_FORMS[str(formName)];
  if (!spec) return [];
  const override = str(env[spec.envKey]).split(',').map((s) => s.trim()).filter(isValidEmail);
  return override.length ? override : [...spec.defaultTo];
}

/**
 * @param {object} payload  The `payload` object from the Netlify event body.
 * @returns {object|null}   A price request, or null when the submission is not one (or has no valid email).
 */
export function normalizePriceRequest(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const formName = str(payload.form_name);
  const spec = PRICE_REQUEST_FORMS[formName];
  if (!spec) return null;
  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};

  const email = str(data.email).toLowerCase();
  if (!isValidEmail(email)) return null;

  const state = normalizeState(data.state);
  return {
    form: formName,
    audience: spec.audience,
    label: spec.label,
    submittedAt: payload.created_at ? new Date(payload.created_at) : new Date(),
    netlifyNumber: payload.number ?? null,
    kitchen: str(data.kitchen) || 'Example kitchen (not named)',
    line: str(data['cabinet-line']),
    name: str(data.name),
    email,
    phone: str(data.phone),
    city: str(data.city),
    state,
    stateName: stateName(state),
    zip: str(data.zip),
    notes: str(data.notes),
    // Dealer form only
    company: str(data.company),
    website: normalizeWebsite(data.website),
    currentDealer: str(data['current-dealer']),
    currentLines: str(data['current-lines']),
    referrer: str(data.referrer),
  };
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Label/value pairs in reading order; empty values are dropped. */
export function priceRequestLines(req) {
  const where = [req.city, req.state].filter(Boolean).join(', ') + (req.zip ? ` ${req.zip}` : '');
  const rows = [
    ['Kitchen', req.kitchen],
    ['Price it in', req.line],
    ['Name', req.name],
    ['Company', req.company],
    ['Email', req.email],
    ['Phone', req.phone],
    ['Location', where.trim()],
    ['Website', req.website],
    ['Buys from Pinnacle today', req.currentDealer],
    ['Lines carried now', req.currentLines],
    [req.audience === 'dealer' ? 'Notes' : 'What they would change', req.notes],
    ['Submitted', req.submittedAt.toISOString()],
  ];
  if (req.netlifyNumber !== null) rows.push(['Netlify submission', `#${req.netlifyNumber}`]);
  return rows.filter(([, v]) => str(v));
}

/**
 * Internal alert. Answer first: who asked for which kitchen, then what to do with it.
 * @returns {{ subject: string, text: string, html: string }}
 */
export function priceRequestAlert(req) {
  const who = req.audience === 'dealer' ? (req.company || req.name || req.email) : (req.name || req.email);
  const where = [req.city, req.state].filter(Boolean).join(', ');
  const subject = `${req.label}: ${req.kitchen} — ${who}${where ? ` (${where})` : ''}`;

  const lead = req.audience === 'dealer'
    ? `${who} asked for wholesale pricing on the ${req.kitchen}. This request came to you only. You decide whether they get the price; reply to this email to answer them.`
    : `${who} asked for the price of the ${req.kitchen}. Gillian: pick one local dealer and send them the details below. The dealer gives the homeowner the price; we do not quote the homeowner.`;

  const rows = priceRequestLines(req);
  const text = [lead, '', ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');
  const html = `<!doctype html><html><body style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a">` +
    `<p><strong>${escapeHtml(lead)}</strong></p>` +
    `<p>${rows.map(([k, v]) => `${escapeHtml(k)}: ${escapeHtml(v)}`).join('<br>')}</p></body></html>`;

  return { subject, text, html };
}
