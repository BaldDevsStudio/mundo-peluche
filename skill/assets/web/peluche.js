// peluche.js · mundo de peluche en tiempo real para three.js (WebGL2)
// Pelo, musgo, felpa, melena y pétalos hechos con briznas instanciadas + piel pintada debajo.
// Todo se arma por código: no necesita modelos, texturas ni imágenes.
import * as THREE from 'three';

/* ═════════════ 1. AZAR Y RUIDO ═════════════ */
export function azar(s = 1) {
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function h3(x, y, z) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
/** Ruido suave de −1 a 1 */
export function ruido(x, y = 0, z = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t;
  return 2 * L(
    L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
    L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) - 1;
}
export const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mez = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lin = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

/* ═════════════ 2. FORMAS: esculpir, lomas, terreno, deMalla ═════════════ */
function girar(rot) { // euler en grados → matriz inversa
  if (!rot) return null;
  const g = Math.PI / 180, e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rot[0] * g, rot[1] * g, rot[2] * g)).elements;
  return [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]];
}
const FORMAS = {
  esfera({ c: [a, b, c], r }) { return [(x, y, z) => Math.hypot(x - a, y - b, z - c) - r, [a - r, b - r, c - r, a + r, b + r, c + r]]; },
  elipsoide({ c: [a, b, c], r: [rx, ry, rz], rot }) {
    const M = girar(rot), R = Math.max(rx, ry, rz), e = M ? [R, R, R] : [rx, ry, rz];
    return [(x, y, z) => {
      x -= a; y -= b; z -= c;
      if (M) { const X = M[0] * x + M[1] * y + M[2] * z, Y = M[3] * x + M[4] * y + M[5] * z; z = M[6] * x + M[7] * y + M[8] * z; x = X; y = Y; }
      const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
      return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
    }, [a - e[0], b - e[1], c - e[2], a + e[0], b + e[1], c + e[2]]];
  },
  capsula(p) { // de a (radio ra) a b (radio rb)
    const [ax, ay, az] = p.a, [bx, by, bz] = p.b, ra = p.ra ?? p.r, rb = p.rb ?? p.r, R = Math.max(ra, rb);
    const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2;
    return [(x, y, z) => {
      const px = x - ax, py = y - ay, pz = z - az, Y = px * dx + py * dy + pz * dz, Z = Y - l2;
      const qx = px * l2 - dx * Y, qy = py * l2 - dy * Y, qz = pz * l2 - dz * Y, x2 = qx * qx + qy * qy + qz * qz;
      const y2 = Y * Y * l2, z2 = Z * Z * l2, k = Math.sign(rr) * rr * rr * x2;
      if (Math.sign(Z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - rb;
      if (Math.sign(Y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - ra;
      return (Math.sqrt(x2 * a2 * il2) + Y * rr) * il2 - ra;
    }, [Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.min(az, bz) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R, Math.max(az, bz) + R]];
  },
  caja({ c: [a, b, c], m: [hx, hy, hz], r = .2, rot }) { // m = medias medidas, r = redondeo
    const M = girar(rot), R = Math.hypot(hx, hy, hz), e = M ? [R, R, R] : [hx, hy, hz];
    return [(x, y, z) => {
      x -= a; y -= b; z -= c;
      if (M) { const X = M[0] * x + M[1] * y + M[2] * z, Y = M[3] * x + M[4] * y + M[5] * z; z = M[6] * x + M[7] * y + M[8] * z; x = X; y = Y; }
      const qx = Math.abs(x) - hx + r, qy = Math.abs(y) - hy + r, qz = Math.abs(z) - hz + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
    }, [a - e[0], b - e[1], c - e[2], a + e[0], b + e[1], c + e[2]]];
  },
};

/**
 * Funde una lista de piezas en una sola figura lisa.
 * Pieza: { f:'esfera'|'elipsoide'|'capsula'|'caja', …medidas, color:'#hex'|['#abajo','#arriba'],
 *          largo:1 (multiplica el largo del pelo ahí; 0 = pelón), k: suavidad propia, resta:true, peso:1 }
 */
export function esculpir(piezas, { suavidad = .3, paso = .15, tono = null, mezclaColor = .35, relieve = null, oclusores = [], alcanceAO = 1 } = {}) {
  const F = piezas.map(p => {
    const [d, caja] = FORMAS[p.f](p), cs = [].concat(p.color ?? '#ffffff').map(lin);
    return { d, caja, k: p.k ?? suavidad, resta: !!p.resta, c0: cs[0], c1: cs[1] ?? cs[0], largo: p.largo ?? 1, peso: p.peso ?? 1 };
  });
  const suma = F.filter(f => !f.resta), quita = F.filter(f => f.resta);
  const distancia = (x, y, z) => {
    let d = 1e9;
    for (const f of suma) d = smin(d, f.d(x, y, z), f.k);
    for (const f of quita) d = -smin(-d, f.d(x, y, z), f.k);
    if (relieve && Math.abs(d) < relieve[0] * 4 + paso * 3) d -= relieve[0] * ruido(x * relieve[1], y * relieve[1], z * relieve[1]);
    return d;
  };
  const ds = new Float32Array(suma.length);
  const tinta = (o, x, y, z) => { // color y largo según qué pieza queda más cerca
    let W = 0, r = 0, g = 0, b = 0, l = 0, m = 1e9;
    for (let i = 0; i < suma.length; i++) { ds[i] = suma[i].d(x, y, z); if (ds[i] < m) m = ds[i]; }
    for (let i = 0; i < suma.length; i++) {
      const f = suma[i], w = f.peso * Math.exp(-(ds[i] - m) / mezclaColor), t = suave(.05, .95, (y - f.caja[1]) / (f.caja[4] - f.caja[1]));
      W += w; r += w * mez(f.c0[0], f.c1[0], t); g += w * mez(f.c0[1], f.c1[1], t); b += w * mez(f.c0[2], f.c1[2], t); l += w * f.largo;
    }
    o.r = r / W; o.g = g / W; o.b = b / W; o.largo = l / W;
  };
  const C = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const f of suma) for (let i = 0; i < 3; i++) { C[i] = Math.min(C[i], f.caja[i]); C[i + 3] = Math.max(C[i + 3], f.caja[i + 3]); }
  const mg = paso * 2.5 + (relieve ? relieve[0] : 0) + suavidad * .25;
  const geometria = redDeSuperficie(distancia, C.map((v, i) => i < 3 ? v - mg : v + mg), paso, suavidad);
  acabado(geometria, distancia, tinta, tono, oclusores, alcanceAO);
  return { geometria, distancia, caja: C };
}

function gradiente(f, x, y, z, e, o) {
  const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
  const nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d, l = Math.hypot(nx, ny, nz) || 1;
  o[0] = nx / l; o[1] = ny / l; o[2] = nz / l;
}

function redDeSuperficie(f, C, h, sua) { // «surface nets», saltando los bloques vacíos
  const nx = Math.ceil((C[3] - C[0]) / h) + 1, ny = Math.ceil((C[4] - C[1]) / h) + 1, nz = Math.ceil((C[5] - C[2]) / h) + 1;
  if (nx * ny * nz > 6e6) throw new Error(`esculpir: ${nx}×${ny}×${nz} celdas; sube «paso» (ahora ${h})`);
  const V = new Float32Array(nx * ny * nz), B = 4, lejos = h * B * 1.4 + sua;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d0 = f(C[0] + (i + B / 2) * h, C[1] + (j + B / 2) * h, C[2] + (k + B / 2) * h), salta = Math.abs(d0) > lejos;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++)
      V[a + nx * (b + ny * c)] = salta ? d0 : f(C[0] + a * h, C[1] + b * h, C[2] + c * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], ind = [], v = new Float32Array(8);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let q = 0; q < 8; q++) { v[q] = V[i + (q & 1) + nx * (j + (q >> 1 & 1) + ny * (k + (q >> 2)))]; if (v[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) {
      const t = v[a] / (v[a] - v[b]); n++;
      x += mez(a & 1, b & 1, t); y += mez(a >> 1 & 1, b >> 1 & 1, t); z += mez(a >> 2, b >> 2, t);
    }
    id[i + nx * (j + ny * k)] = pos.length / 3;
    pos.push(C[0] + (i + x / n) * h, C[1] + (j + y / n) * h, C[2] + (k + z / n) * h);
  }
  const S = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + nx * (j + ny * k), a = V[o] < 0;
    for (let e = 0; e < 3; e++) {
      if (a === (V[o + S[e]] < 0)) continue;
      const u = S[(e + 1) % 3], w = S[(e + 2) % 3], q0 = id[o], q1 = id[o - u], q2 = id[o - u - w], q3 = id[o - w];
      if (a) ind.push(q0, q1, q2, q0, q2, q3); else ind.push(q0, q2, q1, q0, q3, q2);
    }
  }
  const g = new THREE.BufferGeometry(), P = new Float32Array(pos), G = [0, 0, 0];
  for (let q = 0; q < P.length; q += 3) for (let it = 0; it < 2; it++) { // pegar cada vértice a la superficie exacta
    const d = lim(f(P[q], P[q + 1], P[q + 2]), -h, h); gradiente(f, P[q], P[q + 1], P[q + 2], h * .4, G);
    P[q] -= G[0] * d; P[q + 1] -= G[1] * d; P[q + 2] -= G[2] * d;
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(ind);
  return g;
}

function acabado(geo, f, tinta, tono, oclusores, alcance) { // normales, color, oclusión y largo por vértice
  const P = geo.attributes.position.array, n = P.length / 3, N = new Float32Array(n * 3), T = new Float32Array(n * 3), X = new Float32Array(n * 2);
  const G = [0, 0, 0], o = { r: 1, g: 1, b: 1, largo: 1 }, hs = [.12, .3, .6, 1.1];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    gradiente(f, x, y, z, .03 * alcance + .01, G); N.set(G, i * 3);
    let oc = 0;
    for (const h0 of hs) {
      const h = h0 * alcance, a = x + G[0] * h, b = y + G[1] * h, c = z + G[2] * h; let d = f(a, b, c);
      for (const q of oclusores) d = Math.min(d, q(a, b, c));
      oc += lim(1 - d / h) / hs.length;
    }
    o.largo = 1; tinta(o, x, y, z); if (tono) tono(o, x, y, z, G);
    T[i * 3] = o.r; T[i * 3 + 1] = o.g; T[i * 3 + 2] = o.b; X[i * 2] = lim(1 - oc * 1.15); X[i * 2 + 1] = o.largo;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.BufferAttribute(T, 3));
  geo.setAttribute('aExtra', new THREE.BufferAttribute(X, 2)); // x = oclusión, y = largo
  geo.computeBoundingSphere(); geo.computeBoundingBox();
}

/**
 * Lomas acolchadas: domos que se juntan con un pliegue suave, cada uno con su color.
 * loma: { x, z, r, h, color:'#hex'|['#abajo','#arriba'], rz: radio en z, giro: grados, forma:.75 (menor = más cuadrada) }
 * vetas mezcla el color de abajo y el de arriba en manchones grandes; manchas aclara y oscurece en chico
 */
export function lomas(lista, { suelo = -1, color = '#7a3fb0', pliegue = .5, relieve = .12, manchas = .16, vetas = .45 } = {}) {
  const L = lista.map(l => { const a = (l.giro ?? 0) * Math.PI / 180, cs = [].concat(l.color).map(lin); return { ...l, c: Math.cos(a), s: Math.sin(a), rz: l.rz ?? l.r, forma: l.forma ?? .75, c0: cs[0], c1: cs[1] ?? cs[0] }; });
  const base = lin(color);
  const alto = (l, x, z) => {
    const X = x - l.x, Z = z - l.z, a = (X * l.c + Z * l.s) / l.r, b = (Z * l.c - X * l.s) / l.rz, d = a * a + b * b;
    return d < 1 ? l.h * Math.pow(1 - d, l.forma) * (1 + relieve * ruido(x * .4 + l.x, 1, z * .4)) : -1e3;
  };
  const altura = (x, z) => {
    let h = suelo + relieve * 2 * ruido(x * .25, 0, z * .25);
    for (const l of L) { const a = alto(l, x, z); if (a > -999) h = -smin(-h, -a, pliegue); }
    return h;
  };
  const tinta = (o, x, y, z) => {
    let W = 1e-3, r = W * base[0], g = W * base[1], b = W * base[2]; const ve = vetas * (.7 * ruido(x * .17, 3, z * .17) + .3 * ruido(x * .5, 9, z * .5));
    for (const l of L) {
      const h = alto(l, x, z); if (h < -999) continue;
      const w = Math.exp((h - y) * 5), t = suave(.08, .98, (h - suelo) / (l.h - suelo) + ve);
      W += w; r += w * mez(l.c0[0], l.c1[0], t); g += w * mez(l.c0[1], l.c1[1], t); b += w * mez(l.c0[2], l.c1[2], t);
    }
    const m = (1 + manchas * ruido(x * .5, y * .5, z * .5)) / W; o.r = r * m; o.g = g * m; o.b = b * m;
  };
  return { altura, tinta };
}

/** Terreno por alturas: altura(x,z) y tinta(o,x,y,z) → o.r/g/b lineales y o.largo. Se combina con lomas(). */
export function terreno({ ancho = 40, fondo = 40, centro = [0, 0], paso = .3, altura, tinta, tono = null, oclusores = [], alcanceAO = 1.4 }) {
  const nx = Math.round(ancho / paso), nz = Math.round(fondo / paso), pos = new Float32Array((nx + 1) * (nz + 1) * 3), ind = [];
  for (let k = 0, q = 0; k <= nz; k++) for (let i = 0; i <= nx; i++, q += 3) {
    const x = centro[0] + (i / nx - .5) * ancho, z = centro[1] + (k / nz - .5) * fondo;
    pos[q] = x; pos[q + 1] = altura(x, z); pos[q + 2] = z;
    if (i < nx && k < nz) { const a = k * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; (i + k) & 1 ? ind.push(a, c, b, b, c, d) : ind.push(a, d, b, a, c, d); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ind);
  const f = (x, y, z) => { const e = .06, h = altura(x, z), a = (altura(x + e, z) - h) / e, b = (altura(x, z + e) - h) / e; return (y - h) / Math.sqrt(1 + a * a + b * b); };
  acabado(g, f, tinta ?? (() => { }), tono, oclusores, alcanceAO);
  return { geometria: g, distancia: f, altura };
}

/**
 * Prepara un Mesh o BufferGeometry cualquiera (un GLB de Blender, una primitiva) para pelar().
 * El color sale, en este orden, de: color por vértice, textura del material (map), color del material, op.color.
 */
export function deMalla(x, { color, largo = 1, tono = null, textura } = {}) {
  const G = x.isMesh ? x.geometry : x, mt = x.isMesh ? [].concat(x.material)[0] : null, A = G.attributes, n = A.position.count, g = new THREE.BufferGeometry();
  const plano = (at, k, T = Float32Array) => { const d = new T(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) d[i * k + j] = at.getComponent(i, j); return new THREE.BufferAttribute(d, k); };
  g.setAttribute('position', plano(A.position, 3)); if (A.normal) g.setAttribute('normal', plano(A.normal, 3));
  if (A.skinIndex) { g.setAttribute('skinIndex', plano(A.skinIndex, 4, Uint16Array)); g.setAttribute('skinWeight', plano(A.skinWeight, 4)); }
  g.setIndex(G.index ? [...G.index.array] : [...Array(n).keys()]); if (!A.normal) g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal, X = new Float32Array(n * 2), T = new Float32Array(n * 3), base = lin(color ?? mt?.color ?? '#e0506a'), o = {}, V = [0, 0, 0], c = new THREE.Color(); textura ??= color ? null : mt?.map; let px = null;
  if (!A.color && textura?.image && A.uv) { const im = textura.image, w = Math.min(512, im.width), h = Math.min(512, im.height), k = document.createElement('canvas'); k.width = w; k.height = h; const q = k.getContext('2d'); q.drawImage(im, 0, 0, w, h); px = { d: q.getImageData(0, 0, w, h).data, w, h, y: textura.flipY }; }
  const aro = v => v - Math.floor(v);
  for (let i = 0; i < n; i++) {
    [o.r, o.g, o.b] = base; o.largo = largo;
    if (A.color) { o.r = A.color.getX(i); o.g = A.color.getY(i); o.b = A.color.getZ(i); }
    else if (px) { const u = aro(A.uv.getX(i)) * (px.w - 1) | 0, v = aro(px.y ? 1 - A.uv.getY(i) : A.uv.getY(i)) * (px.h - 1) | 0, q = (v * px.w + u) * 4; c.setRGB(px.d[q] / 255, px.d[q + 1] / 255, px.d[q + 2] / 255, THREE.SRGBColorSpace); o.r *= c.r; o.g *= c.g; o.b *= c.b; }
    if (tono) { V[0] = N.getX(i); V[1] = N.getY(i); V[2] = N.getZ(i); tono(o, P.getX(i), P.getY(i), P.getZ(i), V); }
    T.set([o.r, o.g, o.b], i * 3); X[i * 2] = 1; X[i * 2 + 1] = o.largo;
  }
  g.setAttribute('color', new THREE.BufferAttribute(T, 3)); g.setAttribute('aExtra', new THREE.BufferAttribute(X, 2)); g.computeBoundingSphere(); g.computeBoundingBox();
  return { geometria: g, distancia: () => 1e9 };
}

/* ═════════════ 3. PELO ═════════════ */
// largo y ancho en unidades del mundo, densidad en pelos por unidad²; «escala» los ajusta juntos.
export const FIBRAS = {
  pasto:  { largo: .50, ancho: .032, densidad: 62,  seg: 3, caos: .42, caida: .35, variar: .45, sueltos: .03, mechon: .28, escMechon: 1.3, punta: .36, raiz: .40 },
  musgo:  { largo: .20, ancho: .020, densidad: 260, seg: 2, caos: 1.0, caida: .05, variar: .50, sueltos: .02, mechon: .20, escMechon: 2.5, punta: .22, raiz: .34 },
  felpa:  { largo: .17, ancho: .018, densidad: 300, seg: 1, caos: .75, caida: .15, variar: .40, sueltos: .02, mechon: .25, escMechon: 2.2, punta: .32, raiz: .52 },
  melena: { largo: .95, ancho: .024, densidad: 115, seg: 4, caos: .35, caida: .95, variar: .50, sueltos: .06, mechon: .55, escMechon: 1.1, punta: .42, raiz: .40 },
  petalo: { largo: .46, ancho: .15,  densidad: 78,  seg: 5, caos: .42, caida: .50, variar: .35, sueltos: 0,   mechon: .10, escMechon: 1.0, punta: .30, raiz: .50, petalo: 1 },
};

function plantilla(seg, petalo) {
  const v = [], t = [], cols = petalo ? 3 : 2, filas = petalo ? (seg > 2 ? [0, .28, .56, .8, .94] : [0, .45, .85]) : Array.from({ length: seg }, (_, i) => i / seg);
  for (const h of filas) for (let c = 0; c < cols; c++) v.push(cols === 2 ? c * 2 - 1 : c - 1, h, 0);
  v.push(0, 1, 0); const pt = v.length / 3 - 1;
  for (let i = 0; i < filas.length; i++) for (let c = 0; c < cols - 1; c++) {
    const a = i * cols + c;
    if (i < filas.length - 1) t.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols); else t.push(a, a + 1, pt);
  }
  return { v: new THREE.BufferAttribute(new Float32Array(v), 3), t };
}

let _trazos = null;
function trazos() { // pelitos pintados que se repiten: tapan los huecos entre briznas sin costar triángulos
  if (_trazos) return _trazos;
  const T = 512, c = document.createElement('canvas'); c.width = c.height = T;
  const x = c.getContext('2d'), r = azar(11); x.fillStyle = '#5a5a5a'; x.fillRect(0, 0, T, T); x.lineCap = 'round';
  for (let i = 0; i < 9000; i++) {
    const px = r() * T, py = r() * T, l = 12 + r() * 20, a = Math.PI / 2 + (r() - .5) * .95, g = Math.min(255, (i / 9000 * .55 + .1 + r() * .5) * 255) | 0;
    const dx = Math.cos(a) * l, dy = Math.sin(a) * l, cv = (r() - .5) * 8;
    x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 1 + r() * 1.7;
    for (const ox of [0, px + 24 > T ? -T : px - 24 < 0 ? T : null]) for (const oy of [0, py + 34 > T ? -T : null]) {
      if (ox === null || oy === null) continue;
      x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + dx / 2 + cv, py + oy + dy / 2, px + ox + dx, py + oy + dy); x.stroke();
    }
  }
  _trazos = new THREE.CanvasTexture(c); _trazos.wrapS = _trazos.wrapT = THREE.RepeatWrapping; _trazos.anisotropy = 4;
  return _trazos;
}

