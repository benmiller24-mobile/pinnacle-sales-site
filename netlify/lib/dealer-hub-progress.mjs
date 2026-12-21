// Dealer Hub training progress: who has watched which video.
// Pure helpers, shared by the progress function, the report script and the tests.

export const PROGRESS_STORE = 'dealer-hub-progress';
export const MAX_VIDEOS_PER_ACCOUNT = 300;

const VIDEO_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const isVideoId = (id) => typeof id === 'string' && VIDEO_ID.test(id);

export const emptyRecord = (displayName = '') => ({ displayName, watched: {}, firstOrderCompletedAt: null });

/**
 * Record one finished video.
 * @param {object|null} record   stored record for the account, or null
 * @param {string} videoId
 * @param {string[]} required    ids of the first-order videos
 * @param {Date} now
 * @returns {{ record: object, changed: boolean, justCompleted: boolean }}
 */
export function recordWatch(record, videoId, required, now = new Date()) {
  const next = {
    ...emptyRecord(),
    ...(record || {}),
    watched: { ...((record && record.watched) || {}) },
  };
  if (!isVideoId(videoId)) return { record: next, changed: false, justCompleted: false };
  if (next.watched[videoId]) return { record: next, changed: false, justCompleted: false };
  if (Object.keys(next.watched).length >= MAX_VIDEOS_PER_ACCOUNT) {
    return { record: next, changed: false, justCompleted: false };
  }
  next.watched[videoId] = now.toISOString();
  const complete = required.length > 0 && required.every((id) => next.watched[id]);
  const justCompleted = complete && !next.firstOrderCompletedAt;
  if (justCompleted) next.firstOrderCompletedAt = now.toISOString();
  return { record: next, changed: true, justCompleted };
}

/** What the browser is allowed to see about its own account. */
export function publicView(record, required) {
  const watched = (record && record.watched) || {};
  return {
    watched: Object.fromEntries(Object.entries(watched).map(([id, at]) => [id, String(at).slice(0, 10)])),
    firstOrder: {
      required,
      watched: required.filter((id) => watched[id]).length,
      completedAt: (record && record.firstOrderCompletedAt) || null,
    },
  };
}

export function completionMessage({ username, displayName, completedAt }) {
  const day = String(completedAt).slice(0, 10);
  const who = displayName && displayName !== username ? `${displayName} (${username})` : username;
  return {
    subject: `Dealer Hub: ${displayName || username} finished the first-order videos`,
    text: `${who} watched all six first-order videos in the Dealer Hub on ${day}.\n\nTheir first order is ready for your review when it arrives.`,
    note: `Dealer Hub: watched all six first-order videos on ${day}.`,
  };
}
