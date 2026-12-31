// Shared helpers for the invitation sign-in. Node built-ins and fetch only.
import crypto from "node:crypto";
import { promisify } from "node:util";
const scrypt = promisify(crypto.scrypt);
export const env = k => (process.env[k] || "").trim();
const KEYS = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ADMIN_EMAIL", "ADMIN_PASSWORD"];

// "open": nothing set, the app is open to everyone. "on": invitations work. "broken": half set, so the app stays closed.
export function mode() {
  const n = KEYS.filter(k => env(k)).length;
  if (!n) return "open";
  return n === KEYS.length && env("ADMIN_PASSWORD").length >= 12 ? "on" : "broken";
}
export const normEmail = e => String(e ?? "").trim().toLowerCase();
export const okEmail = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e) && e.length <= 254;
export const okPassword = p => typeof p === "string" && p.length >= 10 && p.length <= 100;
export const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
export const isAdmin = e => !!e && normEmail(e) === normEmail(env("ADMIN_EMAIL"));
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash("sha256").update(a).digest(), crypto.createHash("sha256").update(b).digest());
const adminV = () => crypto.createHash("sha256").update(env("ADMIN_PASSWORD")).digest("hex").slice(0, 12);

/* passwords: only a scrambled (scrypt) form is stored */
export async function hash(pw) { const s = crypto.randomBytes(16); return "s1$" + s.toString("base64url") + "$" + (await scrypt(pw, s, 32)).toString("base64url"); }
export async function check(pw, stored) {
  const [k, s, h] = String(stored || "s1$AAAAAAAAAAAAAAAAAAAAAA$AAAA").split("$");
  const got = await scrypt(pw, Buffer.from(s, "base64url"), 32), want = Buffer.from(h, "base64url");
  return k === "s1" && got.length === want.length && crypto.timingSafeEqual(got, want);
}
export function newPassword() {
  const a = "abcdefghjkmnpqrstuvwxyz23456789", pick = () => a[crypto.randomInt(a.length)];
  return [4, 4, 4].map(n => Array.from({ length: n }, pick).join("")).join("-");
}

/* database, over Supabase REST with the server key */
export async function db(path, { method = "GET", body, prefer } = {}) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${env("SUPABASE_URL").replace(/\/$/, "")}/rest/v1/${path}`, { method, headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", ...(prefer ? { prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${method} ${path.split("?")[0]}: ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}
const eq = v => "eq." + encodeURIComponent(v);
export const family = async email => (await db(`iqra_families?email=${eq(email)}&select=*&limit=1`))[0] || null;
export const patch = (email, body) => db(`iqra_families?email=${eq(email)}`, { method: "PATCH", body });

/* signed session cookie */
const secret = () => crypto.createHash("sha256").update("iqra-session|" + env("SUPABASE_SERVICE_ROLE_KEY") + "|" + env("ADMIN_PASSWORD")).digest();
const sign = d => crypto.createHmac("sha256", secret()).update(d).digest("base64url");
const DAYS = 90;
export function cookieFor(email, v) {
  const b = Buffer.from(JSON.stringify({ e: email, v, x: Date.now() + DAYS * 864e5 })).toString("base64url");
  return `iq_s=${b}.${sign(b)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`;
}
export const clearCookie = "iq_s=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
/* who is asking? Checked against the database each time, so pausing or removing someone works at once. */
export async function who(req) {
  const m = /(?:^|;\s*)iq_s=([^;]+)/.exec(req.headers.cookie || ""); if (!m) return null;
  const [b, s] = m[1].split("."); if (!b || !s || !same(s, sign(b))) return null;
  let o; try { o = JSON.parse(Buffer.from(b, "base64url").toString()); } catch { return null; }
  if (!(o.x > Date.now())) return null;
  if (isAdmin(o.e)) return o.v === adminV() ? { email: o.e, name: "", admin: true } : null;
  const f = await family(o.e);
  return f && !f.paused && f.v === o.v ? { email: f.email, name: f.name || "", admin: false } : null;
}

export const signUpOpen = () => mode() === "on" && env("SIGN_UP").toLowerCase() !== "off";
/* a parent makes their own account: at most 5 an hour from one internet address */
export async function signUp(email, name, pw, ip) {
  const since = encodeURIComponent(new Date(Date.now() - 3600e3).toISOString());
  if (ip && (await db(`iqra_fails?email=${eq("(sign-up)")}&ip=${eq(ip)}&at=gt.${since}&select=id&limit=5`)).length >= 5) return { status: 429, error: "Too many new accounts from here. Try again in an hour." };
  const taken = { status: 409, error: "This email already has an account. Sign in instead." };
  if (isAdmin(email) || (await family(email))) return taken;
  await db("iqra_fails", { method: "POST", body: { email: "(sign-up)", ip: ip || null } });
  const now = new Date().toISOString();
  try { await db("iqra_families", { method: "POST", body: { email, name, pass: await hash(pw), source: "signed up", last_sign_in: now } }); }
  catch (e) { if (/: 409 /.test(String(e.message))) return taken; throw e; }
  return { status: 200, cookie: cookieFor(email, 1) };
}

export async function signIn(email, pw, ip) {
  const since = encodeURIComponent(new Date(Date.now() - 15 * 60e3).toISOString());
  const [a, b] = await Promise.all([
    db(`iqra_fails?email=${eq(email)}&at=gt.${since}&select=id&limit=8`),
    ip ? db(`iqra_fails?ip=${eq(ip)}&at=gt.${since}&select=id&limit=30`) : []]);
  if (a.length >= 8 || b.length >= 30) return { status: 429, error: "Too many tries. Wait 15 minutes, then try again." };
  let v = null, paused = false;
  if (isAdmin(email)) { if (same(pw, env("ADMIN_PASSWORD"))) v = adminV(); }
  else { const f = await family(email); if ((await check(pw, f && f.pass)) && f) { v = f.v; paused = f.paused; } }
  if (v === null) { await db("iqra_fails", { method: "POST", body: { email, ip: ip || null } }); return { status: 401, error: "That email or password is wrong." }; }
  if (paused) return { status: 403, error: "This account is paused. Contact Iqra Island." };
  if (!isAdmin(email)) await patch(email, { last_sign_in: new Date().toISOString() });
  // tidy: failed tries are kept for a day at most
  db(`iqra_fails?at=lt.${encodeURIComponent(new Date(Date.now() - 864e5).toISOString())}`, { method: "DELETE" }).catch(() => {});
  return { status: 200, cookie: cookieFor(email, v), admin: isAdmin(email) };
}

/* requests and replies */
export async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let s = typeof req.body === "string" ? req.body : "";
  if (!s) for await (const c of req) { s += c; if (s.length > 20000) break; }
  try { const o = JSON.parse(s || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; }
}
export function send(res, status, obj, headers = {}) {
  res.statusCode = status; res.setHeader("content-type", "application/json; charset=utf-8"); res.setHeader("cache-control", "no-store");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(obj));
}
export function sameOrigin(req) {
  const o = req.headers.origin; if (!o) return req.headers["sec-fetch-site"] === "same-origin";
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}
export const clientIp = req => String(req.headers["x-forwarded-for"] || "").split(",")[0].trim().slice(0, 60);
