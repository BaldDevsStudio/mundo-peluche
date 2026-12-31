#!/usr/bin/env node
// Convierte esculturas de peluche.js en .glb para Godot, Blender o Unity.
//   node a-glb.mjs figuras.mjs carpeta_salida      (córrelo en una carpeta que tenga peluche.js y three instalado)
// figuras.mjs exporta un objeto: export default (K) => ({ cabeza: K.esculpir([...]), piso: K.terreno({...}) })
// Cada .glb lleva color por vértice (COLOR_0, lineal) y en TEXCOORD_0: x = oclusión, y = largo del pelo.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const aqui = f => pathToFileURL(path.resolve(f)).href;
function glb(base) {
  const g = base.geometria, A = g.attributes, idx = new Uint32Array(g.index.array), v = [], bv = [], ac = []; let n = 0;
  const mete = (arr, target) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); bv.push({ buffer: 0, byteOffset: n, byteLength: b.length, target }); v.push(b); n += b.length; return bv.length - 1; };
  const acc = (arr, type, count, extra = {}) => { ac.push({ bufferView: mete(arr, type === 'SCALAR' ? 34963 : 34962), componentType: type === 'SCALAR' ? 5125 : 5126, count, type, ...extra }); return ac.length - 1; };
  const c = A.position.count, P = A.position.array, min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { min[i % 3] = Math.min(min[i % 3], P[i]); max[i % 3] = Math.max(max[i % 3], P[i]); }
  const attributes = { POSITION: acc(new Float32Array(P), 'VEC3', c, { min, max }), NORMAL: acc(new Float32Array(A.normal.array), 'VEC3', c), COLOR_0: acc(new Float32Array(A.color.array), 'VEC3', c), TEXCOORD_0: acc(new Float32Array(A.aExtra.array), 'VEC2', c) }, indices = acc(idx, 'SCALAR', idx.length);
  const j = { asset: { version: '2.0', generator: 'mundo-peluche' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: base.nombre ?? 'forma' }], materials: [{ pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 } }], meshes: [{ name: base.nombre ?? 'forma', primitives: [{ attributes, indices, material: 0 }] }], accessors: ac, bufferViews: bv, buffers: [{ byteLength: n }] };
  let J = Buffer.from(JSON.stringify(j)); J = Buffer.concat([J, Buffer.alloc((4 - J.length % 4) % 4, 32)]); const B = Buffer.concat(v), h = Buffer.alloc(12), hj = Buffer.alloc(8), hb = Buffer.alloc(8);
  h.writeUInt32LE(0x46546C67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + J.length + B.length, 8); hj.writeUInt32LE(J.length, 0); hj.writeUInt32LE(0x4E4F534A, 4); hb.writeUInt32LE(B.length, 0); hb.writeUInt32LE(0x004E4942, 4);
  return Buffer.concat([h, hj, J, hb, B]);
}
const [, , figs, sal = '.'] = process.argv;
if (!figs || !fs.existsSync('peluche.js')) { console.error('uso: node a-glb.mjs figuras.mjs carpeta_salida  (en una carpeta con peluche.js y «npm i three@0.180.0»)'); process.exit(1); }
const K = await import(aqui('peluche.js')), formas = (await import(aqui(figs))).default(K); fs.mkdirSync(sal, { recursive: true });
for (const [n, b] of Object.entries(formas)) { b.nombre = n; const d = glb(b); fs.writeFileSync(path.join(sal, n + '.glb'), d); console.log(`${n}.glb  ${(d.length / 1024).toFixed(0)} KB  ${b.geometria.index.count / 3} triángulos`); }
