// Owner only. GET: list. POST {action: invite | newpassword | pause | resume | remove, email, name}.
import { db, family, hash, isAdmin, mode, newPassword, normEmail, okEmail, patch, readJson, sameOrigin, send, str, who } from "./_core.js";
export default async function handler(req, res) {
  try {
    if (mode() !== "on") return send(res, 503, { error: "Sign-in isn't switched on yet." });
    const me = await who(req);
    if (!me || !me.admin) return send(res, 403, { error: "Owner only." });
    if (req.method === "GET") return send(res, 200, { families: await db("iqra_families?select=email,name,paused,source,invited_at,last_sign_in&order=invited_at.desc&limit=1000") });
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    if (!sameOrigin(req)) return send(res, 403, { error: "Forbidden" });
    const b = await readJson(req), email = normEmail(b.email);
    if (!okEmail(email)) return send(res, 400, { error: "Enter a valid email." });
    const f = await family(email);
    if (b.action === "invite") {
      if (isAdmin(email)) return send(res, 400, { error: "That is your own sign-in." });
      if (f) return send(res, 409, { error: "They already have an account. Use New password in the list." });
      const password = newPassword(), name = str(b.name, 80);
      await db("iqra_families", { method: "POST", body: { email, name: name || null, pass: await hash(password) } });
      return send(res, 200, { ok: true, email, name, password });
    }
    if (!f) return send(res, 404, { error: "Not on the list." });
    if (b.action === "newpassword") {
      const password = newPassword();
      await patch(email, { pass: await hash(password), v: f.v + 1 });
      return send(res, 200, { ok: true, email, name: f.name || "", password });
    }
    if (b.action === "pause" || b.action === "resume") { await patch(email, { paused: b.action === "pause" }); return send(res, 200, { ok: true }); }
    if (b.action === "remove") { await db(`iqra_families?email=eq.${encodeURIComponent(email)}`, { method: "DELETE" }); await db(`iqra_fails?email=eq.${encodeURIComponent(email)}`, { method: "DELETE" }); return send(res, 200, { ok: true }); }
    return send(res, 400, { error: "Unknown action" });
  } catch (e) {
    console.error(e);
    return send(res, 500, { error: /iqra_/.test(String(e.message)) && /404|PGRST205|42P01/.test(String(e.message)) ? "The database tables are missing. Run supabase/schema.sql in Supabase, then try again." : "Something went wrong. Try again." });
  }
}