const LUCES = 4;
// La sombra se lee a mano (del primer sol con sombra): el pelo la calcula una vez por brizna y no por pixel, que es lo caro en celular
const SOMBRA_NUEVA = /sampler2DShadow/.test(THREE.ShaderChunk.shadowmap_pars_fragment); // three r182 en adelante guarda la sombra de otra forma
const GLSL_SOMBRA = /* glsl */`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
#define CON_SOMBRA
uniform highp ${SOMBRA_NUEVA ? 'sampler2DShadow' : 'sampler2D'} directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
uniform vec2 uSombra; // sesgo, radio
float toma(vec3 c){ return ${SOMBRA_NUEVA ? 'texture(directionalShadowMap[0], c)' : 'step(c.z, unpackRGBAToDepth(texture2D(directionalShadowMap[0], c.xy)))'}; }
bool dentro(vec3 c){ return c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1. && c.z < 1.; }
#endif`;
const VERT = /* glsl */`
#include <common>
#include <packing>
#include <fog_pars_vertex>
#include <skinning_pars_vertex>
${GLSL_SOMBRA}
#ifdef CON_SOMBRA
uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
varying vec3 vSc;
#endif
uniform vec3 uSolDir, uSolColor, uCielo, uSuelo, uTinta;
uniform float uTiempo, uPixel, uLargo, uAncho, uGrosor, uRalo, uRaiz, uPunta, uPetalo, uSacudida, uEnvoltura, uContraluz, uBrillo, uPeso;
uniform vec4 uViento, uPisadasCaja, uLuzPos[${LUCES}];
uniform vec3 uLuzColor[${LUCES}];
uniform sampler2D uPisadas;
varying vec3 vSol, vAmb;
#ifdef PIEL
attribute vec2 aExtra;
varying vec3 vPos, vNor; varying float vPelon;
#else
attribute vec3 aRaiz; attribute vec4 aNormal, aPeine, aTinte;
#endif
void iluminar(vec3 alb, vec3 p, vec3 n, vec3 t, vec3 v, float h, float ao){
  float dif = clamp((dot(n, uSolDir) + uEnvoltura) / (1. + uEnvoltura), 0., 1.);
  float th = dot(t, normalize(uSolDir + v));
  float esp = pow(sqrt(max(0., 1. - th*th)), 24.) * uBrillo * h * dif;
  float tras = pow(clamp(dot(-v, uSolDir), 0., 1.), 3.) * uContraluz * h;
  vSol = uSolColor * (alb * (dif + tras) + esp) * mix(ao, 1., .55);
  vAmb = alb * mix(uSuelo, uCielo, n.y*.5 + .5) * ao;
  for (int i = 0; i < ${LUCES}; i++) {
    float R = uLuzPos[i].w; if (R <= 0.) continue;
    vec3 d = uLuzPos[i].xyz - p; float q = dot(d, d), a = clamp(1. - q/(R*R), 0., 1.);
    vAmb += alb * uLuzColor[i] * (a*a / (1. + q*6./(R*R)) * clamp(dot(n, d)/sqrt(q + 1e-3)*.6 + .4, 0., 1.) * mix(.6, 1., h));
  }
}
void main(){
#ifdef PIEL
  vec3 pL = position, nL = normal, lL = vec3(0.);
#else
  vec3 pL = aRaiz, nL = aNormal.xyz, lL = aPeine.xyz * 2.;
#endif
#ifdef USE_SKINNING
  mat4 sk = bindMatrixInverse * (skinWeight.x*getBoneMatrix(skinIndex.x) + skinWeight.y*getBoneMatrix(skinIndex.y) + skinWeight.z*getBoneMatrix(skinIndex.z) + skinWeight.w*getBoneMatrix(skinIndex.w)) * bindMatrix;
  pL = (sk * vec4(pL, 1.)).xyz; nL = mat3(sk) * nL; lL = mat3(sk) * lL;
#endif
  mat3 M = mat3(modelMatrix); float esc = length(M[1]);
  vec3 raiz = (modelMatrix * vec4(pL, 1.)).xyz, N = normalize(M * nL), P = raiz, V = cameraPosition - raiz;
  float dist = length(V), L = 0., aplasta = 0.; V /= dist; vec4 pz = vec4(0.);
  if (uPisadasCaja.w > .5) { // mapa de pisadas: rg empuje, b aplastado
    vec2 dc = abs(raiz.xz - uPisadasCaja.xy);
    if (max(dc.x, dc.y) < uPisadasCaja.z*.48) { pz = texture2D(uPisadas, raiz.xz / uPisadasCaja.z); aplasta = smoothstep(0., .6, pz.b); }
  }
#ifdef PIEL
  vec3 col = color * uTinta * (1. - aplasta*.5); float pelon = max(1. - smoothstep(.03, .12, aExtra.y), uRalo);
  iluminar(mix(pow(col, vec3(1.25)) * mix(uRaiz, 1., .38), col, pelon), raiz, N, N, V, 0., aExtra.x);
  vPos = position * esc / (uAncho * 300.); vNor = normal; vPelon = pelon;
#else
  float az = aNormal.w*.5 + .5, az2 = fract(az*37.7), az3 = fract(az*113.3), h = position.y;
  L = uLargo * (aPeine.w + 1.) * esc;
  vec3 lean = M * lL / esc;
  float onda = sin(dot(raiz, uViento.xyz)*.55 - uTiempo*1.7 + sin(raiz.x*.31 + raiz.z*.23)*2.);
  lean += uViento.xyz * uViento.w * (.55 + .75*onda + .22*sin(uTiempo*(2.5 + az2*2.5) + az*40.));
  if (uPeso > 0.) { lean.y -= uPeso; lean -= N * min(0., dot(lean, N) + .85); } // el pelo largo cuelga, sin meterse en la piel
  if (uSacudida > 0.) lean += (vec3(az, az2, az3) - .5) * uSacudida * sin(uTiempo*38. + az*6.28) * 2.;
  if (aplasta > .003) { lean = mix(lean, vec3(pz.r*2. - 1., 0., pz.g*2. - 1.) * 2.4 - N * .86, aplasta); L *= 1. - aplasta*.22; }
  vec3 dirF = normalize(N + lean), p1 = N * L * .5 * (1. - aplasta*.82), p2 = dirF * L;
  P += 2.*h*(1. - h)*p1 + h*h*p2;
  vec3 T = normalize((1. - 2.*h)*p1 + h*p2 + N*1e-4);
  vec3 lado = cross(T, V); lado /= max(length(lado), 1e-3);
  float perfil = mix(1. - h*h*(.35 + .65*h), sqrt(max(0., 1. - pow(abs(h*1.06 - .5)/.56, 2.6))), uPetalo);
  P += lado * position.x * .5 * perfil * max(uAncho * uGrosor * esc * (.7 + .6*az2), uPixel * dist * .7);
  vec3 frente = cross(lado, T);
  vec3 nr = normalize(mix(N + dirF*.35 + lado*position.x*.45, lado*position.x*.95 + frente*sqrt(1. - .8*position.x*position.x)*.9 + N*.45, uPetalo));
  vec3 col = aTinte.rgb*aTinte.rgb * uTinta;
  col *= 1. - aplasta * .42;
  vec3 osc = mix(pow(col, vec3(1.55)) * uRaiz, pow(col, vec3(1.25)) * mix(uRaiz, 1., .38), uRalo), cla = mix(col*1.12, sqrt(col)*vec3(1., .96, .95), uPunta * (.35 + .9*az3*az3));
  iluminar(mix(osc, cla, mix(smoothstep(0., .95, h), smoothstep(-.1, 1., h), uPetalo)), P, nr, T, V, h, aTinte.a * mix(mix(.42, .92, uRalo), 1., smoothstep(0., .75, h)));
#endif
#ifdef CON_SOMBRA
  vec4 sc = directionalShadowMatrix[0] * vec4(raiz + N * (L*.45 + .03), 1.); vSc = sc.xyz / sc.w; vSc.z += uSombra.x;
  #ifndef PIEL
  if (dentro(vSc)) { vec2 r = (vec2(az2, az3) - .5) * uSombra.y * 3.; vSol *= .5 * (toma(vSc + vec3(r, 0.)) + toma(vSc - vec3(r.y, -r.x, 0.))); }
  #endif
#endif
  vec4 mvPosition = viewMatrix * vec4(P, 1.);
  gl_Position = projectionMatrix * mvPosition;
#ifndef PIEL
  if (dot(N, V) < -.55) gl_Position = vec4(2., 2., 2., 1.); // del otro lado: no se dibuja
#endif
  #include <fog_vertex>
}`;

