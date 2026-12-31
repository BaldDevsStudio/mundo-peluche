// utileria.js · piezas listas para juegos con peluche.js: adornos, viajero, vida del gigante, controles y cámara de póster
import * as THREE from 'three';
import * as K from './peluche.js';
const V3 = THREE.Vector3, { mez, lim, suave } = K;

/* ═════════════ 1. ADORNOS PELUDOS ═════════════ */
// Todos regresan un grupo; con .copia() sale otro igual casi gratis. escala = tamaño de la fibra, no del objeto (ese va con .scale)

/** Mata redonda de pétalos: enmarca el primer plano y mete el color contrario */
export function mata({ color = ['#b03a5e', '#ff9a90'], fibra = 'petalo', escala = 1, semilla = 1, bolas = 3 } = {}) {
  const r = K.azar(semilla), P = [{ f: 'esfera', c: [0, .1, 0], r: 1, color }];
  for (let i = 0; i < bolas; i++) { const a = r() * 6.28, d = .7 + r() * .35; P.push({ f: 'esfera', c: [Math.cos(a) * d, -.15 + r() * .1, Math.sin(a) * d], r: .5 + r() * .25, color }); }
  return K.pelar(K.esculpir(P, { suavidad: .12, paso: .13, alcanceAO: .6 }), { fibra, escala, semilla });
}
/** Racimo de columnas tipo dedo; muy altas y lejos hacen de montañas */
export function dedos({ color = ['#ff9a8c', '#b3203f'], alto = 4, n = 5, semilla = 1, fibra = 'felpa', escala = 1.6, abre = 1.5, grosor = .62 } = {}) {
  const r = K.azar(semilla), P = [];
  for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = i ? abre * (.35 + .65 * r()) : 0, h = alto * (i ? .4 + r() * .5 : 1), g = grosor * (.8 + r() * .45); P.push({ f: 'capsula', a: [Math.cos(a) * d, -1, Math.sin(a) * d], b: [Math.cos(a) * d * .92, h, Math.sin(a) * d * .92], ra: g * 1.18, rb: g * .92, color }); }
  return K.pelar(K.esculpir(P, { suavidad: .28, paso: grosor * .34, alcanceAO: 1 }), { fibra, escala, semilla });
}
export function cipres({ color = ['#33420f', '#7d8a26'], alto = 2.6, escala = .7, semilla = 1 } = {}) {
  return K.pelar(K.esculpir([{ f: 'capsula', a: [0, alto * .22, 0], b: [0, alto * .86, 0], ra: alto * .17, rb: alto * .055, color }], { paso: alto * .055, relieve: [alto * .02, 5 / alto] }), { fibra: 'pasto', escala, caida: -.9, caos: .5, semilla });
}
export function hongo({ alto = 3, ancho = 1.7, color = ['#ff9aa0', '#d8283c'], tallo = ['#ffe9dc', '#f6c9bd'], semilla = 1, fibra = 'felpa', escala = 1, pico = 1 } = {}) {
  return conCopia([
    K.pelar(K.esculpir([{ f: 'capsula', a: [0, -.6, 0], b: [0, alto * .62, 0], ra: ancho * .33, rb: ancho * .27, color: tallo }], { paso: ancho * .1 }), { fibra: 'felpa', escala: escala * .8, semilla }),
    K.pelar(K.esculpir([{ f: 'elipsoide', c: [0, alto * .70, 0], r: [ancho, ancho * .42, ancho], color: color[0], k: .3 }, { f: 'capsula', a: [0, alto * .72, 0], b: [ancho * .12, alto * (.86 + .3 * pico), 0], ra: ancho * .62, rb: ancho * .16, color: color[1], k: ancho * .5 }, { f: 'elipsoide', c: [0, alto * .5, 0], r: [ancho * .8, ancho * .36, ancho * .8], resta: true, k: .1 }], { paso: ancho * .085, mezclaColor: ancho * .3, alcanceAO: ancho * .5 }), { fibra, escala, semilla: semilla + 3, caida: .5 }),
  ]);
}
export function bonsai({ copa = ['#3e4d10', '#a3aa2c'], tronco = ['#7a5240', '#d8b9a0'], alto = 3, semilla = 1, escala = .8, bolas = 9 } = {}) {
  const r = K.azar(semilla), h = alto, P = [];
  const palo = K.liso(K.esculpir([{ f: 'capsula', a: [0, -.3, 0], b: [.12 * h, h * .34, 0], ra: h * .085, rb: h * .055, color: tronco }, { f: 'capsula', a: [.12 * h, h * .34, 0], b: [-.05 * h, h * .62, .02 * h], ra: h * .055, rb: h * .035, color: tronco }, { f: 'capsula', a: [.1 * h, h * .32, 0], b: [.32 * h, h * .58, .05 * h], ra: h * .045, rb: h * .025, color: tronco }], { suavidad: h * .05, paso: h * .028, relieve: [h * .008, 14 / h] }));
  for (let i = 0; i < bolas; i++) { const a = i * 2.4 + r(), d = Math.sqrt(i / bolas) * h * .42; P.push({ f: 'elipsoide', c: [h * .06 + Math.cos(a) * d, h * (.80 - .22 * d / h + r() * .07), Math.sin(a) * d * .85], r: [h * .19, h * .135, h * .19], color: copa }); }
  return conCopia([palo, K.pelar(K.esculpir(P, { suavidad: h * .03, paso: h * .045, alcanceAO: h * .16 }), { fibra: 'musgo', escala: escala * 1.5, semilla })]);
}
function conCopia(partes) { const g = new THREE.Group(); g.add(...partes); g.copia = tinta => { const c = new THREE.Group(); c.add(...partes.map(p => p.copia ? p.copia(tinta) : p.clone())); return c; }; return g; }

