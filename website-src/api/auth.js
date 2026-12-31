// GET: who am I. POST {action: signup | signin | check | signout | password}.
import { clearCookie, clientIp, cookieFor, family, hash, mode, normEmail, okEmail, okPassword, patch, readJson, sameOrigin, send, signIn, signUp, signUpOpen, str, who } from "./_core.js";
export default async function handler(req, res) {
  try {
    const m = mode();
    if (req.method === "GET") {
      if (m !== "on") return send(res, 200, { invitations: m, signedIn: false });
      const me = await who(req);
      return send(res, 200, { invitations: m, signUp: signUpOpen(), signedIn: !!me, ...(me || {}) });
    }
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    if (!sameOrigin(req)) return send(res, 403, { error: "Forbidden" });
    if (m !== "on") return send(res, 503, { error: "Sign-in isn't switched on yet." });
    const b = await readJson(req);
    if (b.action === "signout") return send(res, 200, { ok: true }, { "set-cookie": clearCookie });
    if (b.action === "signup") {
      if (!signUpOpen()) return send(res, 403, { error: "New accounts are closed. Ask for an invitation." });
      if (b.website) return send(res, 200, { ok: true });          // a hidden box that only robots fill in
      const email = normEmail(b.email), name = str(b.name, 80);
      if (!name || !okEmail(email)) return send(res, 400, { error: "Enter your first name and a valid email." });
      if (!okPassword(b.password)) return send(res, 400, { error: "Use at least 10 characters for the password." });
      if (b.adult !== true) return send(res, 400, { error: "A parent or guardian needs to make the account." });
      const r = await signUp(email, name, b.password, clientIp(req));
      return r.cookie ? send(res, 200, { ok: true }, { "set-cookie": r.cookie }) : send(res, r.status, { error: r.error });
    }
    if (b.action === "check") {                                    // the parent proves it's them, to reset the 4-number passcode
      const me = await who(req);
      if (!me) return send(res, 401, { error: "Sign in first." });
      const pw = typeof b.password === "string" ? b.password.slice(0, 200) : "", r = await signIn(me.email, pw, clientIp(req));
      return r.cookie ? send(res, 200, { ok: true }) : send(res, r.status, { error: r.status === 401 ? "That password is wrong." : r.error });
    }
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