const FRAG = /* glsl */`
#include <common>
#include <packing>
#include <fog_pars_fragment>
varying vec3 vSol, vAmb;
#ifdef PIEL
varying vec3 vPos, vNor; varying float vPelon; uniform sampler2D uTrazos;
${GLSL_SOMBRA}
#ifdef CON_SOMBRA
varying vec3 vSc;
#endif
float sombra(){ // cuatro tomas giradas al azar: el grano se pierde en el fieltro
#ifdef CON_SOMBRA
  if (!dentro(vSc)) return 1.; float a = 6.283 * fract(52.983 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), s = 0.;
  for (int i = 0; i < 4; i++) { float k = a + float(i) * 1.5708; s += toma(vSc + vec3(cos(k), sin(k), 0.) * uSombra.y * (.5 + .3 * float(i))); } return s * .25;
#else
  return 1.;
#endif
}
#endif
void main(){
#ifndef PIEL
  vec3 c = vAmb + vSol;
#else
  vec3 c = vAmb + vSol * sombra(), w = pow(abs(vNor), vec3(5.)); w /= w.x + w.y + w.z;
  float t = texture2D(uTrazos, vPos.zy).r*w.x + texture2D(uTrazos, vPos.xz).r*w.y + texture2D(uTrazos, vPos.xy).r*w.z;
  c *= mix(mix(.34, 1.75, t), .9 + .2*t, vPelon);
#endif
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

/** Uniformes que comparte todo el pelo de la escena (los maneja crearMundo) */
export const comunes = {
  uTiempo: { value: 0 }, uPixel: { value: .001 }, uViento: { value: new THREE.Vector4(.8, 0, .35, .12) },
  uSolDir: { value: new THREE.Vector3(.6, .5, .4).normalize() }, uSolColor: { value: new THREE.Color(1.5, 1.3, 1.1) },
  uSombra: { value: new THREE.Vector2(-.0015, .001) }, uCielo: { value: new THREE.Color(.2, .22, .5) }, uHorizonte: { value: new THREE.Color(.5, .5, .8) }, uSuelo: { value: new THREE.Color(.15, .05, .12) },
  uPisadas: { value: null }, uPisadasCaja: { value: new THREE.Vector4(0, 0, 1, 0) },
  uLuzPos: { value: Array.from({ length: LUCES }, () => new THREE.Vector4()) }, uLuzColor: { value: Array.from({ length: LUCES }, () => new THREE.Color(0, 0, 0)) },
};

function material(o, piel) {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, lights: true, fog: true, vertexColors: piel, side: piel ? THREE.FrontSide : THREE.DoubleSide, defines: piel ? { PIEL: 1 } : {},
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog, {
      uLargo: { value: o.largo }, uAncho: { value: o.ancho }, uGrosor: { value: 1 }, uRalo: { value: 0 }, uRaiz: { value: o.raiz }, uPunta: { value: o.punta }, uPetalo: { value: o.petalo ? 1 : 0 },
      uSacudida: { value: 0 }, uTinta: { value: new THREE.Color(1, 1, 1) }, uEnvoltura: { value: o.envoltura ?? .25 }, uContraluz: { value: o.contraluz ?? .55 }, uBrillo: { value: o.brillo ?? .10 }, uTrazos: { value: null }, uPeso: { value: 0 },
    }]),
  });
  Object.assign(m.uniforms, comunes); if (piel) m.uniforms.uTrazos.value = trazos();
  return m;
}

function mezclarHuesos(A, v, p, I, W, q) { // junta los huesos de los tres vértices y se queda con los 4 que más pesan
  const S = A.skinIndex, T = A.skinWeight, m = new Map();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const w = T.getComponent(v[i], j) * p[i]; if (w > 0) { const h = S.getComponent(v[i], j); m.set(h, (m.get(h) ?? 0) + w); } }
  const L = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((x, y) => x + y[1], 0) || 1; L.forEach(([h, w], j) => { I[q * 4 + j] = h; W[q * 4 + j] = w / s; });
}
const pelajes = new Set(); // lo que crearMundo ajusta cada cuadro según la distancia

/**
 * Cubre de pelo una base (de esculpir, terreno o deMalla).
 * op: { fibra:'pasto', escala:1, trozos:1 (n×n pedazos para terrenos grandes), peine:[x,y,z], peineEn(x,y,z,nx,ny,nz,out),
 *       claros:[[x,y,z,radio],…] pelo corto alrededor de ojos/nariz/boca, largoEn(x,y,z)→0..1, densidadEn(x,y,z)→0..1, semilla, esqueleto: SkinnedMesh, …cualquier valor de FIBRAS,
 *       pelo: { tamano:1, largo:1, tupidez:1 } multiplican lo de fábrica y luego se cambian en vivo con grupo.pelo({…}), reserva:1 (2 = siembra el doble para poder tupir o afinar en vivo) }
 */
export function pelar(base, op = {}) {
  const e = op.escala ?? 1, B = FIBRAS[op.fibra ?? 'pasto'], o = { ...B, ...op };
  if (op.largo === undefined) o.largo = B.largo * e; if (op.ancho === undefined) o.ancho = B.ancho * e; if (op.densidad === undefined) o.densidad = B.densidad / (e * e);
  const aj = { tamano: 1, largo: 1, tupidez: 1, ...op.pelo }, reserva = lim(Math.max(op.reserva ?? 1, aj.tupidez / aj.tamano), 1, 6);
  const g = base.geometria, A = g.attributes, P = A.position.array, N = A.normal.array, C = A.color.array, X = A.aExtra.array, I = g.index.array, r = azar(o.semilla ?? 7), nt = I.length / 3;
  // 1 · cuántos pelos le tocan a cada triángulo (reparto parejo, sin huecos ni montones)
  const cuota = new Float32Array(nt); let area = 0;
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    let s = .5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    if (o.densidadEn) s *= o.densidadEn((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3);
    area += cuota[t] = s * o.densidad * reserva;
  }
  const tope = Math.ceil(area) + 2, raiz = new Float32Array(tope * 3), nor = new Int8Array(tope * 4), pei = new Int8Array(tope * 4), tin = new Uint8Array(tope * 4), esq = o.esqueleto, hI = esq ? new Uint16Array(tope * 4) : null, hW = esq ? new Float32Array(tope * 4) : null;
  // 2 · sembrar
  const pc = o.peine ?? [0, 0, 0], tmp = [0, 0, 0], k = o.escMechon / e; let q = 0, deuda = 0;
  for (let f = 0; f < nt; f++) for (deuda += cuota[f]; deuda > 0 && q < tope; deuda--) {
    const a = I[f * 3], b = I[f * 3 + 1], c = I[f * 3 + 2]; let s = r(), t = r(); if (s + t > 1) { s = 1 - s; t = 1 - t; } const w = 1 - s - t;
    const m3 = (V, i) => V[a * 3 + i] * w + V[b * 3 + i] * s + V[c * 3 + i] * t;
    const x = m3(P, 0), y = m3(P, 1), z = m3(P, 2); let nx = m3(N, 0), ny = m3(N, 1), nz = m3(N, 2); const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let L = X[a * 2 + 1] * w + X[b * 2 + 1] * s + X[c * 2 + 1] * t; if (o.largoEn) L *= o.largoEn(x, y, z);
    if (o.claros) for (const h of o.claros) L *= suave(h[3] * .85, h[3] * 1.45, Math.hypot(x - h[0], y - h[1], z - h[2]));
    if (L < .06) continue;
    let lx = pc[0], ly = pc[1] - o.caida, lz = pc[2]; // peinado = dirección + caída + mechones + caos, pegado a la superficie
    if (o.peineEn) { tmp[0] = tmp[1] = tmp[2] = 0; o.peineEn(x, y, z, nx, ny, nz, tmp); lx += tmp[0]; ly += tmp[1]; lz += tmp[2]; }
    const m1 = ruido(x * k, y * k, z * k), m2 = ruido(x * k + 31, y * k + 7, z * k - 13), m4 = ruido(x * k - 17, y * k + 51, z * k + 5), me = o.mechon * 1.6;
    const an = r() * 6.2832, zz = r() * 2 - 1, rr = Math.sqrt(1 - zz * zz) * o.caos; lx += m1 * me + Math.cos(an) * rr; ly += m2 * me + zz * o.caos; lz += m4 * me + Math.sin(an) * rr;
    const dn = lx * nx + ly * ny + lz * nz; lx -= nx * dn; ly -= ny * dn; lz -= nz * dn;
    const ll = Math.hypot(lx, ly, lz); if (ll > 1.9) { const j = 1.9 / ll; lx *= j; ly *= j; lz *= j; }
    const suelto = r() < o.sueltos, largo = L * (1 - o.variar * r() + m1 * o.mechon * .5) * (suelto ? .85 : .5), luz = 1 + (r() - .5) * .34 + m2 * .12 + (suelto ? .25 : 0), cal = (r() - .5) * .1;
    raiz[q * 3] = x; raiz[q * 3 + 1] = y; raiz[q * 3 + 2] = z;
    nor[q * 4] = nx * 127; nor[q * 4 + 1] = ny * 127; nor[q * 4 + 2] = nz * 127; nor[q * 4 + 3] = r() * 254 - 127;
    pei[q * 4] = lx * 63.5; pei[q * 4 + 1] = ly * 63.5; pei[q * 4 + 2] = lz * 63.5; pei[q * 4 + 3] = lim(largo) * 254 - 127;
    tin[q * 4] = Math.sqrt(lim(m3(C, 0) * luz * (1 + cal))) * 255; tin[q * 4 + 1] = Math.sqrt(lim(m3(C, 1) * luz)) * 255; tin[q * 4 + 2] = Math.sqrt(lim(m3(C, 2) * luz * (1 - cal))) * 255;
    tin[q * 4 + 3] = lim(X[a * 2] * w + X[b * 2] * s + X[c * 2] * t) * 255; if (esq) mezclarHuesos(A, [a, b, c], [w, s, t], hI, hW, q);
    q++;
  }
  // 3 · barajar y repartir en trozos: con el orden al azar, dibujar solo los primeros N adelgaza parejo
  const n = o.trozos ?? 1, orden = new Uint32Array(q); for (let i = 0; i < q; i++) orden[i] = i;
  for (let i = q - 1; i > 0; i--) { const j = r() * (i + 1) | 0, h = orden[i]; orden[i] = orden[j]; orden[j] = h; }
  const bb = g.boundingBox, cubos = Array.from({ length: n * n }, () => []);
  if (n === 1) cubos[0] = orden; else for (const i of orden) cubos[Math.min(n - 1, (raiz[i * 3] - bb.min.x) / (bb.max.x - bb.min.x + 1e-6) * n | 0) + n * Math.min(n - 1, (raiz[i * 3 + 2] - bb.min.z) / (bb.max.z - bb.min.z + 1e-6) * n | 0)].push(i);
  const mat = material(o, false), matPiel = material(o, true), moldes = {}, grupo = new THREE.Group(), mechas = [], mats = [mat], pieles = [matPiel], todas = [];
  const corto = [o.seg, Math.min(o.seg, 2), 1], alargado = [Math.max(o.seg, 4), 2, 1]; // el pelo que crece necesita más dobleces
  const juego = (at, esf, segs) => segs.map(k => { const pl = moldes[k] ??= plantilla(k, o.petalo), H = new THREE.InstancedBufferGeometry(); H.setAttribute('position', pl.v); H.setIndex(pl.t); for (const s in at) H.setAttribute(s, at[s]); H.boundingSphere = esf; H.userData.tri = pl.t.length / 3; return H; });
  for (const ids of cubos) {
    if (!ids.length) continue; const m = ids.length, co = (S, w, T) => { const D = new T(m * w); for (let i = 0; i < m; i++) for (let j = 0; j < w; j++) D[i * w + j] = S[ids[i] * w + j]; return D; };
    const at = { aRaiz: new THREE.InstancedBufferAttribute(co(raiz, 3, Float32Array), 3), aNormal: new THREE.InstancedBufferAttribute(co(nor, 4, Int8Array), 4, true), aPeine: new THREE.InstancedBufferAttribute(co(pei, 4, Int8Array), 4, true), aTinte: new THREE.InstancedBufferAttribute(co(tin, 4, Uint8Array), 4, true) };
    if (esq) { at.skinIndex = new THREE.InstancedBufferAttribute(co(hI, 4, Uint16Array), 4); at.skinWeight = new THREE.InstancedBufferAttribute(co(hW, 4, Float32Array), 4); }
    const caja = new THREE.Box3(), v = new THREE.Vector3(), R = at.aRaiz.array; for (let i = 0; i < m; i++) caja.expandByPoint(v.set(R[i * 3], R[i * 3 + 1], R[i * 3 + 2]));
    const esf = caja.getBoundingSphere(new THREE.Sphere()), r0 = esf.radius;
    const J = [juego(at, esf, corto)], G = J[0];
    const pelo = esq ? new THREE.SkinnedMesh(G[0], mat) : new THREE.Mesh(G[0], mat);
    if (esq) { pelo.bind(esq.skeleton, esq.bindMatrix); pelo.frustumCulled = false; }
    pelo.receiveShadow = true; pelo.renderOrder = -1; // primero el pelo: la piel que tapa ya no cuesta
    const u = pelo.userData = { pelo, G, J, at, m, esf, r0, grosor: 1, ralo: 0, c: 1, i: 0, n: m }; todas.push(u); pelo.onBeforeRender = () => { mat.uniforms.uGrosor.value = u.grosor; mat.uniforms.uRalo.value = u.ralo; mat.uniformsNeedUpdate = true; };
    grupo.add(pelo); mechas.push(pelo);
  }
  let piel;
  if (esq) { piel = new THREE.SkinnedMesh(g, matPiel); piel.bind(esq.skeleton, esq.bindMatrix); piel.frustumCulled = false; } else piel = new THREE.Mesh(g, matPiel);
  piel.receiveShadow = piel.castShadow = true; grupo.add(piel);
  const los = (u, v) => { mat.uniforms[u].value = v; matPiel.uniforms[u].value = v; };
  const peinar = v => { // tamaño, largo y tupidez en vivo: mueve el original y sus copias
    Object.assign(aj, v); const l = aj.largo * Math.sqrt(aj.tamano); for (const m of mats) { m.uniforms.uLargo.value = o.largo * l; m.uniforms.uPeso.value = lim((l - 1) * .5, 0, 1.6); } for (const m of pieles) { m.uniforms.uRalo.value = lim(1 - aj.tupidez) * .6; m.uniforms.uAncho.value = o.ancho * aj.tamano; }
    for (const u of todas) { u.G = u.J[l > 1.25 ? 1 : 0] ??= juego(u.at, u.esf, l > 1.25 ? alargado : corto); u.esf.radius = u.r0 + o.largo * 1.6 * Math.max(1, l); } return { ...aj };
  };
  Object.assign(grupo, {
    piel, mechas, total: q, opciones: o, ajuste: aj, reserva,
    pelo: peinar,                                      // pelo({ tamano, largo, tupidez }): 1 = de fábrica; sin nada, regresa lo que hay
    sacudir: v => los('uSacudida', v),                 // 0 quieto … 1 perro mojado
    tenir: c => los('uTinta', new THREE.Color(c)),     // multiplica el color de todo el pelaje
    largo: v => { peinar({ largo: v }); },              // crecer o cortar
    quitar: () => { pelajes.delete(grupo); grupo.removeFromParent(); for (const p of mechas) for (const J of p.userData.J) for (const G of J ?? []) G.dispose(); g.dispose(); mat.dispose(); matPiel.dispose(); },
  });
  /** Otra igual sin volver a sembrar ni gastar memoria de video. tinta multiplica su color */
  grupo.copia = tinta => {
    const o2 = new THREE.Group(), clon = m => { if (!tinta) return m; const c = m.clone(); Object.assign(c.uniforms, comunes); if (m.uniforms.uTrazos.value) c.uniforms.uTrazos.value = trazos(); c.uniforms.uTinta.value = new THREE.Color(tinta); return c; }, mp = clon(mat), mq = clon(matPiel); if (tinta) { mats.push(mp); pieles.push(mq); }
    o2.mechas = mechas.map(p => { const u = p.userData, J = [juego(u.at, u.esf, corto)], q = new THREE.Mesh(J[0][0], mp), v = q.userData = { ...u, pelo: q, G: J[0], J }; todas.push(v); q.receiveShadow = true; q.renderOrder = -1; q.onBeforeRender = () => { mp.uniforms.uGrosor.value = v.grosor; mp.uniforms.uRalo.value = v.ralo; mp.uniformsNeedUpdate = true; }; o2.add(q); return q; });
    o2.piel = new THREE.Mesh(g, mq); o2.piel.castShadow = o2.piel.receiveShadow = true; o2.add(o2.piel); Object.assign(o2, { opciones: o, total: q, ajuste: aj, reserva, pelo: peinar, quitar() { pelajes.delete(o2); o2.removeFromParent(); } }); pelajes.add(o2); peinar(); return o2;
  };
  pelajes.add(grupo); peinar();
  return grupo;
}
/** Quita algo de la escena y libera su memoria (al cambiar de nivel) */
export function soltar(obj) {
  const L = []; obj.traverse(o => L.push(o));
  for (const o of L) { if (o.quitar) o.quitar(); o.geometry?.dispose(); for (const m of [].concat(o.material ?? [])) { m.map?.dispose?.(); m.dispose(); } }
  obj.removeFromParent();
}

const _e = new THREE.Sphere(), _fr = new THREE.Frustum(), _mt = new THREE.Matrix4();
/**
 * Reparte los pelos según lo que miden en pantalla y un tope de triángulos: primero simplifica cada pelo, luego los adelgaza.
 * px = grosor mínimo deseado en pixeles (más alto = menos pelos y más gruesos). Regresa cuántos pelos se dibujan (y .tri, los triángulos).
 */
export function ajustarDetalle(camara, altoPx, px, tope = 1e9) {
  const f = altoPx / (2 * Math.tan(camara.fov * Math.PI / 360)), L = [];
  comunes.uPixel.value = 1 / f; _fr.setFromProjectionMatrix(_mt.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
  for (const g of pelajes) { let o = g, ve = true; while (o.parent) { ve &&= o.visible; o = o.parent; } if (!ve || !o.isScene) continue; for (const p of g.mechas) {
    const u = p.userData; _e.copy(u.esf).applyMatrix4(p.matrixWorld);
    if (!(p.visible = !p.frustumCulled || _fr.intersectsSphere(_e))) continue;
    const a = g.ajuste, r = a.largo * Math.sqrt(a.tamano), z = g.piel.matrixWorld.getMaxScaleOnAxis() * f / Math.max(camara.near, _e.center.distanceTo(camara.position) - _e.radius * .7), w = g.opciones.ancho * z, l = r > 1.25 ? g.opciones.largo * r * z : 0;
    u.c = lim(w / px, .05, 1); u.n = Math.min(u.m, u.m / g.reserva * u.c * a.tupidez / a.tamano); u.a = a; u.i = w > 3.4 || l > 26 ? 0 : w > 1.5 || l > 9 ? 1 : 2; L.push(u);
  } }
  const contar = () => L.reduce((s, u) => s + u.n * u.G[u.i].userData.tri, 0); let suma = contar();
  for (let v = 0; v < 2 && suma > tope; v++) { for (const u of L) u.i = Math.min(2, u.i + 1); suma = contar(); }
  const k = Math.min(1, tope / (suma || 1)); let pelos = 0;
  for (const u of L) { u.pelo.geometry = u.G[u.i]; pelos += u.n * k; u.pelo.geometry.instanceCount = Math.max(1, u.n * k | 0); u.grosor = u.a.tamano / (u.c * Math.pow(k, .6)); u.ralo = lim((1 - k) * 1.4 + lim(1 - u.a.tupidez) * .8); }
  ajustarDetalle.tri = suma * k | 0; return pelos | 0;
}

/* ═════════════ 4. LO QUE NO LLEVA PELO: contraste de materiales ═════════════ */
let _grumo = null;
function grumo() { // relieve de fieltro
  if (_grumo) return _grumo; const T = 128, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), d = x.createImageData(T, T), r = azar(5);
  for (let i = 0; i < T * T; i++) { const v = 90 + r() * 165; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0);
  _grumo = new THREE.CanvasTexture(c); _grumo.wrapS = _grumo.wrapT = THREE.RepeatWrapping; return _grumo;
}
/** Tela de fieltro para ropa, sombreros, techos */
export const fieltro = (color, op = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, bumpMap: grumo(), bumpScale: .6, ...op });
/** Malla lisa de una escultura (cuernos, piedra, hocico). Usa el color por vértice. */
export function liso(base, op = {}) { const m = new THREE.Mesh(base.geometria, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...op })); m.castShadow = m.receiveShadow = true; return m; }

let _celdas = null;
function celdas() { // mosaico de escamas: r = altura (0 en la junta, 1 al centro), g = tono de cada escama
  if (_celdas) return _celdas; const T = 384, M = 16, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), d = x.createImageData(T, T), r = azar(21), J = Array.from({ length: M * M }, () => [.5 + (r() - .5) * .55, .5 + (r() - .5) * .55, r()]);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const u = i / T * M, v = j / T * M, a = Math.floor(u), b = Math.floor(v); let d1 = 9, d2 = 9, t = 0;
    for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const s = J[(b + q + M) % M * M + (a + p + M) % M], e = Math.hypot(a + p + s[0] - u, b + q + s[1] - v); if (e < d1) { d2 = d1; d1 = e; t = s[2]; } else if (e < d2) d2 = e; }
    d.data.set([suave(.0, .2, d2 - d1) * lim(1.12 - d1 * .95) * 255, t * 255, 0, 255], (j * T + i) * 4);
  }
  x.putImageData(d, 0, 0); _celdas = new THREE.CanvasTexture(c); _celdas.wrapS = _celdas.wrapT = THREE.RepeatWrapping; _celdas.anisotropy = 4; return _celdas;
}
/** Piel de escamas brillosas para reptiles gigantes. tam = tamaño de cada escama en unidades del mundo */
export function escamas(base, { tam = .5, hondo = 1, junta = .55, ...op } = {}) {
  const m = liso(base, { roughness: .38, ...op }), u = { uCeldas: { value: celdas() }, uTam: { value: 1 / (tam * 16) }, uHondo: { value: hondo * tam * .17 }, uJunta: { value: junta } };
  m.material.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEp, vEn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEp = position; vEn = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vEp, vEn; uniform sampler2D uCeldas; uniform float uTam, uHondo, uJunta;
      vec2 escama(){ vec3 w = pow(abs(vEn), vec3(6.)); w /= w.x + w.y + w.z; vec3 q = vEp * uTam; return texture2D(uCeldas, q.zy).rg*w.x + texture2D(uCeldas, q.xz).rg*w.y + texture2D(uCeldas, q.xy).rg*w.z; }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec2 esk = escama(); diffuseColor.rgb = mix(pow(diffuseColor.rgb, vec3(1.7)) * uJunta, diffuseColor.rgb * mix(.86, 1.12, esk.y), esk.x);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1), hx = dFdx(esk.x) * uHondo, hy = dFdy(esk.x) * uHondo;
        normal = normalize(abs(de) * normal - sign(de) * (hx * r1 + hy * r2)); }`);
  };
  return m;
}
/** Lago quieto: refleja el horizonte del ambiente, con rizos y destellos del sol. Se mueve solo con crearMundo */
export function agua({ ancho = 60, fondo = 60, color = '#1f3f9c', claro = '#7f9be8' } = {}) {
  const m = new THREE.ShaderMaterial({
    fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { a: { value: new THREE.Color(color) }, b: { value: new THREE.Color(claro) } }]),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>
      #include <fog_pars_fragment>
      varying vec3 w; uniform vec3 a, b, uSolDir, uSolColor, uCielo, uHorizonte; uniform float uTiempo;
      vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453) * 2. - 1.; }
      float r2(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3. - 2.*f); return mix(mix(dot(h2(i), f), dot(h2(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(h2(i + vec2(0, 1)), f - vec2(0, 1)), dot(h2(i + 1.), f - 1.), u.x), u.y); }
      float ola(vec2 p){ return r2(p * vec2(1.1, 3.2) + uTiempo * vec2(.12, .35)) * .6 + r2(p * vec2(3.1, 7.4) - uTiempo * vec2(.2, .5)) * .3; }
      void main(){ vec2 p = w.xz; float e = .05, h = ola(p); vec3 n = normalize(vec3((h - ola(p + vec2(e, 0))) / e * .10, 1., (h - ola(p + vec2(0, e))) / e * .10)), v = normalize(cameraPosition - w);
        float f = pow(1. - max(dot(n, v), 0.), 3.); vec3 c = mix(a, b, clamp(.12 + h * .5, 0., 1.)) * (.35 + length(uCielo) * 1.1); c = mix(c, uHorizonte, clamp(f * 1.05 + h * .22 - .04, 0., .9));
        c += uSolColor * pow(max(dot(reflect(-uSolDir, n), v), 0.), 90.) * .5; gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  Object.assign(m.uniforms, { uSolDir: comunes.uSolDir, uSolColor: comunes.uSolColor, uCielo: comunes.uCielo, uHorizonte: comunes.uHorizonte, uTiempo: comunes.uTiempo });
  const g = new THREE.PlaneGeometry(ancho, fondo); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, m);
}

