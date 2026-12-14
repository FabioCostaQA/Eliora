// Gera vercel.json com cabecalhos de seguranca. Rode depois de cada mudanca no index.html ou numa demo:  node gen-security.js
// O site principal e cada demo em demos/<nome>/ recebem a sua propria politica (CSP), com o hash dos scripts de cada pagina.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const hashes = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => "'sha256-" + crypto.createHash('sha256').update(m[1]).digest('base64') + "'");
const csp = (scriptSrc) => [
  "default-src 'none'",
  "script-src " + scriptSrc,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "upgrade-insecure-requests"
].join('; ');
const common = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' }
];
const site = hashes(fs.readFileSync('index.html', 'utf8'));
const rules = [{ source: '/((?!demos/).*)', headers: [{ key: 'Content-Security-Policy', value: csp(site.join(' ')) }, ...common] }];
/* demos: cada pasta demos/<nome>/ com index.html (e outras paginas .html, se houver) */
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : (e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
const demos = fs.existsSync('demos') ? fs.readdirSync('demos', { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name) : [];
demos.forEach((name) => {
  const h = [...new Set(walk(path.join('demos', name)).flatMap(f => hashes(fs.readFileSync(f, 'utf8'))))];
  rules.push({ source: '/demos/' + name + '/(.*)', headers: [{ key: 'Content-Security-Policy', value: csp(["'self'"].concat(h).join(' ')) }, ...common] });
});
fs.writeFileSync('vercel.json', JSON.stringify({ headers: rules }, null, 2) + '\n');
console.log('vercel.json ok,', site.length, 'script hash(es) no site,', demos.length, 'demo(s)');
