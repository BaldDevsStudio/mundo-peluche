#!/usr/bin/env node
// Toma una foto de la página del juego en un navegador sin ventana y avisa de errores.
//   node foto.mjs juego.html foto.png [ancho=412] [alto=860] [dpr=2] [consulta="foto&n=1"] [js="…"]
// Necesita Playwright con Chrome y, si no hay internet para el navegador, three en node_modules (npm i three@0.180.0).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const [,, pagina, salida = 'foto.png', ...resto] = process.argv; if (!pagina) { console.error('uso: node foto.mjs juego.html foto.png [ancho=412] [alto=860] [dpr=2] [consulta="foto&n=1"] [js="…"]'); process.exit(1); }
const op = { ancho: 412, alto: 860, dpr: 2, consulta: 'foto&n=1', js: '' }; for (const r of resto) { const i = r.indexOf('='); op[r.slice(0, i)] = r.slice(i + 1); }
function traer(n) { const d = [process.cwd(), import.meta.dirname]; try { d.push(execSync('npm root -g', { encoding: 'utf8' }).trim()); } catch { } d.push('/opt/npm-tools/node_modules'); for (const k of d) for (const p of [k, path.dirname(k)]) try { return createRequire(path.join(p, 'x.js'))(n); } catch { } return null; }
const pw = traer('playwright') ?? traer('playwright-core'); if (!pw) { console.error('Falta Playwright: npm i playwright'); process.exit(1); }
const raiz = path.dirname(path.resolve(pagina)), T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(raiz)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium'].find(c => c && fs.existsSync(c));
const nav = await pw.chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-background-networking', '--disable-component-update', '--disable-sync'] });
const p = await nav.newPage({ viewport: { width: +op.ancho, height: +op.alto }, deviceScaleFactor: +op.dpr }); let mal = 0;
await p.route(/cdn\.jsdelivr\.net\/npm\/three@/, async r => { // el CDN sale del disco si three está instalado
  const rel = r.request().url().split(/three@[^/]+\//)[1].split('?')[0]; for (const d of [raiz, process.cwd()]) { const f = path.join(d, 'node_modules/three', rel); if (fs.existsSync(f)) return r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) }); }
  return r.continue();
});
p.on('pageerror', e => { mal++; console.log('ERROR', e.message.slice(0, 900)); });
p.on('console', m => { const t = m.text(); if (/error|warning/.test(m.type()) && !/GPU stall|fonts\.g|favicon|404|ERR_/.test(t)) { if (m.type() === 'error') mal++; console.log('·', m.type(), t.slice(0, 900)); } });
p.on('requestfailed', r => { if (/three@/.test(r.url())) { mal++; console.log('No cargó three.js:', r.url(), '→ corre «npm i three@0.180.0» junto a la página'); } });
await p.goto(`http://127.0.0.1:${srv.address().port}/${encodeURIComponent(path.basename(pagina))}?${op.consulta}`);
await p.waitForFunction('window.listo', null, { timeout: 150000 }).catch(() => { mal++; console.log('La página nunca puso window.listo'); });
console.log(await p.evaluate('window.listo')); if (op.js) console.log(await p.evaluate(op.js));
await p.screenshot({ path: salida, timeout: 120000 }); await nav.close(); srv.close(); console.log(mal ? `${mal} problema(s)` : 'sin errores', '→', salida); process.exit(mal ? 1 : 0);
