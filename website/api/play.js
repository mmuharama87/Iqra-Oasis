// The app and its recordings. With invitations on, only signed-in families get them.
import fs from "node:fs/promises";
import path from "node:path";
import { mode, who } from "./_core.js";
const ROOT = path.join(process.cwd(), "protected");
const end = (res, status, text) => { res.statusCode = status; res.setHeader("content-type", "text/plain; charset=utf-8"); res.setHeader("cache-control", "no-store"); res.end(text); };
export default async function handler(req, res) {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") return end(res, 405, "Method not allowed");
    const f = req.query ? req.query.f : new URL(req.url, "http://x").searchParams.get("f");
    if (f && !/^\d{6}\.mp3$/.test(String(f))) return end(res, 404, "Not found");
    const m = mode();
    if (m === "broken") return end(res, 503, "Iqra Island is being set up. Please try again soon.");
    if (m === "on" && !(await who(req))) {
      if (f) return end(res, 401, "Sign in first");
      res.statusCode = 302; res.setHeader("location", "/sign-in.html"); res.setHeader("cache-control", "no-store"); return res.end();
    }
    let buf; try { buf = await fs.readFile(path.join(ROOT, f ? "audio/" + f : "play.html")); } catch { return end(res, 404, "Not found"); }
    res.setHeader("content-type", f ? "audio/mpeg" : "text/html; charset=utf-8");
    res.setHeader("cache-control", f ? "private, max-age=86400" : "private, no-cache");
    if (f) {
      res.setHeader("accept-ranges", "bytes");
      const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");   // iPhones ask for sound in parts
      if (r && (r[1] || r[2])) {
        const n = buf.length, a = r[1] ? +r[1] : Math.max(0, n - +r[2]), z = r[1] && r[2] ? Math.min(+r[2], n - 1) : n - 1;
        if (a > z || a >= n) { res.statusCode = 416; res.setHeader("content-range", `bytes */${n}`); return res.end(); }
        res.statusCode = 206; res.setHeader("content-range", `bytes ${a}-${z}/${n}`); buf = buf.subarray(a, z + 1);
      } else res.statusCode = 200;
    } else res.statusCode = 200;
    res.setHeader("content-length", buf.length);
    res.end(req.method === "HEAD" ? undefined : buf);
  } catch (e) { console.error(e); return end(res, 503, "Iqra Island can't be reached right now. Please try again soon."); }
}
