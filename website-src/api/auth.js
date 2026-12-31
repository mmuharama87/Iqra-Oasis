// GET: who am I. POST {action: signin | signout | password}.
import { clearCookie, clientIp, cookieFor, family, hash, mode, normEmail, okEmail, okPassword, patch, readJson, sameOrigin, send, signIn, who } from "./_core.js";
export default async function handler(req, res) {
  try {
    const m = mode();
    if (req.method === "GET") {
      if (m !== "on") return send(res, 200, { invitations: m, signedIn: false });
      const me = await who(req);
      return send(res, 200, { invitations: m, signedIn: !!me, ...(me || {}) });
    }
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    if (!sameOrigin(req)) return send(res, 403, { error: "Forbidden" });
    if (m !== "on") return send(res, 503, { error: "Sign-in isn't switched on yet." });
    const b = await readJson(req);
    if (b.action === "signout") return send(res, 200, { ok: true }, { "set-cookie": clearCookie });
    if (b.action === "signin") {
      const email = normEmail(b.email), pw = typeof b.password === "string" ? b.password : "";
      if (!okEmail(email) || !pw || pw.length > 200) return send(res, 400, { error: "Enter your email and password." });
      const r = await signIn(email, pw, clientIp(req));
      return r.cookie ? send(res, 200, { ok: true, admin: r.admin }, { "set-cookie": r.cookie }) : send(res, r.status, { error: r.error });
    }
    if (b.action === "password") {
      const me = await who(req);
      if (!me) return send(res, 401, { error: "Sign in first." });
      if (me.admin) return send(res, 400, { error: "The owner's password is changed in the Vercel settings." });
      if (!okPassword(b.password)) return send(res, 400, { error: "Use at least 10 characters." });
      const f = await family(me.email), v = f.v + 1;
      await patch(me.email, { pass: await hash(b.password), v });
      return send(res, 200, { ok: true }, { "set-cookie": cookieFor(me.email, v) });
    }
    return send(res, 400, { error: "Unknown action" });
  } catch (e) { console.error(e); return send(res, 500, { error: "Something went wrong. Try again." }); }
}