/** Cuerno, colmillo o púa a lo largo de puntos: radio de r a punta, con anillos */
export function cuerno(puntos, { r = .5, punta = .06, anillos = 9, hondo = .06, color = ['#8c7354', '#efdcb8'], paso = null } = {}) {
  const cv = new THREE.CatmullRomCurve3(puntos.map(p => new THREE.Vector3(...p))), n = 26, pz = []; let ant = cv.getPointAt(0).toArray(), ra = r; const c0 = new THREE.Color(color[0]), c1 = new THREE.Color(color[1]);
  for (let i = 1; i <= n; i++) { const t = i / n, p = cv.getPointAt(t).toArray(), rb = mez(r, punta, Math.pow(t, 1.25)); pz.push({ f: 'capsula', a: ant, b: p, ra, rb, color: '#' + c0.clone().lerp(c1, t).getHexString() }); ant = p; ra = rb; }
  const P = cv.getSpacedPoints(120), donde = (x, y, z) => { let m = 1e9, j = 0; for (let i = 0; i < P.length; i++) { const d = (P[i].x - x) ** 2 + (P[i].y - y) ** 2 + (P[i].z - z) ** 2; if (d < m) { m = d; j = i; } } return j / 120; };
  const onda = t => Math.abs(Math.sin(t * Math.PI * anillos));
  const e = esculpir(pz, { suavidad: r * .15, paso: paso ?? r * .28, mezclaColor: r * .3, tono: (o, x, y, z) => { const s = .72 + .28 * Math.pow(onda(donde(x, y, z)), .6); o.r *= s; o.g *= s; o.b *= s; } });
  const Q = e.geometria.attributes.position, N = e.geometria.attributes.normal;
  for (let i = 0; i < Q.count; i++) { const k = -hondo * r * (1 - Math.sqrt(onda(donde(Q.getX(i), Q.getY(i), Q.getZ(i))))) * 2; Q.setXYZ(i, Q.getX(i) + N.getX(i) * k, Q.getY(i) + N.getY(i) * k, Q.getZ(i) + N.getZ(i) * k); }
  e.geometria.computeVertexNormals(); return liso(e, { roughness: .95 });
}

