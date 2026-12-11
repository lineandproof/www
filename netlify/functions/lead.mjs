// Every form on lineandproof.com also posts here, so each lead is emailed to the owner directly,
// whatever the form log's spam filter decides. Plain-text email only; nothing is stored here.
const FORMS = new Set(['8pm-check', 'build-application', 'consult']);
const SKIP = new Set(['form-name', 'bot-field']);
const MAX_BODY = 20000;

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return new Response('Too large', { status: 413 });
  const p = new URLSearchParams(raw);
  if (p.get('bot-field')) return new Response('ok'); // honeypot filled: a bot. Say ok, send nothing.
  const form = p.get('form-name') || '';
  if (!FORMS.has(form)) return new Response('Unknown form', { status: 400 });

  const key = Netlify.env.get('RESEND_API_KEY');
  if (!key) return new Response('Email not configured', { status: 503 });
  const to = Netlify.env.get('LEAD_TO') || 'lineandproof@gmail.com';
  const from = Netlify.env.get('LEAD_FROM') || 'Line & Proof Leads <leads@notify.lineandproof.com>';

  const lines = [];
  for (const [k, v] of p) {
    if (SKIP.has(k)) continue;
    lines.push(`${k}: ${String(v).slice(0, 2000)}`);
  }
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
  if (!r.ok) return new Response('Email failed', { status: 502 });
  return new Response('ok');
};
