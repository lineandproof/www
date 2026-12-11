// Totals for the private traffic page (/stats/). Returns counts only: no single visit is exposed.
import { getStore } from "@netlify/blobs";

const inc = (o, k) => { if (!k) return; o[k] = (o[k] || 0) + 1; };
const top = (o, n = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);

export default async (req) => {
  const u = new URL(req.url);
  const days = Math.max(1, Math.min(30, parseInt(u.searchParams.get("days") || "14", 10) || 14));
  const store = getStore("visits");
  const out = { generated: new Date().toISOString(), days: [] };
  const total = { views: 0, newVisitors: 0, pages: {}, sources: {}, referrers: {}, devices: {}, countries: {}, langs: {}, events: {}, reports: {}, campaigns: {} };
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.now() - i * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
    let keys = [];
    try { keys = (await store.list({ prefix: `${day}/` })).blobs.map((b) => b.key).slice(0, 5000); } catch { keys = []; }
    const recs = (await Promise.all(keys.map((k) => store.get(k, { type: "json" }).catch(() => null)))).filter(Boolean);
    let views = 0, nv = 0, quiz = 0, submits = 0, reports = 0;
    for (const r of recs) {
      if (r.e) {
        inc(total.events, r.e);
        if (r.e === "quiz_result") quiz++;
        if (r.e.startsWith("submit:")) submits++;
        if (r.e === "report_open") { reports++; inc(total.reports, r.k); }
        continue;
      }
      views++; total.views++;
      if (r.n) { nv++; total.newVisitors++; }
      inc(total.pages, r.p);
      inc(total.sources, r.s || (r.r ? "referral" : "direct"));
      inc(total.referrers, r.r);
      inc(total.devices, r.w === "m" ? "phone" : "desktop");
      inc(total.countries, r.cc);
      inc(total.langs, r.l);
      inc(total.campaigns, r.c);
    }
    out.days.push({ day, views, newVisitors: nv, quizResults: quiz, formSubmits: submits, reportOpens: reports });
  }
  for (const k of ["pages", "sources", "referrers", "devices", "countries", "langs", "events", "reports", "campaigns"]) total[k] = top(total[k], 20);
  out.total = total;
  return Response.json(out, { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });
};
