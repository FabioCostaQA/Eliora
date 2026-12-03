// Formulario de contato: recebe nome, contato e mensagem e envia por e-mail para a Eliora.
// Configure no Vercel (projeto eliora > Settings > Environment Variables, marcando Production E Preview)
// UMA das opcoes (depois de salvar, e preciso um novo deploy para valer):
//   SMTP (Umbler): SMTP_PASS = senha da caixa (SMTP_USER opcional, padrao contato@eliorahub.space)
//                  (SMTP_HOST padrao smtp.umbler.com, SMTP_PORT padrao 587 com STARTTLS)
//   Resend: RESEND_API_KEY (e MAIL_FROM com um dominio verificado no Resend)
// Opcionais: CONTACT_TO (padrao contato@eliorahub.space), MAIL_FROM (padrao = SMTP_USER)
const TO = process.env.CONTACT_TO || 'contato@eliorahub.space';
const SMTP_USER = (process.env.SMTP_USER || 'contato@eliorahub.space').trim(); // padrao: a propria caixa da Eliora
const LIMITS = { name: 120, contact: 160, message: 4000 };
const hits = new Map(); // limite por IP (por instancia do servidor)
let recent = []; // limite geral, somando todos os IPs (por instancia)
const ALLOWED_HOSTS = ['eliorahub.space', 'www.eliorahub.space'];

const clean = (v, max) => String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, max);
const oneLine = (v) => v.replace(/[\n\t]+/g, ' ');
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  if (hits.size > 5000) hits.clear(); // evita que a memoria cresca sem fim
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  recent = recent.filter((t) => now - t < win); recent.push(now);
  return list.length > 5 || recent.length > 30;
}

// Aceita so envios feitos a partir do proprio site (bloqueia robos e outros sites postando aqui)
function sameSite(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  const fetchSite = req.headers['sec-fetch-site'];
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return false;
  const src = req.headers.origin || req.headers.referer;
  if (!src) return false;
  let h; try { h = new URL(src).host.toLowerCase(); } catch (e) { return false; }
  return h === host || ALLOWED_HOSTS.includes(h);
}

async function sendResend({ from, subject, text, html, replyTo }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [TO], subject, text, html, reply_to: replyTo || undefined })
  });
  if (!r.ok) throw new Error('resend ' + r.status + ' ' + (await r.text()).slice(0, 200));
}

function smtpTransport() {
  const nodemailer = require('nodemailer');
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: (process.env.SMTP_HOST || 'smtp.umbler.com').trim(), port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000
  });
}

// Resumo seguro do erro (sem senha), so para o log do Vercel: codigo, comando SMTP e resposta do servidor
const errInfo = (e) => ({ code: (e && (e.code || e.responseCode)) || 'unknown', command: e && e.command, response: e && String(e.response || e.message || '').slice(0, 160) });

async function sendSmtp({ from, subject, text, html, replyTo }) {
  const t = smtpTransport();
  await t.sendMail({ from, to: TO, subject, text, html, replyTo: replyTo || undefined });
}

module.exports = async (req, res) => {
  const wantsJson = /json/.test(req.headers['content-type'] || '') || /json/.test(req.headers.accept || '');
  const reply = (code, ok, error) => {
    if (wantsJson) return res.status(code).json(ok ? { ok: true } : { ok: false, error });
    res.statusCode = 303; res.setHeader('Location', '/?contato=' + (ok ? 'ok' : 'erro') + '#contato'); res.end();
  };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'method' }); }

  if (!sameSite(req)) return reply(403, false, 'origin');

  const b = req.body && typeof req.body === 'object' ? req.body : {};
  if (clean(b.website, 200)) return reply(200, true); // honeypot: robo preencheu o campo escondido
  const name = oneLine(clean(b.name, LIMITS.name));
  const contact = oneLine(clean(b.contact, LIMITS.contact));
  const message = clean(b.message, LIMITS.message);
  if (!name || !contact || message.length < 5) return reply(400, false, 'fields');

  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  if (limited(ip)) return reply(429, false, 'rate');

  const useResend = !!process.env.RESEND_API_KEY;
  const useSmtp = !!process.env.SMTP_PASS;
  if (!useResend && !useSmtp) { console.error('contact: no mail provider configured'); return reply(503, false, 'config'); }

  const isEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact);
  const from = 'Site Eliora <' + (process.env.MAIL_FROM || (process.env.RESEND_API_KEY ? 'onboarding@resend.dev' : SMTP_USER)) + '>';
  const subject = 'Novo contato pelo site: ' + name;
  const text = 'Nome: ' + name + '\nContato: ' + contact + '\n\n' + message + '\n\n-- enviado pelo formulario do site';
  const html = '<p><b>Nome:</b> ' + esc(name) + '<br><b>Contato:</b> ' + esc(contact) + '</p><p style="white-space:pre-wrap">' + esc(message) + '</p><p style="color:#888">Enviado pelo formulário do site</p>';
  try {
    await (useResend ? sendResend : sendSmtp)({ from, subject, text, html, replyTo: isEmail ? contact : '' });
    return reply(200, true);
  } catch (e) {
    const info = errInfo(e);
    console.error('contact: send failed', JSON.stringify(info));
    return reply(502, false, 'send');
  }
};
