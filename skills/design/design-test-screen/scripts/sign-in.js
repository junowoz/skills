/*
 * Signs a browser context in with cookies, and tells when a page is the login and not the page that was asked for.
 * design-fix-layout and design-test-screen each carry this file, because people install one without the other.
 * Keep the two the same: a test of the repository compares them.
 */

// Each value is "name=value", or a whole Cookie header: "a=1; b=2".
async function addCookies(context, values, url) {
  const { protocol, hostname } = new URL(url);
  if (!/^https?:$/.test(protocol)) {
    if (values.length) throw new Error("--cookie needs an http or https address");
    return;
  }
  const cookies = values.flatMap((value) => String(value ?? "").split(/;\s*/).filter(Boolean)).map((pair) => {
    const at = pair.indexOf("=");
    if (at < 1) throw new Error("--cookie must be name=value");
    const name = pair.slice(0, at).trim();
    // The path is the whole site. Left to Playwright it is the folder of the page, and then /api/session never gets the cookie.
    return { name, value: pair.slice(at + 1).trim(), domain: hostname, path: "/", secure: protocol === "https:" || /^__(Secure|Host)-/.test(name) };
  });
  if (values.length && !cookies.length) throw new Error("--cookie must be name=value");
  if (!cookies.length) return;
  await context.addCookies(cookies).catch(() => {
    throw new Error(`the browser refused a cookie: ${cookies.map(({ name }) => name).join(", ")}`);
  });
}

const LOGIN = /^((log|sign)[-_]?(in|on)|auth|authenticate|authorize|sso)$/i;
const isLogin = ({ hostname, pathname, hash }) =>
  /^(login|signin|auth|sso|accounts)\./i.test(hostname) || `${pathname}/${hash.replace(/^#/, "")}`.split(/[/?&]/).some((part) => LOGIN.test(part));

// Call it when the page has settled. `error`: this is the login, do not measure it. `note`: say it beside the result.
async function checkLanding(page, url, signedIn) {
  const asked = new URL(url);
  const landed = new URL(page.url());
  // Without the query, and with the hash only when it is a route: a login address often carries tokens.
  const place = ({ protocol, host, pathname, hash }) => `${protocol}//${host}${pathname.replace(/\/$/, "")}${hash.startsWith("#/") ? hash.split("?")[0] : ""}`;
  const moved = place(asked) !== place(landed);
  if (isLogin(asked)) return {};
  const password = await page.locator("input[type=password]:visible").count();
  if (moved && (password || isLogin(landed)))
    return { error: `${place(asked)} sent the browser to the login, ${place(landed)}, so nothing was measured. ${signedIn ? "The cookie was not accepted: it may have expired, or the app needs more than one (repeat --cookie)." : "Sign in with --cookie name=value."}` };
  if (moved) return { note: `Note: asked for ${place(asked)}, measured ${place(landed)}.` };
  if (password && signedIn) return { note: `Note: ${place(landed)} shows a password field. If that is the login, the cookie was not accepted.` };
  return {};
}

module.exports = { addCookies, checkLanding };