/** Ojo de vidrio con párpado peludo. mirar(h,v) en −1..1; abrir(0..1). Ve hacia +z */
export function ojo({ r = .5, iris = '#1a1420', aro = '#e8536b', blanco = '#fff6ec', pupila = .42, parpado = '#c22350', fibra = 'felpa', escala = 1 } = {}) {
  const T = 256, c = document.createElement('canvas'); c.width = T * 2; c.height = T; const x = c.getContext('2d'); x.fillStyle = blanco; x.fillRect(0, 0, T * 2, T);
  const q = (rr, col) => { x.fillStyle = col; x.beginPath(); x.arc(T / 2, T / 2, rr * T * .5, 0, 7); x.fill(); };
  if (aro) q(pupila + .09, aro); q(pupila, iris); q(pupila * .62, '#08060c');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const g = new THREE.Group(), bola = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshPhysicalMaterial({ map: tx, roughness: .16, clearcoat: 1, clearcoatRoughness: .06 }));
  bola.receiveShadow = true; const eje = new THREE.Group(); eje.add(bola); g.add(eje);
  const media = new THREE.SphereGeometry(r * 1.07, 28, 14, 0, Math.PI * 2, 0, Math.PI * .5), tapa = pelar(deMalla(media, { color: parpado }), { fibra, escala: escala * .7, caida: .5 }), sube = new THREE.Group(); sube.add(tapa); g.add(sube);
  tapa.piel.castShadow = false;
  const abrir = a => { sube.rotation.x = mez(1.45, -.42, a); }; abrir(1);
  return Object.assign(g, { mirar: (h, v) => { eje.rotation.set(-v * .5, h * .6, 0); }, abrir });
}

