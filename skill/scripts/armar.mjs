#!/usr/bin/env node
// Junta un juego hecho en varios archivos .js en un solo .html que se abre en cualquier lado.
//   node armar.mjs juego.html salida.html [--three 0.180.0]
// Los .js locales se meten tal cual (legibles, sin minificar); three.js se queda en el CDN.
import fs from 'node:fs'; import path from 'node:path';
const [, , entrada, salida, ...op] = process.argv, V = op[op.indexOf('--three') + 1 || -1] ?? '0.180.0';
if (!entrada || !salida) { console.error('uso: node armar.mjs juego.html salida.html [--three 0.180.0]'); process.exit(1); }
const dir = path.dirname(path.resolve(entrada)), fuera = new Set(), hechos = new Map(), partes = [];
const alias = s => s.replace(/\bas\b/g, ':').replace(/\s+/g, ' ').trim();
function modulo(archivo, principal) {
  const ruta = path.resolve(archivo); if (hechos.has(ruta)) return hechos.get(ruta);
  const id = 'M_' + path.basename(ruta).replace(/\.m?js$/, '').replace(/\W/g, '_'); hechos.set(ruta, id);
  let c = fs.readFileSync(ruta, 'utf8'); const salen = [];
  c = c.replace(/^import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"];?[ \t]*$/gm, (todo, que, de) => {
    if (!de.startsWith('.')) { fuera.add(todo.trim().replace(/;?$/, ';')); return ''; }
    const m = modulo(path.join(path.dirname(ruta), de)); que = que.trim();
    return que.startsWith('*') ? `const ${que.split(/\s+as\s+/)[1]} = ${m};` : `const ${alias(que)} = ${m};`;
  });
  c = c.replace(/^export\s+(async\s+function\*?|function\*?|const|let|class)\s+([\w$]+)/gm, (_, t, n) => (salen.push(n), `${t} ${n}`)).replace(/^export\s*\{([^}]*)\};?[ \t]*$/gm, (_, l) => { l.split(',').forEach(x => x.trim() && salen.push(alias(x).split(' : ').reverse().join(': '))); return ''; });
  if (/^export\s/m.test(c)) throw new Error(`${archivo}: solo sé juntar «export function/const/let/class» y «export { … }»`);
  if (/<\/script/i.test(c)) throw new Error(`${archivo}: trae «</script» dentro del código; pártelo en dos textos`);
  const t = `/* ════════ ${path.basename(ruta)} ════════ */\n`;
  partes.push(principal ? t + c.trim() : `${t}const ${id} = (() => {\n${c.trim()}\nreturn { ${salen.join(', ')} };\n})();`); return id;
}
let html = fs.readFileSync(entrada, 'utf8'), n = 0;
html = html.replace(/<script\s+type="module"\s+src="([^"]+)"\s*><\/script>/, (_, src) => { n++; modulo(path.join(dir, src), true); return () => ''; }).replace('() => \'\'', '<!--JUEGO-->');
if (!n) { console.error('No encontré <script type="module" src="./algo.js"></script> en ' + entrada); process.exit(1); }
const mapa = JSON.stringify({ imports: { three: `https://cdn.jsdelivr.net/npm/three@${V}/build/three.module.min.js`, 'three/addons/': `https://cdn.jsdelivr.net/npm/three@${V}/examples/jsm/` } });
html = html.replace(/<script\s+type="importmap">[\s\S]*?<\/script>\s*/, '');
const codigo = `<script type="importmap">${mapa}</script>\n<script type="module">\n${[...fuera].join('\n')}\n\n${partes.join('\n\n')}\n</script>`;
html = html.split('<!--JUEGO-->').join('\u0000').replace('\u0000', () => codigo);
fs.writeFileSync(salida, html); console.log(`${salida}: ${(html.length / 1024).toFixed(0)} KB, ${hechos.size} archivos juntos, three ${V}`);
