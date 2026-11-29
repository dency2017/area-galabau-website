// /api/inquiry – sends the inquiry form (index.html #form) as an e-mail to the business mailbox.
//
// Env vars (Vercel → Settings → Environment Variables; the owner sets them – never put them in code):
//   SMTP_PASS   password of the mailbox info@area-galabau.de   (required – without it the form falls back
//               to the old "send it yourself by e-mail / WhatsApp" buttons)
//   SMTP_USER   mailbox login, default info@area-galabau.de
//   SMTP_HOST   default smtp.ionos.de        SMTP_PORT  default 587 (STARTTLS)
//   INQUIRY_TO  recipient, default = SMTP_USER
//
// Nothing is stored. Spam traps: hidden "website" field, sent < 3 s after opening, foreign Origin,
// simple per-instance rate limit. No confirmation mail to the visitor (that would let anyone use the form
// to send mail to strangers) – "Antworten" in the inbox goes to the visitor because of Reply-To.

import nodemailer from 'nodemailer';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const ALLOWED_ORIGINS = [/^https:\/\/(www\.)?area-galabau\.de$/, /^https:\/\/area-galabau-website[a-z0-9-]*\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];
const SERVICES = ['Pflasterarbeiten', 'Terrassenbau', 'Gartengestaltung', 'Zaunbau', 'Erdarbeiten', 'Rollrasen', 'Sonstiges'];
const one = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const multi = (s, max) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);
const isMail = (s) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(s);

const hits = new Map(); // ip → [timestamps] (best effort; resets when the function instance is recycled)
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

export async function POST(request) {
  const origin = request.headers.get('origin') || '';
  if (origin && !ALLOWED_ORIGINS.some((r) => r.test(origin))) return json({ ok: false, error: 'origin' }, 403);

  const raw = await request.text();
  if (raw.length > 20000) return json({ ok: false, error: 'too_big' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { return json({ ok: false, error: 'bad_json' }, 400); }

  if (d.website) return json({ ok: true }); // honeypot: pretend success
  if (!(Number(d.openedMs) >= 3000)) return json({ ok: false, error: 'too_fast' }, 400);

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return json({ ok: false, error: 'rate' }, 429);

  const f = {
    services: (Array.isArray(d.services) ? d.services : []).map((s) => one(s, 40)).filter((s) => SERVICES.includes(s)).slice(0, 8),
    area: one(d.area, 20),
    ort: one(d.ort, 60),
    when: one(d.when, 60),
    desc: multi(d.desc, 3000),
    name: one(d.name, 100),
    reach: one(d.reach, 150),
    cb: one(d.cb, 40),
  };
  if (!f.name || !f.reach || !f.services.length) return json({ ok: false, error: 'missing' }, 400);

  const pass = process.env.SMTP_PASS;
  if (!pass) return json({ ok: false, error: 'not_configured' }, 503);
  const user = process.env.SMTP_USER || 'info@area-galabau.de';
  const to = process.env.INQUIRY_TO || user;

  const text = [
    'Neue Anfrage über die Website (area-galabau.de)',
    '',
    `Leistungen: ${f.services.join(', ')}`,
    `Fläche: ca. ${f.area || '–'}`,
    `Ort: ${f.ort || '–'}`,
    `Zeitraum: ${f.when || '–'}`,
    f.desc ? `\nBeschreibung:\n${f.desc}\n` : '',
    `Name: ${f.name}`,
    `Kontakt: ${f.reach}`,
    `Beste Zeit für einen Rückruf: ${f.cb || '–'}`,
    '',
    isMail(f.reach) ? '→ „Antworten“ schreibt direkt an den Kunden.' : '→ Der Kunde hat eine Telefonnummer angegeben – bitte zurückrufen.',
    `Gesendet am ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}`,
  ].join('\n');

  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ionos.de',
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      requireTLS: true,
      auth: { user, pass },
    });
    await transport.sendMail({
      from: { name: 'AREA Galabau Website', address: user },
      to,
      replyTo: isMail(f.reach) ? { name: f.name, address: f.reach } : undefined,
      subject: `Anfrage: ${f.services.join(', ')} – ${f.name}${f.ort ? ` (${f.ort})` : ''}`.slice(0, 180),
      text,
    });
  } catch (e) {
    console.error('inquiry mail failed', e.code || '', e.responseCode || '', e.message);
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  return json({ ok: true });
}