/* ═════════════ 5. CIELO, NUBES, GRANO ═════════════ */
function cielo() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, sol: comunes.uSolDir, halo: { value: new THREE.Color() }, est: { value: 0 }, gr: { value: .035 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 a, b, c, sol, halo; uniform float est, gr;
      float az(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      void main(){ vec3 n = normalize(d); vec3 k = mix(c, b, smoothstep(-.04, .20, n.y)); k = mix(k, a, smoothstep(.12, .58, n.y));
        k += halo * pow(max(dot(n, sol), 0.), 6.);
        float g = az(floor(n * 900.)) + az(floor(n * 430.) + 7.) - 1.; k *= 1. + g * gr;
        vec3 q = n * 170., f = floor(q) + .5; float s = az(f + 3.); k += est * step(.988, s) * smoothstep(.20*s, .0, length(q - f)) * smoothstep(.0, .4, n.y) * vec3(.9, .85, 1.);
        gl_FragColor = vec4(k, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = -2; return s;
}

function dibujoNube(s) { // nube de fieltro: borde deshilachado, luz arriba, base que se pierde
  const W = 384, H = 192, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), d = x.createImageData(W, H), r = azar(s), B = [];
  const n = 9 + r() * 5 | 0; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = Math.sin(t * Math.PI); B.push([W * (.13 + .74 * t), H * (.70 - .30 * a * (.35 + r() * .85)), H * (.10 + .20 * a * (.6 + r() * .5))]); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const w = 9 * ruido(i * .05, j * .05, s) + 5 * ruido(i * .14, j * .14, s + 9) + 3 * ruido(i * .45, j * .45, s); let e = -99, l = 0, S = 1e-9;
    for (const [bx, by, br] of B) { const D = br - Math.hypot(i - bx, (j - by) * 1.12) + w, k = Math.exp(D * .16); if (D > e) e = D; l += k * (by - j) / br; S += k; } l /= S;
    const al = suave(-5, 9, e) * (1 - suave(.60, .84, j / H + .03 * ruido(i * .03, 1, s))), lu = lim(.5 + l * .42 + ruido(i * .06, j * .06, s + 3) * .16 + (r() - .5) * .10);
    d.data.set([lu * 255, 0, 0, al * 255], (j * W + i) * 4);
  }
  x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c);
}
/** Nubes planas de fieltro que derivan despacio. Grupo con .actualizar(dt) y .color(luz, sombra) */
export function nubes({ n = 6, radio = 120, alto = [18, 62], ancho = 46, semilla = 3, arco = Math.PI * 2, centro = -Math.PI / 2 } = {}) {
  const g = new THREE.Group(), r = azar(semilla), tx = [0, 1, 2].map(i => dibujoNube(semilla * 10 + i)), u = { l: { value: new THREE.Color('#ff9aa8') }, s: { value: new THREE.Color('#7f86d6') } };
  for (let i = 0; i < n; i++) {
    const a = centro + ((i + .5 + (r() - .5) * .7) / n - .5) * arco, w = ancho * (.6 + r() * .8);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: tx[i % 3] }, ...u },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec3 l, s; void main(){ vec4 k = texture2D(t, v); gl_FragColor = vec4(mix(s, l, smoothstep(.25, .85, k.r)), k.a * .96);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    }));
    m.position.set(Math.cos(a) * radio, mez(alto[0], alto[1], r()), Math.sin(a) * radio); if (r() < .5) m.scale.x = -1; m.renderOrder = -1; g.add(m);
  }
  const o = new THREE.Vector3(); g.actualizar = dt => { g.rotation.y += dt * .0022; g.updateMatrixWorld(); for (const m of g.children) { m.getWorldPosition(o); m.lookAt(0, o.y, 0); } };
  g.color = (l, s) => { u.l.value.set(l); u.s.value.set(s); };
  g.actualizar(0); return g;
}

