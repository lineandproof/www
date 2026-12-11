// First-party visit counter: stores one small record per page view or event.
// Kept: page, referring site, campaign tags, report id, phone/desktop, language, country, new-visitor flag.
// Not kept: IP address, cookies, user agent, anything that identifies a person.
import { getStore } from "@netlify/blobs";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|curl|wget|python|axios|node-fetch|go-http|java\/|lighthouse|pagespeed|monitor|uptime/i;
const clip = (v, n) => String(v ?? "").slice(0, n).replace(/[^\w\-./:?=&%@+ ]/g, "");

export default async (req, context) => {
  if (req.method !== "POST") return new Response("", { status: 405 });
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  const raw = await req.text();
  if (raw.length > 2000) return new Response("", { status: 413 });
  let d;
  try { d = JSON.parse(raw); } catch { return new Response("", { status: 400 }); }
  const now = new Date();
  const day = now.toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  const rec = {
    t: now.toISOString(),
    p: clip(d.p, 120) || "/",
    r: clip(d.r, 80),
    s: clip(d.s, 40).toLowerCase(),
    m: clip(d.m, 40).toLowerCase(),
    c: clip(d.c, 60),
    k: /^[a-z0-9]{6,24}$/.test(d.k || "") ? d.k : "",
    w: d.w === "m" ? "m" : "d",
    n: d.n ? 1 : 0,
    l: clip(d.l, 5),
    e: clip(d.e, 40),
    cc: clip(context?.geo?.country?.code || "", 2),
  };
  try {
    await getStore("visits").setJSON(`${day}/${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, rec);
  } catch (err) {
    console.error("hit store failed", err?.message);
  }
  return new Response(null, { status: 204 });
};
