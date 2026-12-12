// Every form on lineandproof.com also posts here. Two jobs, run side by side:
// 1. Email the lead to the owner directly (Resend), whatever the form log's spam filter decides.
// 2. Put the lead in the CRM (HighLevel): contact upsert, a note with every answer, and an
//    opportunity in pipeline "L&P Owners", stage "New lead". Consent boxes become tags, so
//    texts only ever go to people who ticked a box.
// Nothing is stored here. The email path decides success; the CRM path is logged, never fatal.
const FORMS = new Set(['8pm-check', 'build-application', 'consult', 'ai-audit']);
const SKIP = new Set(['form-name', 'bot-field']);
const MAX_BODY = 20000;
const HL = 'https://services.leadconnectorhq.com';
const PIPELINE = 'L&P Owners';
const STAGE = 'New lead';

async function sendEmail(p, form, lines) {
  const key = Netlify.env.get('RESEND_API_KEY');
  if (!key) return { ok: false, why: 'no RESEND_API_KEY' };
  const to = Netlify.env.get('LEAD_TO') || 'lineandproof@gmail.com';
  const from = Netlify.env.get('LEAD_FROM') || 'Line & Proof Leads <leads@notify.lineandproof.com>';
  const who = (p.get('full_name') || 'Someone').slice(0, 80);
  const biz = (p.get('company_name') || '').slice(0, 80);
  const email = p.get('email') || '';
  const msg = {
    from, to: [to],
    subject: `NEW LEAD · ${form} · ${who}${biz ? ' · ' + biz : ''}`,
    text: `New ${form} submission on lineandproof.com\n\n${lines.join('\n')}\n\nReceived: ${new Date().toISOString()}`,
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg.reply_to = email;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(msg),
  });
  return { ok: r.ok, why: r.ok ? '' : `resend ${r.status}` };
}

async function toCrm(p, form, lines) {
  const token = Netlify.env.get('HL_TOKEN');
  if (!token) return { ok: false, why: 'no HL_TOKEN' };
  const locationId = Netlify.env.get('HL_LOCATION') || 'QKarR9BKQ1cx0X4mHy1s';
  const h = { Authorization: `Bearer ${token}`, Version: '2021-07-28', 'Content-Type': 'application/json', Accept: 'application/json' };
  const email = (p.get('email') || '').trim();
  const phone = (p.get('phone') || '').trim();
  if (!email && !phone) return { ok: false, why: 'no email or phone' };

  const tags = ['website', `form:${form}`];
  if (p.get('consent_txn') === 'yes') tags.push('sms-consent-transactional');
  if (p.get('consent_mkt') === 'yes') tags.push('sms-consent-marketing');
  if (p.get('consent_ai_call') === 'yes') tags.push('ai-call-consent');
  if (p.get('funnel')) tags.push(`funnel:${p.get('funnel')}`.slice(0, 40));
  const lang = (p.get('lang') || p.get('language') || '').toLowerCase();
  if (lang.startsWith('es')) tags.push('lang:es');
  const trade = p.get('trade');
  if (trade) tags.push(`trade:${trade}`.slice(0, 60));

  const contact = { locationId, name: (p.get('full_name') || '').slice(0, 120), source: `lineandproof.com ${form}`, tags };
  if (email) contact.email = email;
  if (phone) contact.phone = phone;
  if (p.get('company_name')) contact.companyName = p.get('company_name').slice(0, 120);

  const up = await fetch(`${HL}/contacts/upsert`, { method: 'POST', headers: h, body: JSON.stringify(contact) });
  if (!up.ok) return { ok: false, why: `upsert ${up.status}` };
  const cid = (await up.json())?.contact?.id;
  if (!cid) return { ok: false, why: 'no contact id' };

  await fetch(`${HL}/contacts/${cid}/notes`, {
    method: 'POST', headers: h,
    body: JSON.stringify({ body: `Website form: ${form}\n${lines.join('\n')}\nReceived: ${new Date().toISOString()}` }),
  });

  const pl = await fetch(`${HL}/opportunities/pipelines?locationId=${locationId}`, { headers: h });
  if (!pl.ok) return { ok: false, why: `pipelines ${pl.status}` };
  const pipe = ((await pl.json())?.pipelines || []).find((x) => x.name === PIPELINE);
  const stage = pipe?.stages?.find((s) => s.name === STAGE);
  if (!pipe || !stage) return { ok: false, why: 'pipeline or stage missing' };
  const who = p.get('company_name') || p.get('full_name') || email || phone;
  const op = await fetch(`${HL}/opportunities/`, {
    method: 'POST', headers: h,
    body: JSON.stringify({ locationId, pipelineId: pipe.id, pipelineStageId: stage.id, contactId: cid, status: 'open', name: `${who} · ${form}`.slice(0, 120), source: 'lineandproof.com' }),
  });
  // A repeat lead may already have an open opportunity; the contact and note still landed.
  return { ok: true, why: op.ok ? '' : `opportunity ${op.status}` };
}

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return new Response('Too large', { status: 413 });
  const p = new URLSearchParams(raw);
  if (p.get('bot-field')) return new Response('ok'); // honeypot filled: a bot. Say ok, send nothing.
  const form = p.get('form-name') || '';
  if (!FORMS.has(form)) return new Response('Unknown form', { status: 400 });

  const lines = [];
  for (const [k, v] of p) {
    if (SKIP.has(k)) continue;
    lines.push(`${k}: ${String(v).slice(0, 2000)}`);
  }

  const [mail, crm] = await Promise.allSettled([sendEmail(p, form, lines), toCrm(p, form, lines)]);
  const m = mail.status === 'fulfilled' ? mail.value : { ok: false, why: String(mail.reason) };
  const c = crm.status === 'fulfilled' ? crm.value : { ok: false, why: String(crm.reason) };
  console.log(JSON.stringify({ form, email: m.ok ? 'sent' : m.why, crm: c.ok ? (c.why || 'ok') : c.why }));
  if (!m.ok && !c.ok) return new Response('Lead not delivered', { status: 502 });
  return new Response('ok');
};