/** Grano de papel sobre toda la pantalla (una capa HTML: no cuesta en la GPU) */
export function grano(alfa = .07, padre = document.body) {
  const T = 160, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'), d = x.createImageData(T, T), r = azar(9);
  for (let i = 0; i < T * T; i++) { const v = r(), b = v > .5; d.data.set([b ? 255 : 0, b ? 250 : 0, b ? 240 : 20, Math.abs(v - .5) * 2 * 255 * alfa], i * 4); } x.putImageData(d, 0, 0);
  const e = document.createElement('div'); e.setAttribute('aria-hidden', 'true'); e.style.cssText = `position:fixed;inset:0;pointer-events:none;background:url(${c.toDataURL()});z-index:1`; padre.append(e); return e;
}

/* ═════════════ 6. MUNDO: luz, ambientes, viento, pisadas y calidad automática ═════════════ */
export const AMBIENTES = {
  cobalto: { cielo: ['#1c4fae', '#4a72cf', '#9a92e0'], sol: '#ffe0c6', fuerza: 2.05, dir: [28, 19, 13], sombra: '#7d84f0', fSombra: .60, rebote: '#8a2f78', fRebote: .45, aire: '#9a96e4', cerca: 34, lejos: 170, halo: '#241018', estrellas: 0, nubes: ['#ff9dab', '#7d8ad8'] },
  dia:     { cielo: ['#2a74c8', '#5a98dc', '#a9c4ee'], sol: '#ffeccb', fuerza: 1.95, dir: [27, 22, 14], sombra: '#8aa6f4', fSombra: .56, rebote: '#7a5f4a', fRebote: .45, aire: '#9dbbe8', cerca: 38, lejos: 190, halo: '#1c1a12', estrellas: 0, nubes: ['#ffffff', '#9fc0ea'] },
  ocaso:   { cielo: ['#33489c', '#7a4f97', '#ee6f86'], sol: '#ffb389', fuerza: 1.65, dir: [30, 11, 14], sombra: '#7a6fe0', fSombra: .55, rebote: '#a03468', fRebote: .5, aire: '#c0668f', cerca: 30, lejos: 150, halo: '#5a2418', estrellas: .25, nubes: ['#ff7f86', '#8a4f98'] },
  azul:    { cielo: ['#23479c', '#4d68bc', '#b7a2dc'], sol: '#ffe2cc', fuerza: 1.85, dir: [28, 17, 12], sombra: '#8a94f4', fSombra: .66, rebote: '#a8507c', fRebote: .5, aire: '#a79ede', cerca: 34, lejos: 170, halo: '#2a1620', estrellas: 0, nubes: ['#ff8f9c', '#7f82d0'] },
  noche:   { cielo: ['#0b1746', '#1a2a70', '#4b3f94'], sol: '#9fb0ff', fuerza: .62, dir: [-16, 24, 14], sombra: '#4e58b4', fSombra: .42, rebote: '#4a2460', fRebote: .5, aire: '#2c2f78', cerca: 24, lejos: 130, halo: '#0c1030', estrellas: 1, nubes: ['#6f74c8', '#232c74'] },
};
const NIVELES = [ // [densidad de pixeles máx, grosor de pelo en px, tope de triángulos de pelo, sombra cada N cuadros]
  [2, 1.4, 2.0e6, 1], [1.75, 1.6, 1.2e6, 1], [1.5, 1.8, 7.5e5, 2], [1.25, 1.9, 4.8e5, 2], [1, 1.9, 3.0e5, 3], [.85, 2.0, 1.8e5, 4],
];

/**
 * Monta luz, cielo, aire, viento, pisadas y calidad. Llama mundo.actualizar(dt) cada cuadro antes de dibujar.
 * op: { renderer, escena, camara, ambiente:'cobalto', sombra:2048, radioSombra:26, nivel, pisadas:24 (lado del mapa; 0 = sin), conNubes:true, conGrano:true }
 */