/* ═════════════ 2. ADORNOS LISOS: el contraste que hace que el pelo se note ═════════════ */
const yeso = () => K.fieltro('#f3e9dc', { roughness: .95 });
/** Casita-torre para subirla a un gigante. encender(0..1) prende las ventanas */
export function casita({ alto = 3.2, techo = '#d9363c', luz = '#ffd27a' } = {}) {
  const g = new THREE.Group(), y = yeso(), t = K.fieltro(techo), h = alto, M = (geo, m, x, Y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, Y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const prisma = (w, a, d) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, a)]), { depth: d, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); e.translate(0, 0, -d / 2); return e; };
  M(new THREE.BoxGeometry(h * .30, h * .72, h * .30), y, 0, h * .36, 0); M(prisma(h * .38, h * .26, h * .36), t, 0, h * .72, 0);
  M(new THREE.BoxGeometry(h * .34, h * .30, h * .32), y, h * .28, h * .15, h * .03); M(prisma(h * .42, h * .18, h * .38), t, h * .28, h * .30, h * .03);
  M(new THREE.CylinderGeometry(h * .035, h * .04, h * .2, 10), y, h * .1, h * .92, -h * .05); M(new THREE.BoxGeometry(h * .07, h * .13, .03), K.fieltro('#7a2a2a'), h * .36, h * .065, h * .192);
  const v = new THREE.MeshBasicMaterial({ color: '#3a2a36' }); for (const [a, b, c, w] of [[0, .52, .152, .05], [0, .30, .152, .05], [.28, .17, .192, .045], [-.153, .5, 0, .05]]) M(new THREE.BoxGeometry(a === -.153 ? .02 : h * w, h * .085, a === -.153 ? h * w : .02), v, h * a, h * b, h * c).castShadow = false;
  g.encender = k => v.color.set('#3a2a36').lerp(new THREE.Color(luz), k); return g;
}
export function faro({ alto = 5, luz = '#ffe39a', franja = '#e0424a' } = {}) {
  const g = new THREE.Group(), h = alto, b = yeso(), r = K.fieltro(franja), M = (geo, m, Y) => { const q = new THREE.Mesh(geo, m); q.position.y = Y; q.castShadow = q.receiveShadow = true; g.add(q); return q; }, R = y => mez(.20, .125, y) * h;
  for (let i = 0; i < 5; i++) M(new THREE.CylinderGeometry(R((i + 1) / 5), R(i / 5), h * .14, 28), i % 2 ? r : b, h * (.07 + i * .14));
  const v = new THREE.MeshBasicMaterial({ color: '#5a4a50' }); M(new THREE.CylinderGeometry(h * .17, h * .15, h * .035, 28), b, h * .715); M(new THREE.CylinderGeometry(h * .09, h * .09, h * .11, 20), v, h * .785).castShadow = false; M(new THREE.ConeGeometry(h * .135, h * .13, 28), r, h * .905); M(new THREE.SphereGeometry(h * .018, 10, 8), b, h * .98);
  g.encender = k => v.color.set('#5a4a50').lerp(new THREE.Color(luz), k); return g;
}
let _halo = null;
export function halo() { if (_halo) return _halo; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a, v] of [[0, 1, '255,236,190'], [.18, .55, '255,214,130'], [.5, .14, '255,180,90'], [1, 0, '255,160,80']]) g.addColorStop(k, `rgba(${v},${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return _halo = new THREE.CanvasTexture(c); }
/** Lucecita que flota. Para que ilumine el pelo de verdad acompáñala con mundo.luz(i, …) */
export function lucecita({ r = .15, color = '#fff0c4', tam = 2.2 } = {}) {
  const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.setScalar(tam);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false })), s); g.halo = s; return g;
}

/* ═════════════ 3. VIAJERO: chiquito, liso y de un color que no esté en el mundo ═════════════ */
/** Mide ~1.6 de alto. animar(dt, velocidad, tiempo); posFarol() da la posición de la linterna */
export function viajero({ abrigo = ['#ffbf1f', '#f59a12'], bufanda = '#d92b3a', mochila = '#1f6f6a', pantalon = '#31466e', botas = '#5b3322', piel = '#f0a98a', farol: conFarol = true, tam = 1.12 } = {}) {
  const g = new THREE.Group(), pon = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const F = K.fieltro, S = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness }), tela = F(abrigo[0]), rojo = F(bufanda), cara = S(piel, .8), madera = S('#7a4a2c', .9), hierro = S('#2a2230', .5), cuerpo = new THREE.Group(); g.add(cuerpo);
  pon(new THREE.LatheGeometry([[0, .30], [.30, .28], [.345, .31], [.33, .38], [.27, .56], [.20, .74], [.15, .86], [0, .88]].map(p => new THREE.Vector2(...p)), 28), tela, 0, 0, 0, cuerpo);
  cuerpo.add(K.liso(K.esculpir([{ f: 'esfera', c: [0, 1.0, 0], r: .215, color: abrigo[0] }, { f: 'capsula', a: [0, 1.08, -.05], b: [0, 1.47, -.2], ra: .17, rb: .025, color: abrigo }, { f: 'esfera', c: [0, .985, .2], r: .165, resta: true, k: .05 }], { suavidad: .08, paso: .028, mezclaColor: .1, alcanceAO: .15 }), { roughness: 1 }));
  pon(new THREE.SphereGeometry(.165, 24, 18), cara, 0, .985, .035, cuerpo); pon(new THREE.SphereGeometry(.045, 14, 10), S(new THREE.Color(piel).multiply(new THREE.Color('#f09a88')), .7), 0, .965, .205, cuerpo);
  for (const q of [-1, 1]) pon(new THREE.SphereGeometry(.02, 10, 8), S('#1a0f14', .2), q * .065, 1.01, .188, cuerpo);
  pon(new THREE.TorusGeometry(.15, .055, 12, 28), rojo, 0, .845, .01, cuerpo).rotation.x = Math.PI / 2 - .12;
  const cola = new THREE.Group(); cola.position.set(-.08, .84, -.13); cuerpo.add(cola); const ct = pon(new THREE.CapsuleGeometry(.045, .26, 6, 10), rojo, 0, -.13, -.06, cola); ct.rotation.x = .35; ct.scale.z = .5;
  const moch = new THREE.Group(); moch.position.set(0, .60, -.27); cuerpo.add(moch); if (mochila) { pon(new THREE.CapsuleGeometry(.15, .17, 8, 18), F(mochila), 0, 0, 0, moch).scale.set(1.1, 1, .75); pon(new THREE.CapsuleGeometry(.07, .28, 6, 14), F('#ead7b0'), 0, .25, 0, moch).rotation.z = Math.PI / 2; }
  const brazo = q => { const b = new THREE.Group(); b.position.set(q * .17, .76, .02); cuerpo.add(b); pon(new THREE.CapsuleGeometry(.062, .2, 6, 12), tela, q * .055, -.14, 0, b).rotation.z = q * .35; pon(new THREE.SphereGeometry(.055, 12, 10), cara, q * .11, -.3, .01, b); return b; }, bi = brazo(-1), bd = brazo(1);
  const palo = new THREE.Group(), farol = new THREE.Group(); palo.position.set(.12, -.3, .03); bd.add(palo); farol.position.set(0, .74, .27); palo.add(farol);
  if (conFarol) { pon(new THREE.CylinderGeometry(.014, .017, 1.1, 8), madera, 0, .2, 0, palo).rotation.x = .12; pon(new THREE.CylinderGeometry(.011, .011, .22, 6), madera, 0, .74, .16, palo).rotation.x = Math.PI / 2 - .2; pon(new THREE.SphereGeometry(.062, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false }), 0, -.12, 0, farol).castShadow = false; pon(new THREE.ConeGeometry(.07, .05, 10), hierro, 0, -.045, 0, farol); pon(new THREE.CylinderGeometry(.05, .045, .025, 10), hierro, 0, -.185, 0, farol); }
  const tp = F(pantalon), tb = F(botas), pierna = q => { const p = new THREE.Group(); p.position.set(q * .1, .36, 0); g.add(p); pon(new THREE.CapsuleGeometry(.065, .16, 6, 12), tp, 0, -.12, 0, p); const b = pon(new THREE.CapsuleGeometry(.075, .09, 6, 12), tb, 0, -.285, .035, p); b.rotation.x = Math.PI / 2; b.scale.set(1, 1.15, .95); return p; }, pi = pierna(-1), pd = pierna(1);
  g.scale.setScalar(tam); let fase = 0, paso = 0; const mano = new V3();
  return Object.assign(g, {
    animar(dt, v, t) {
      paso = mez(paso, Math.min(1, v / 3), 1 - Math.exp(-dt * 10)); fase += dt * (5 + v * 2.1) * (paso > .04 ? 1 : 0); const s = Math.sin(fase), c = Math.cos(fase);
      pi.rotation.x = s * .75 * paso; pd.rotation.x = -s * .75 * paso; bi.rotation.x = -s * .6 * paso; bd.rotation.x = (conFarol ? -.55 : 0) + s * (conFarol ? .12 : .6) * paso; palo.rotation.x = .55 - s * .12 * paso;
      cuerpo.position.y = Math.abs(c) * .05 * paso + Math.sin(t * 2.1) * .006 * (1 - paso); cuerpo.rotation.set(.13 * paso, s * .10 * paso, s * .05 * paso);
      cola.rotation.x = .15 + .9 * paso + Math.sin(t * 5) * .12 * (.3 + paso); farol.rotation.x = Math.sin(t * 3) * .1 + s * .25 * paso; moch.position.y = .60 - Math.abs(c) * .02 * paso;
    }, posFarol: () => farol.getWorldPosition(mano),
  });
}

/* ═════════════ 4. VIDA DEL GIGANTE: respira, parpadea, te sigue con ojos y cabeza ═════════════ */
/**
 * partes: { cabeza: Group, ojos: [K.ojo…], orejas: [Group…], respira: Object3D, pelajes: [lo que regresó K.pelar…], giro: hacia dónde ve al inicio }
 * actualizar(dt, objetivo: Vector3) cada cuadro · sacudir() cuando lo tocan · contento = 0..1 entrecierra los ojos y se mece
 */
export function vida({ cabeza, ojos = [], orejas = [], respira = null, pelajes = [], giro = 0, tope = .75 }) {
  let t = 0, gy = giro, gx = .1, sac = 0, sig = 2, parp = 0; const y0 = cabeza.position.y, a = new V3(), m = [0, 0], base = orejas.map(o => o.rotation.z);
  const v = {
    contento: 0, sacudir() { sac = 1; parp = 1; },
    actualizar(dt, obj) {
      t += dt; const r = Math.sin(t * .95), c = v.contento; if (respira) respira.scale.set(1 + r * .006, 1 + r * .012, 1 + r * .016);
      cabeza.getWorldPosition(a); const dx = obj.x - a.x, dz = obj.z - a.z, yaw = Math.atan2(dx, dz), pit = Math.atan2(a.y - obj.y - .8, Math.hypot(dx, dz)), s = 1 - Math.exp(-dt * 1.5), s2 = 1 - Math.exp(-dt * 7);
      gy = mez(gy, lim(yaw, -tope, tope) * .8, s); gx = mez(gx, lim(pit, -.2, .6) * .55, s); cabeza.rotation.set(gx + r * .012 + c * .05 * Math.sin(t * 2.4), gy, Math.sin(t * .5) * .02 + c * .07 * Math.sin(t * 1.2)); cabeza.position.y = y0 + r * .07;
      m[0] = mez(m[0], lim((yaw - gy) * 1.5, -1, 1), s2); m[1] = mez(m[1], lim(-(pit - gx) * 1.7, -1, 1), s2);
      sig -= dt; if (sig < 0) { sig = 1.8 + Math.random() * 3.6; parp = 1; } parp = Math.max(0, parp - dt * 5.5); const ab = (1 - Math.sin(parp * Math.PI)) * mez(1, .62, c); for (const o of ojos) { o.mirar(m[0], m[1]); o.abrir(ab); }
      orejas.forEach((o, i) => { const q = o.position.x < 0 ? -1 : 1; o.rotation.z = base[i] + q * (.05 * Math.sin(t * 1.1 + i) + sac * .5 * Math.sin(t * 26 + i) - c * .12); });
      sac = Math.max(0, sac - dt * 1.25); for (const p of pelajes) p.sacudir(sac * sac * .9);
    },
  };
  return v;
}

/* ═════════════ 5. CONTROLES: arrastrar en cualquier parte, o WASD y flechas ═════════════ */
/** leer() → {x, y} de −1 a 1 (y positivo = hacia la cámara). alTocar(x, y) en un toque sin arrastre. indicador: un elemento con un hijo para dibujar la palanca */
export function palanca(lienzo, { alTocar = null, alMover = null, indicador = null, radio = 62 } = {}) {
  const v = { x: 0, y: 0 }, T = {}; let d = null; const tira = () => { d = null; v.x = v.y = 0; if (indicador) indicador.hidden = true; };
  lienzo.style.touchAction = 'none';
  lienzo.addEventListener('pointerdown', e => { if (d) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 }; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const x = e.clientX - d.x, y = e.clientY - d.y, l = Math.hypot(x, y); d.m = Math.max(d.m, l); if (l < 8) { v.x = v.y = 0; return; }
    const k = Math.min(1, l / radio) / l; v.x = x * k; v.y = y * k; alMover?.(); if (indicador) { indicador.hidden = false; indicador.style.transform = `translate(${d.x}px,${d.y}px)`; indicador.firstElementChild.style.transform = `translate(${v.x * 34}px,${v.y * 34}px)`; }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) lienzo.addEventListener(n, e => { if (!d || e.pointerId !== d.id) return; const toque = n === 'pointerup' && d.m < 10; tira(); if (toque) alTocar?.(e.clientX, e.clientY); });
  addEventListener('blur', () => { for (const k in T) T[k] = 0; tira(); });
  addEventListener('keydown', e => { T[e.key.toLowerCase()] = 1; if (/^arrow/i.test(e.key)) { e.preventDefault(); alMover?.(); } }); addEventListener('keyup', e => { T[e.key.toLowerCase()] = 0; });
  return { leer: () => ({ x: lim(v.x + (T.d || T.arrowright ? 1 : 0) - (T.a || T.arrowleft ? 1 : 0), -1, 1), y: lim(v.y + (T.s || T.arrowdown ? 1 : 0) - (T.w || T.arrowup ? 1 : 0), -1, 1) }) };
}

/* ═════════════ 6. CÁMARA DE PÓSTER Y ADORNOS QUE SE AGACHAN ═════════════ */
/** Planta adornos sobre el terreno y los recuerda para que la cámara los agache si estorban */
export function jardin(grupo, altura) {
  const L = [];
  return { adornos: L, plantar(o, x, z, tam = 1, giro = 0, hundir = .1) { o.position.set(x, altura(x, z) - hundir * tam, z); o.scale.setScalar(tam); o.rotation.y = giro; grupo.add(o); L.push({ o, e: tam, k: 1, y: o.position.y }); return o; } };
}
/**
 * Encuadra siempre al viajero (abajo) y al gigante (arriba), como en un póster. Sube si una loma tapa y agacha los adornos que se atraviesan.
 * op: { altura(x,z), base: Vector3 del gigante, cara: Vector3, adornos, lejos: 27, lado: 1.2 }
 */
export function camaraPoster(camara, { altura, base, cara, adornos = [], lejos = 27, lado = 1.2 }) {
  let alza = null; const a = new V3(), b = new V3(), P = new V3(), Q = new V3(), up = new V3(0, 1, 0);
  return function actualizar(dt, pos) {
    const quieta = alza === null; a.set(pos.x - base.x, 0, pos.z - base.z).normalize(); b.crossVectors(up, a); const ancha = camara.aspect > 1, D = ancha ? lejos * .93 : lejos, cx = pos.x + a.x * D - b.x * lado, cz = pos.z + a.z * D - b.z * lado;
    let sube = D * .19; for (let k = .12; k < .97; k += .085) { const h = altura(mez(pos.x, cx, k), mez(pos.z, cz, k)) + .75 - pos.y - .9; if (h > 0) sube = Math.max(sube, h / k + .9); }
    sube = Math.min(sube, D * .48); alza = quieta ? sube : mez(alza, sube, 1 - Math.exp(-dt * 2.2));
    a.set(cx, pos.y + alza, cz); b.set(mez(pos.x, cara.x, .45), mez(pos.y + 1, cara.y, ancha ? .62 : .5), mez(pos.z, cara.z, .45)); const s = quieta ? 1 : 1 - Math.exp(-dt * 3.2); P.lerp(a, s); Q.lerp(b, s); camara.position.copy(P); camara.lookAt(Q);
    const vx = cx - pos.x, vz = cz - pos.z;
    for (const d of adornos) {
      const o = d.o.position, q = lim(((o.x - pos.x) * vx + (o.z - pos.z) * vz) / (D * D), 0, 1), R = d.r ??= new THREE.Box3().setFromObject(d.o).getBoundingSphere(new THREE.Sphere()).radius * .8;
      const tapa = q > .03 && q < .97 && Math.hypot(o.x - pos.x - vx * q, o.z - pos.z - vz * q) < R + .5 && d.y + R * 1.6 > mez(pos.y + 1, pos.y + alza, q) - 1.2;
      d.k = mez(d.k, tapa ? 0 : 1, quieta ? 1 : 1 - Math.exp(-dt * 4)); d.o.visible = d.k > .03; d.o.scale.setScalar(d.e * mez(.6, 1, d.k)); o.y = d.y - (1 - d.k) * R * 1.5;
    }
  };
}
/** Mueve a alguien sobre el terreno con la palanca, relativo a la cámara. Regresa {vel, dx, dz} */
export function caminar(quien, { x, y }, camara, altura, dt, { velocidad = 4.4, limite = null } = {}) { // quien: { pos: Vector3, rumbo }
  const f = Math.min(1, Math.hypot(x, y)), p = quien.pos; let vel = 0, dx = 0, dz = 0;
  if (f > .05) {
    const fx = p.x - camara.position.x, fz = p.z - camara.position.z, l = Math.hypot(fx, fz) || 1, u = fx / l, w = fz / l; dx = (u * -y - w * x) / Math.hypot(x, y); dz = (w * -y + u * x) / Math.hypot(x, y);
    vel = velocidad * f / (1 + Math.max(0, (altura(p.x + dx * .5, p.z + dz * .5) - p.y) / .5) * .8); let nx = p.x + dx * vel * dt, nz = p.z + dz * vel * dt;
    if (limite) { const [cx, cz, rx, rz] = limite, e = Math.hypot((nx - cx) / rx, (nz - cz) / rz); if (e > 1) { nx = cx + (nx - cx) / e; nz = cz + (nz - cz) / e; } }
    p.x = nx; p.z = nz; let g = Math.atan2(dx, dz) - quien.rumbo; g = Math.atan2(Math.sin(g), Math.cos(g)); quien.rumbo += g * (1 - Math.exp(-dt * 11));
  }
  p.y = mez(p.y, altura(p.x, p.z), 1 - Math.exp(-dt * 18)); return { vel, dx, dz };
}

const CSS_PELO = `.panel-pelo{position:fixed;z-index:2;left:22px;right:22px;bottom:max(12px,env(safe-area-inset-bottom));max-width:420px;margin:auto;color:#fff1df;font:700 16px/1 ui-rounded,system-ui,sans-serif;text-shadow:0 1px 5px #1b1040}
.panel-pelo label{display:grid;grid-template-columns:72px 1fr 34px;gap:12px;align-items:center;height:44px}
.panel-pelo output{text-align:right;font-variant-numeric:tabular-nums}
.panel-pelo button{display:block;margin:0 auto;padding:0 18px;height:44px;border:0;background:none;color:inherit;font:inherit;text-shadow:inherit;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.panel-pelo input{-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:none;cursor:pointer;touch-action:none}
.panel-pelo input::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(#fff1df,#fff1df) center/3px 100% no-repeat #1b1040b0}
.panel-pelo input::-moz-range-track{height:8px;border-radius:4px;background:linear-gradient(#fff1df,#fff1df) center/3px 100% no-repeat #1b1040b0}
.panel-pelo input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-10px;border-radius:50%;background:var(--perilla,#ffcf3f);box-shadow:0 2px 8px #1b1040a0}
.panel-pelo input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:50%;background:var(--perilla,#ffcf3f);box-shadow:0 2px 8px #1b1040a0}
.panel-pelo :focus-visible{outline:3px solid #fff1df;outline-offset:2px;border-radius:8px}`;
/**
 * Panel para escoger tamaño, largo y tupidez del pelo en vivo. pelajes: uno o varios de K.pelar(), sembrados con «reserva: 2» para que haya pelos de sobra.
 * La marca de en medio es 1, como salió de fábrica. Regresa el elemento, con valores y poner({ tamano, largo, tupidez })
 */
export function panelPelo(pelajes, { padre = document.body, rangos = {}, alCambiar = null } = {}) {
  const L = [].concat(pelajes), R = { tamano: [.4, 2.5], largo: [.2, 4], tupidez: [.1, 2.5], ...rangos }, caja = document.createElement('div'), v = L[0].pelo(), F = {};
  if (!document.getElementById('css-panel-pelo')) { const s = document.createElement('style'); s.id = 'css-panel-pelo'; s.textContent = CSS_PELO; document.head.append(s); }
  const poner = nuevo => {
    Object.assign(v, nuevo); for (const p of L) p.pelo(v);
    for (const k in F) { const [a, b] = R[k], [r, n] = F[k]; r.value = v[k] < 1 ? -Math.log(v[k]) / Math.log(a) : Math.log(v[k]) / Math.log(b); n.value = r.ariaValueText = v[k].toFixed(1); }
    alCambiar?.({ ...v });
  };
  for (const [k, nombre] of [['tamano', 'Tamaño'], ['largo', 'Largo'], ['tupidez', 'Tupidez']]) {
    const fila = document.createElement('label'), r = document.createElement('input'), n = document.createElement('output'), [a, b] = R[k];
    Object.assign(r, { type: 'range', min: -1, max: 1, step: .01 }); r.oninput = () => { const x = Math.abs(r.value) < .04 ? 0 : +r.value; poner({ [k]: x < 0 ? a ** -x : b ** x }); };
    fila.append(nombre, r, n); caja.append(fila); F[k] = [r, n];
  }
  const otra = document.createElement('button'); otra.type = 'button'; otra.textContent = 'Restablecer'; otra.onclick = () => poner({ tamano: 1, largo: 1, tupidez: 1 });
  caja.className = 'panel-pelo'; caja.append(otra); padre.append(caja); poner({}); return Object.assign(caja, { poner, valores: v });
}
