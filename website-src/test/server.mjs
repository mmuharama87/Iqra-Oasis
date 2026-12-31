// Local stand-in for Vercel + Supabase, for tests only.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "website"); process.chdir(root);
export const mem = { iqra_families: [], iqra_fails: [] }; let id = 0;
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => {
  u = String(u); if (!u.startsWith("https://fake.supabase.co/")) return real(u, o);
  if (o.headers.apikey !== "service-key") return new Response("no", { status: 401 });
  const url = new URL(u), t = url.pathname.split("/").pop(), rows = mem[t], m = o.method || "GET";
  const keep = r => [...url.searchParams].every(([k, v]) => { if (["select", "order", "limit"].includes(k)) return true; const [op, ...x] = v.split("."), y = x.join("."); return op === "eq" ? String(r[k]) === y : op === "gt" ? r[k] > y : op === "lt" ? r[k] < y : false; });
  if (m === "GET") return Response.json(rows.filter(keep).slice(0, +url.searchParams.get("limit") || 1e9));
  if (m === "POST") { const b = JSON.parse(o.body); if (t === "iqra_families" && rows.some(r => r.email === b.email)) return new Response("duplicate", { status: 409 }); rows.push(t === "iqra_fails" ? { id: ++id, at: new Date().toISOString(), ...b } : { paused: false, v: 1, invited_at: new Date().toISOString(), last_sign_in: null, ...b }); return new Response(null, { status: 201 }); }
  if (m === "PATCH") { rows.filter(keep).forEach(r => Object.assign(r, JSON.parse(o.body))); return new Response(null, { status: 204 }); }
  mem[t] = rows.filter(r => !keep(r)); return new Response(null, { status: 204 });
};
export const setOn = () => Object.assign(process.env, { SUPABASE_URL: "https://fake.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key", ADMIN_EMAIL: "Owner@example.com", ADMIN_PASSWORD: "owner-test-password" });
const H = Object.fromEntries(await Promise.all(["auth", "admin", "play"].map(async n => [n, (await import(path.join(root, "api", n + ".js"))).default])));
const T = { html: "text/html", js: "text/javascript", css: "text/css", png: "image/png", jpg: "image/jpeg", woff2: "font/woff2", webmanifest: "application/manifest+json", mp3: "audio/mpeg" };
export const server = http.createServer((q, r) => {
  const u = new URL(q.url, "http://x"); q.query = Object.fromEntries(u.searchParams);
  const a = /^\/audio\/([^/]+)$/.exec(u.pathname);
  if (u.pathname === "/play") return H.play(q, r); if (a) { q.query = { f: a[1] }; return H.play(q, r); }
  const n = /^\/api\/(\w+)$/.exec(u.pathname); if (n && H[n[1]]) return H[n[1]](q, r);
  const f = path.join(root, "public", u.pathname === "/" ? "index.html" : path.normalize(u.pathname));
  if (!f.startsWith(path.join(root, "public")) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("Not found"); }
  r.setHeader("content-type", T[f.split(".").pop()] || "text/plain"); r.end(fs.readFileSync(f));
});
if (process.argv[2] === "serve") { if (process.argv[3] === "on") setOn(); server.listen(8130); }