export function crearMundo(op) {
  const { renderer, escena, camara } = op, U = comunes, movil = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.LinearToneMapping;
  const R = op.radioSombra ?? 26, res = op.sombra ?? 2048, sol = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#fff', '#fff', 1.6), dom = cielo(), nub = op.conNubes === false ? null : nubes(op.nubes);
  sol.castShadow = true; sol.shadow.mapSize.set(res, res); Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 5 }); sol.shadow.bias = -.0015; sol.shadow.normalBias = .02; sol.shadow.radius = 2.5; U.uSombra.value.set(-.0015, 1.7 / res);
  escena.fog = new THREE.Fog('#888', 30, 150); escena.add(sol, sol.target, hemi, dom); if (nub) escena.add(nub); if (op.conGrano !== false) grano(op.grano);

  // ── ambientes ──
  const leer = n => { const a = typeof n === 'string' ? AMBIENTES[n] : { ...AMBIENTES.cobalto, ...n }, c = h => new THREE.Color(h); return { c: [...a.cielo.map(c), c(a.sol), c(a.sombra), c(a.rebote), c(a.aire), c(a.halo), c(a.nubes[0]), c(a.nubes[1])], n: [a.fuerza, a.fSombra, a.fRebote, a.cerca, a.lejos, a.estrellas], d: new THREE.Vector3(...a.dir).normalize() }; };
  let de = leer(op.ambiente ?? 'cobalto'), a = de, av = 1, dur = 1; const hoy = leer(op.ambiente ?? 'cobalto');
  const poner = () => {
    const t = av * av * (3 - 2 * av); hoy.c.forEach((c, i) => c.copy(de.c[i]).lerp(a.c[i], t)); hoy.n = de.n.map((v, i) => mez(v, a.n[i], t)); hoy.d.copy(de.d).lerp(a.d, t).normalize();
    const [c0, c1, c2, cs, so, re, ai, ha, n0, n1] = hoy.c, [f, fs, fr, ce, le, es] = hoy.n, u = dom.material.uniforms;
    u.a.value.copy(c0); u.b.value.copy(c1); u.c.value.copy(c2); u.halo.value.copy(ha); u.est.value = es; U.uSolDir.value.copy(hoy.d); U.uSolColor.value.copy(cs).multiplyScalar(f); U.uCielo.value.copy(so).multiplyScalar(fs); U.uHorizonte.value.copy(c2); U.uSuelo.value.copy(re).multiplyScalar(fr);
    sol.color.copy(cs); sol.intensity = f * 2; hemi.color.copy(so); hemi.groundColor.copy(re); hemi.intensity = fs * 2.6; escena.fog.color.copy(ai); escena.fog.near = ce; escena.fog.far = le; if (nub) nub.color(n0, n1);
  };
  poner();

  // ── pisadas: mapa chico que sigue al jugador y se borra solo ──
  const lado = op.pisadas ?? 24, NP = 128, mapa = lado ? new Uint8Array(NP * NP * 4) : null, val = lado ? new Float32Array(NP * NP * 3) : null, celda = lado ? new Int32Array(NP * NP * 2) : null, foco = new THREE.Vector3();
  if (lado) { const t = new THREE.DataTexture(mapa, NP, NP, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; U.uPisadas.value = t; }
  let ui = NaN, uj = NaN; const acomodar = () => { // cada celda sabe qué lugar del mundo representa; si cambió, se limpia
    const k = NP / lado, ci = Math.floor(foco.x * k), cj = Math.floor(foco.z * k); if (ci === ui && cj === uj) return; ui = ci; uj = cj;
    for (let j = 0, q = 0; j < NP; j++) for (let i = 0; i < NP; i++, q++) { const wi = ci + ((i - ci + NP / 2) % NP + NP) % NP - NP / 2, wj = cj + ((j - cj + NP / 2) % NP + NP) % NP - NP / 2; if (celda[q * 2] !== wi || celda[q * 2 + 1] !== wj) { celda[q * 2] = wi; celda[q * 2 + 1] = wj; val[q * 3] = val[q * 3 + 1] = val[q * 3 + 2] = 0; } }
  };
  if (lado) acomodar();
  const recorrer = (x, z, r, fn) => { const k = NP / lado, i0 = Math.floor((x - r) * k), i1 = Math.ceil((x + r) * k), j0 = Math.floor((z - r) * k), j1 = Math.ceil((z + r) * k); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(((j % NP + NP) % NP) * NP + (i % NP + NP) % NP, (i + .5) / k, (j + .5) / k); };
  const pisar = (x, z, r = .7, fuerza = 1, dx = 0, dz = 0) => lado && recorrer(x, z, r, (q, X, Z) => {
    const ex = X - x, ez = Z - z, d = Math.hypot(ex, ez); if (d > r) return; const b = fuerza * suave(1, .35, d / r); if (b < val[q * 3 + 2] * .8) return;
    const l = d || 1; val[q * 3] = mez(val[q * 3], ex / l * .8 + dx * .7, .5); val[q * 3 + 1] = mez(val[q * 3 + 1], ez / l * .8 + dz * .7, .5); val[q * 3 + 2] = Math.max(val[q * 3 + 2], b);
  });
  let recupera = op.recupera ?? 9; // segundos que tarda el pelo en levantarse

  // ── calidad automática ──
  let nivel = op.nivel ?? (movil ? 2 : 1), cuadros = 0, suma = 0, bajo = false, buenos = 0, cuadro = 0, visibles = 0; const fijo = op.nivel !== undefined, tam = new THREE.Vector2();
  const aplicar = () => { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, NIVELES[nivel][0])); };
  aplicar();
  const medir = dt => {
    if (fijo || dt > .25 || document.hidden) return; cuadros++; suma += dt; if (suma < .8 || cuadros < 8) return; const ms = suma / cuadros * 1000; cuadros = suma = 0;
    if (ms > 22 && nivel < NIVELES.length - 1) { nivel = Math.min(NIVELES.length - 1, nivel + (ms > 40 ? 2 : 1)); bajo = true; buenos = 0; aplicar(); }
    else if (ms < 17.6 && nivel > 0 && !bajo && ++buenos >= 3) { nivel--; buenos = 0; aplicar(); } // solo sube si nunca se atoró: así no brinca
  };

  const focos = [], mundo = {
    sol, hemi, cielo: dom, nubes: nub, foco, pisar, get nivel() { return nivel; }, get pelos() { return visibles; }, get triangulos() { return ajustarDetalle.tri; }, get hoy() { return hoy; },
    /** Cambia de ambiente en «seg» segundos. nombre de AMBIENTES u objeto con lo que quieras cambiar */
    ambiente(n, seg = 0) { de = { c: hoy.c.map(c => c.clone()), n: [...hoy.n], d: hoy.d.clone() }; a = leer(n); av = seg ? 0 : 1; dur = seg || 1; poner(); },
    viento(x, z, fuerza) { U.uViento.value.set(x, 0, z, fuerza); },
    /** Lámpara i = 0…3: ilumina el pelo y también lo liso. radio 0 la apaga */
    luz(i, x, y, z, color, radio, fuerza = 1) {
      U.uLuzPos.value[i].set(x, y, z, radio); U.uLuzColor.value[i].set(color).multiplyScalar(fuerza);
      if (!focos.length && radio > 0) for (let k = 0; k < LUCES; k++) { focos.push(new THREE.PointLight('#fff', 0, 1, 1.5)); escena.add(focos[k]); } // las cuatro de una vez: agregar luces después recompila los materiales
      const f = focos[i]; if (!f) return; const c = camara.position; f.color.set(color); f.intensity = radio > 0 ? fuerza * radio * .62 : 0; f.distance = radio * 1.7; f.position.set(x + (c.x - x) * .05, y + .7, z + (c.z - z) * .05); // un poco hacia la cámara, para que se vea la cara iluminada
    },
    enfocar(x, y, z) { foco.set(x, y, z); },
    recupera(s) { recupera = s; },
    actualizar(dt) {
      medir(dt); dt = Math.min(dt, .05); cuadro++; U.uTiempo.value += dt; if (av < 1) { av = Math.min(1, av + dt / dur); poner(); } if (nub) nub.actualizar(dt);
      if (lado) {
        acomodar(); const baja = Math.exp(-dt * 3 / recupera);
        for (let q = 0, v = 0, p = 0; q < NP * NP; q++, v += 3, p += 4) {
          if (val[v + 2] > .004) val[v + 2] *= baja; else val[v + 2] = 0;
          mapa[p] = lim(val[v] * .5 + .5) * 255; mapa[p + 1] = lim(val[v + 1] * .5 + .5) * 255; mapa[p + 2] = lim(val[v + 2]) * 255;
        }
        U.uPisadas.value.needsUpdate = true; U.uPisadasCaja.value.set(foco.x, foco.z, lado, 1);
      }
      const px = 2 * R / res, s = Math.round(foco.x / px) * px, t = Math.round(foco.z / px) * px; // sombra anclada a sus pixeles: no tiembla al caminar
      sol.target.position.set(s, foco.y, t); sol.position.set(s, foco.y, t).addScaledVector(hoy.d, R * 2.4);
      renderer.shadowMap.autoUpdate = false; if (cuadro % NIVELES[nivel][3] === 0 || cuadro < 3) renderer.shadowMap.needsUpdate = true;
      camara.updateMatrixWorld(); escena.updateMatrixWorld(); renderer.getDrawingBufferSize(tam); visibles = ajustarDetalle(camara, tam.y, NIVELES[nivel][1], NIVELES[nivel][2]);
    },
  };
  return mundo;
}
