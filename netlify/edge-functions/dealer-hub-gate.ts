import type { Config, Context } from "@netlify/edge-functions";
import { decide, SESSION_COOKIE } from "../lib/dealer-hub-gate-core.mjs";

// Server-side gate for the Dealer Hub.
//
// Every /dealer-hub/* address (pages and the training media under
// /dealer-hub/media/), except the sign-in page itself, is served only to:
//   - a browser holding a valid `ph_session` cookie, issued by
//     netlify/functions/dealer-hub-login.mts, or
//   - a browser that arrives on a valid personal link (?k=...), which is
//     exchanged here for a session cookie. Reps send these so a designer can
//     open one video from an email with no password step.
// /dealer-hub/rep/* is served only to sessions marked as a Pinnacle rep.
// The decisions are made in netlify/lib/dealer-hub-gate-core.mjs, which the
// tests exercise directly.

export default async (request: Request, context: Context) => {
  const outcome = await decide({
    url: request.url,
    cookie: context.cookies.get(SESSION_COOKIE),
    secret: Netlify.env.get("DEALER_HUB_SESSION_SECRET"),
    // Set to a Unix time in seconds to cancel every personal link issued before it.
    linkEpoch: Number(Netlify.env.get("DEALER_HUB_LINK_EPOCH") || 0) || 0,
  });

  if (outcome.action === "redirect") {
    const headers = new Headers({ Location: outcome.location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    if (outcome.setCookie) headers.append("Set-Cookie", outcome.setCookie);
    return new Response(null, { status: 302, headers });
  }

  const response = await context.next();
  // Gated pages must never be cached by shared caches or indexed.
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
};

export const config: Config = {
  path: "/dealer-hub/*",
  excludedPath: ["/dealer-hub", "/dealer-hub/", "/dealer-hub/index.html"],
};
