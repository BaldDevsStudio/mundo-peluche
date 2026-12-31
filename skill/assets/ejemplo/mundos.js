import * as THREE from 'three';
import * as K from './peluche.js';
import * as U from './utileria.js';
const V3 = THREE.Vector3, lerp = K.mez;
// Cada mundo: hacer(G, paso) arma todo dentro del grupo G; «await paso()» deja respirar a la página para que avance la barra
const curva = (pts, n) => new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))).getSpacedPoints(n).map(p => p.toArray());

export const MUNDOS = [];

/* ══ 1 · Frambuesa: la bestia de los cuernos enroscados ══ */
MUNDOS.push({
  nombre: 'Frambuesa', muestra: ['#ff9a8e', '#d8395e'], dias: ['cobalto', 'ocaso', 'noche'], viento: [.8, .35, .10],
  async hacer(G, paso) {
    const L = K.lomas([
      { x: -9, z: 9, r: 8, rz: 6, h: 3.0, color: ['#6a1040', '#d8395e'] }, { x: 3, z: 12.5, r: 7, rz: 4.5, h: 1.6, color: ['#8a1a48', '#f0586f'] }, { x: 11, z: 8.5, r: 8, rz: 6, h: 3.4, color: ['#5e0e44', '#e8466a'] },
      { x: -3, z: 3, r: 7, rz: 5, h: 1.9, color: ['#b83a5c', '#ff8a7e'] }, { x: 6, z: 1, r: 6, rz: 4.5, h: 2.6, color: ['#c04468', '#ffa08c'] }, { x: -12, z: -1, r: 8, h: 3.6, color: ['#5a2a8c', '#c65aa8'] },
      { x: 15, z: -3, r: 7, h: 5.0, color: ['#6a2a8c', '#e86a9c'] }, { x: 0, z: -6, r: 9, rz: 6, h: 2.0, color: ['#c0587c', '#ffb0a4'] }, { x: 10, z: -11, r: 8, h: 4.4, color: ['#a0509a', '#f7a0b2'] }, { x: -14, z: -11, r: 9, h: 5.0, color: ['#7a4aa8', '#ee86a8'] },
      { x: -4, z: 20, r: 8, rz: 4.5, h: 2.4, color: ['#241a5c', '#4a4ab0'] }, { x: 9, z: 20, r: 8, rz: 4.5, h: 2.8, color: ['#1c1a54', '#3e52b4'] }, { x: -20, z: 8, r: 9, h: 5, color: ['#3a1a6a', '#7a4ab0'] }, { x: 21, z: 8, r: 9, h: 6, color: ['#4a1050', '#c23a72'] }, { x: 25, z: -10, r: 10, h: 7, color: ['#7a3a9c', '#f08ab0'] }, { x: -26, z: -6, r: 10, h: 7, color: ['#5a3a9c', '#d070b8'] }], { suelo: -1.2, color: '#5a2478', manchas: .28 });
    const gp = [-2.4, 2.4, -16.5], E = .66, gig = new THREE.Group(); gig.position.set(...gp); gig.scale.setScalar(E); G.add(gig);
    const cu = K.esculpir([
      { f: 'elipsoide', c: [0, 1.5, 0], r: [8.0, 9, 6.4], color: ['#8a1a5e', '#f0607f'] }, { f: 'elipsoide', c: [0, 0, 2.4], r: [5.6, 7, 5.2], color: ['#ffa39c', '#ff9aa8'], k: 1.2 },
      { f: 'capsula', a: [-6.7, 5, .6], b: [-8.6, -2, 5], ra: 2.7, rb: 2.3, color: ['#b02a62', '#e04a74'] }, { f: 'capsula', a: [6.7, 5, .6], b: [8.6, -2, 5], ra: 2.7, rb: 2.3, color: ['#b02a62', '#e04a74'] },
    ], { suavidad: 1.4, paso: .45, mezclaColor: .9, alcanceAO: 2.6 }); await paso();
    const cuerpo = K.pelar(cu, { fibra: 'melena', escala: 1 }); gig.add(cuerpo); await paso();
    const cab = new THREE.Group(); cab.position.set(0, 9.0, 2.4); gig.add(cab);
    const ce = K.esculpir([
      { f: 'elipsoide', c: [0, .6, 0], r: [4.9, 4.7, 4.2], color: ['#e04a74', '#f0607f'] },
      { f: 'elipsoide', c: [-2.8, -1.5, 2.2], r: [2.1, 1.9, 1.9], color: '#ff8a98', k: .9 }, { f: 'elipsoide', c: [2.8, -1.5, 2.2], r: [2.1, 1.9, 1.9], color: '#ff8a98', k: .9 },
      { f: 'elipsoide', c: [0, -1.9, 3.5], r: [2.5, 1.5, 1.6], color: '#ffbdb2', k: .6, largo: .3, peso: 1.5 },
      { f: 'capsula', a: [-3.4, 2.75, 3.0], b: [-1.2, 3.1, 3.8], ra: .55, rb: .72, color: '#a8184a', k: .5, largo: .7, peso: 1.4 }, { f: 'capsula', a: [3.4, 2.75, 3.0], b: [1.2, 3.1, 3.8], ra: .55, rb: .72, color: '#a8184a', k: .5, largo: .7, peso: 1.4 },
      { f: 'capsula', a: [-1.4, -3.2, 2.8], b: [-1.1, -6.2, 2.8], ra: 1.35, rb: .5, color: ['#ffc8ba', '#ff8fa0'], k: .8, largo: 1.1 }, { f: 'capsula', a: [1.4, -3.2, 2.8], b: [1.1, -6.2, 2.8], ra: 1.35, rb: .5, color: ['#ffc8ba', '#ff8fa0'], k: .8, largo: 1.1 },
    ], { suavidad: .7, paso: .28, mezclaColor: .4, alcanceAO: 1.8 }); await paso();
    const pc = K.pelar(ce, { fibra: 'melena', escala: .85, claros: [[-1.95, .95, 3.9, 1.25], [1.95, .95, 3.9, 1.25], [0, -.6, 4.95, 1.3]], peineEn: (x, y, z, a, b, c, o) => { const d = Math.hypot(x, y + .6, 2), k = K.suave(1, 4, z) * .8; o[0] = x / d * k; o[1] = (y + .6) / d * k * .8; } }); cab.add(pc);
    cab.add(K.liso(K.esculpir([{ f: 'elipsoide', c: [0, -.6, 4.95], r: [1.5, 1.05, .95], color: ['#6d1038', '#c42a58'] }, { f: 'esfera', c: [-.6, -.85, 5.9], r: .3, resta: true, k: .2 }, { f: 'esfera', c: [.6, -.85, 5.9], r: .3, resta: true, k: .2 }], { paso: .12 }), { roughness: .5 }));
    const ojos = [-1, 1].map(q => { const o = K.ojo({ r: 1.05, parpado: '#c02654', escala: 1.7, pupila: .42 }); o.position.set(q * 1.95, .95, 3.72); o.rotation.y = q * .14; cab.add(o); return o; }); await paso();
    const focos = [], orejas = [];
    for (const q of [-1, 1]) {
      const p = []; for (let i = 0; i <= 12; i++) { const a = -.5 + i * .52, R = 2.7 * (1 - i * .052); p.push([q * (3.3 + i * .27), 2.4 + R * Math.sin(a), 1 - R * Math.cos(a) * .9]); }
      cab.add(K.cuerno(p, { r: 1.0, punta: .12, anillos: 15, color: ['#a07a5c', '#fff0d0'] }));
      for (const i of q < 0 ? [3.6, 7.6] : [2.6, 5.6, 9.2]) { const j = Math.floor(i), k = i - j; focos.push({ padre: cab, p: new V3(lerp(p[j][0], p[j + 1][0], k) + q * 1.0, lerp(p[j][1], p[j + 1][1], k) + .75, lerp(p[j][2], p[j + 1][2], k) + .7) }); }
      cab.add(K.cuerno([[q * 1.35, -2.9, 4.1], [q * 1.5, -2.5, 4.8], [q * 1.55, -1.7, 5.0]], { r: .32, punta: .05, anillos: 0, color: ['#e8d2b0', '#fff4dc'] }));
      const or = new THREE.Group(); or.position.set(q * 4.2, .9, .6); or.add(K.pelar(K.esculpir([{ f: 'elipsoide', c: [q * 1.5, -1.1, 0], r: [1.9, .95, .5], rot: [0, 0, q * -38], color: ['#ff9aa8', '#c83a68'] }], { paso: .22 }), { fibra: 'melena', escala: .7 })); cab.add(or); orejas.push(or);
    } await paso();
    const te = K.terreno({ ancho: 64, fondo: 50, centro: [0, 1], paso: .36, ...L, oclusores: [(x, y, z) => cu.distancia((x - gp[0]) / E, (y - gp[1]) / E, (z - gp[2]) / E) * E] }); await paso();
    G.add(K.pelar(te, { fibra: 'pasto', escala: .8, trozos: 5 })); await paso();
    const A = L.altura, J = U.jardin(G, A), m1 = U.mata({ color: ['#a83a6a', '#ff9a90'], semilla: 2 }), m2 = U.mata({ color: ['#1e2a7c', '#5a86dc'], semilla: 5 }), m3 = U.mata({ color: ['#4a2a8c', '#b08ae0'], semilla: 8 });
    J.plantar(m1, 12.4, 13.6, 1.5); J.plantar(m2, -7.8, 15.2, 1.7); J.plantar(m3, -10.6, 12.2, 1.05);
    for (const [m, x, z, e, g] of [[m1, -12.4, 9.5, 1.1, 2], [m2, 14.2, 10.8, 1.0, 1], [m3, 9.8, 15.4, .9, 3], [m2, -5.2, 17.2, .8, 2], [m1, -4.8, 16.2, .9, 4], [m3, -8.6, .8, .7, 1], [m3, 1.2, .2, .42, 2], [m1, 8.8, -3.4, .8, 2], [m2, -6.4, -5.4, .7, 5], [m3, 13.4, 1.8, .8, 1], [m2, 3.4, -6.0, .5, 3]]) J.plantar(m.copia(), x, z, e, g); await paso();
    const d1 = U.dedos({ color: ['#ffa79a', '#b01c44'], alto: 5, n: 6, semilla: 3 }), d2 = U.dedos({ color: ['#4a6ab8', '#8fc0d0'], alto: 7, n: 6, semilla: 7, escala: 2, grosor: 1, abre: 2.3 });
    J.plantar(d1, 17.5, -8.5, 1.1); J.plantar(d2, 20, -20, 1.7, 0, 1);
    for (const [m, x, z, e, g] of [[d1, -13, -7, .95, 2], [d1, 18, 1, .9, 4], [d1, -18.5, 2, .8, 1], [d2, -17, -19, 1.5, 2], [d2, 29, -12, 1.6, 4], [d2, -30, -10, 1.7, 1], [d1, 8.6, -15, .8, 5]]) J.plantar(m.copia(), x, z, e, g, .4);
    return { altura: A, adornos: J.adornos, focos, vida: { cabeza: cab, ojos, orejas, respira: cuerpo, pelajes: [cuerpo, pc], giro: .32 }, base: new V3(...gp), cara: new V3(gp[0], gp[1] + 9 * E, gp[2] + 6 * E), inicio: [5.6, 1.6], limite: [0, 3, 14, 11], luces: [[-4.5, 4.4], [9.5, 5.2], [.8, -4.2], [-9.5, 7.4], [12.4, -1.6]] };
  }
});

/* ══ 2 · Musgo: el dragón que es una loma ══ */
MUNDOS.push({
  nombre: 'Musgo', muestra: ['#c3c23a', '#5f7a1c'], dias: ['dia', 'ocaso', 'noche'], viento: [.7, .4, .13],
  async hacer(G, paso) {
    const v1 = ['#4a4414', '#a39c34'], v2 = ['#5a4a16', '#c2ae3c'], v3 = ['#38421a', '#86943a'], ro = ['#7a1a2c', '#f0686a'], rs = ['#c05a78', '#ffb4ac'];
    const L = K.lomas([
      { x: -8, z: 10, r: 8, rz: 5.5, h: 2.8, color: v2 }, { x: 4, z: 12.5, r: 8, rz: 5, h: 1.8, color: v1 }, { x: 12, z: 7.5, r: 7, rz: 6, h: 3.4, color: v3 }, { x: -2, z: 4, r: 7, rz: 5, h: 2.0, color: v3 }, { x: 6.5, z: 1.2, r: 6.5, rz: 5, h: 2.7, color: v2 },
      { x: -12, z: 0, r: 8, h: 4.0, color: v1 }, { x: 15, z: -4, r: 7, h: 4.6, color: v1 }, { x: 1, z: -6, r: 9, rz: 6, h: 2.2, color: v2 }, { x: 10, z: -12, r: 8, h: 4.6, color: v3 }, { x: -11, z: -13, r: 11, h: 7.0, color: v3 },
      { x: -5, z: 20, r: 8, rz: 4.5, h: 2.6, color: ro }, { x: 9, z: 20, r: 8, rz: 4.5, h: 2.4, color: ro }, { x: -21, z: 8, r: 9, h: 5, color: v3 }, { x: 21, z: 7, r: 9, h: 5.6, color: v2 }, { x: 25, z: -10, r: 10, h: 7, color: v3 }, { x: -26, z: -6, r: 10, h: 7, color: v1 }], { suelo: -1.2, color: '#3a3a10', manchas: .3 });
    const gp = [-3.5, 3.6, -15.5], gig = new THREE.Group(); gig.position.set(...gp); G.add(gig);
    const ve = ['#4c5a1e', '#97a53c'], cr = '#e8d8b4', col = curva([[-9, .5, -2.4], [-8.2, 4.4, -2.0], [-5.4, 7.4, -1.2], [-2.2, 7.6, .4], [.2, 6.4, 1.6]], 12), P = [{ f: 'elipsoide', c: [-9.6, -1.6, -3], r: [6.6, 4.6, 4.6], color: ve }];
    for (let i = 0; i < 12; i++) { const a = col[i], b = col[i + 1], r = k => lerp(2.5, 1.35, k / 12); P.push({ f: 'capsula', a, b, ra: r(i), rb: r(i + 1), color: ['#5f7026', '#8b9c36'], k: .5 }); P.push({ f: 'capsula', a: [a[0] + .5, a[1] - r(i) * .55, a[2] + .4], b: [b[0] + .35, b[1] - r(i + 1) * .55, b[2] + .4], ra: r(i) * .62, rb: r(i + 1) * .62, color: cr, k: .3, largo: .35, peso: 1.2 }); }
    const cu = K.esculpir(P, { suavidad: .9, paso: .34, mezclaColor: .35, alcanceAO: 1.8 }); await paso();
    const cuerpo = K.pelar(cu, { fibra: 'pasto', escala: .85, caida: .5 }); gig.add(cuerpo); await paso();
    const cab = new THREE.Group(); cab.position.set(.7, 6.5, 2.2); cab.scale.setScalar(1.42); gig.add(cab);
    const ce = K.esculpir([
      { f: 'elipsoide', c: [0, .35, 0], r: [1.8, 1.6, 1.7], color: ['#71802c', '#a3ae44'] }, { f: 'caja', c: [0, -.38, 1.95], m: [1.3, .66, 1.35], r: .6, color: ['#7f8c34', '#b0b850'], k: .8, largo: .75 }, { f: 'caja', c: [0, -1.22, 1.75], m: [1.12, .36, 1.35], r: .34, color: cr, k: .18, largo: .4, peso: 1.2 },
      { f: 'capsula', a: [-1.5, 1.75, .7], b: [-.7, 1.85, 1.15], ra: .22, rb: .28, color: '#4c5a1e', k: .25 }, { f: 'capsula', a: [1.5, 1.75, .7], b: [.7, 1.85, 1.15], ra: .22, rb: .28, color: '#4c5a1e', k: .25 }, { f: 'elipsoide', c: [-1.15, -.55, .9], r: [.7, .6, .8], color: '#e8a08a', k: .5, largo: .6 }, { f: 'elipsoide', c: [1.15, -.55, .9], r: [.7, .6, .8], color: '#e8a08a', k: .5, largo: .6 },
      { f: 'esfera', c: [-.5, .02, 3.28], r: .2, resta: true, k: .15 }, { f: 'esfera', c: [.5, .02, 3.28], r: .2, resta: true, k: .15 },
    ], { suavidad: .4, paso: .13, mezclaColor: .16, alcanceAO: .9 }); await paso();
    const pc = K.pelar(ce, { fibra: 'pasto', escala: .52, caida: .3, claros: [[-.95, .98, 1.4, .72], [.95, .98, 1.4, .72], [-.5, .02, 3.28, .26], [.5, .02, 3.28, .26]], peine: [0, 0, -.6] }); cab.add(pc);
    const ojos = [-1, 1].map(q => { const o = K.ojo({ r: .66, parpado: '#66742a', iris: '#2a1a14', aro: '#e8963a', blanco: '#fff6dc', escala: .9, pupila: .44 }); o.position.set(q * .93, .98, 1.12); o.rotation.y = q * .2; cab.add(o); return o; });
    for (let i = 0; i < 4; i++) for (const q of [-1, 1]) cab.add(K.cuerno([[q * (.35 + i * .24), -.92, 3.12 - i * .38 - (i > 1 ? .2 : 0)], [q * (.36 + i * .25), -1.24, 3.2 - i * .38 - (i > 1 ? .2 : 0)]], { r: .1, punta: .02, anillos: 0, color: ['#fff4dc', '#fff9ea'], paso: .04 })); await paso();
    const focos = [], orejas = [];
    for (const q of [-1, 1]) { // astas de rama con hojas
      const a = [[q * .7, 1.3, -.2], [q * 1.3, 2.5, -.7], [q * 1.5, 3.6, -.6], [q * 1.2, 4.6, -.3]], b = [[q * 1.35, 2.6, -.7], [q * 2.2, 3.2, -.5], [q * 2.7, 4.0, -.2]]; for (const [p, r] of [[a, .26], [b, .18]]) cab.add(K.cuerno(p, { r, punta: .05, anillos: 5, color: ['#6a4632', '#c9a582'], paso: .07 }));
      focos.push({ padre: cab, p: new V3(q * 1.2, 4.95, -.3) }, { padre: cab, p: new V3(q * 2.8, 4.3, -.1) });
      const or = new THREE.Group(); or.position.set(q * 1.55, .75, -.5); or.add(K.pelar(K.esculpir([{ f: 'elipsoide', c: [q * .85, .1, -.2], r: [1.1, .42, .16], rot: [0, q * 20, q * 14], color: ['#f0a890', '#7f9f30'] }], { paso: .1 }), { fibra: 'pasto', escala: .4 })); cab.add(or); orejas.push(or);
    } focos.splice(2, 0, { padre: cab, p: new V3(0, 2.6, .1) });
    for (let i = 1; i < 12; i++) { const a = col[i], b = col[i - 1], n = new V3(b[1] - a[1], a[0] - b[0], 0).normalize().multiplyScalar(-1); if (n.y < 0 && i > 3) n.negate(); const r = lerp(2.5, 1.35, i / 12), s = lerp(1.25, .6, i / 12); gig.add(K.cuerno([[a[0] + n.x * r * .8, a[1] + n.y * r * .8, a[2]], [a[0] + n.x * (r + s * .6), a[1] + n.y * (r + s * .6), a[2] - .05], [a[0] + n.x * (r + s) - .25, a[1] + n.y * (r + s), a[2] - .1]], { r: s * .34, punta: .04, anillos: 3, color: ['#b59a78', '#fff0d4'], paso: s * .1 })); } await paso();
    const te = K.terreno({ ancho: 64, fondo: 50, centro: [0, 1], paso: .36, ...L, oclusores: [(x, y, z) => cu.distancia(x - gp[0], y - gp[1], z - gp[2])] }); await paso();
    G.add(K.pelar(te, { fibra: 'pasto', escala: .62, densidad: 95, caos: .8, trozos: 5 })); await paso();
    const A = L.altura, J = U.jardin(G, A), casa = U.casita({ alto: 3.4 }); casa.position.set(-14.6, 6.15, -18.6); casa.rotation.y = .5; G.add(casa);
    const c1 = U.cipres({ semilla: 2 }), h1 = U.hongo({ semilla: 3 }), h2 = U.hongo({ alto: 2, ancho: 1.3, color: ['#ffb09a', '#f0503c'], semilla: 6, pico: .4 }), b1 = U.bonsai({ semilla: 4 }), b2 = U.bonsai({ copa: ['#7a2410', '#e0683a'], semilla: 9 }), m1 = U.mata({ color: ['#7a1a2a', '#ff7a6a'], fibra: 'pasto', escala: .7, semilla: 2 }), m2 = U.mata({ color: ['#5a5a12', '#d8c83a'], fibra: 'musgo', escala: 1.2, semilla: 5 }), d1 = U.dedos({ color: ['#ffd0c4', '#f08a94'], alto: 11, n: 6, semilla: 3, escala: 2.4, grosor: 1.5, abre: 3 }); await paso();
    J.plantar(h1, 12.2, 10.4, 1.25, 1); J.plantar(b1, -11.2, 8.4, 1.15); J.plantar(d1, 20, -24, 1.2, 0, 1.5); J.plantar(c1, -9.4, -3.4, 1.1); J.plantar(h2, 9.4, 12.6, .9, 2); J.plantar(b2, 14.4, .4, 1.0, 1); J.plantar(m1, -8.6, 15.4, 1.6); J.plantar(m2, 1.4, .6, .5);
    for (const [m, x, z, e, g] of [[h1, -13.4, 11.4, .9, 3], [h2, -10.2, 13.0, .8, 1], [h1, 17, -6, 1.0, 2], [h2, -4.4, -4.6, .55, 4], [b1, 10.6, -9.6, 1.0, 2], [c1, 12.6, -8.4, 1.1, 1], [c1, 16.4, 4.4, 1, 2], [c1, -14.6, -5.6, 1.3, 3], [c1, -15.6, -4.0, 1.0, 3], [c1, -11.4, -15.4, 1.3, 3], [b1, -19, -14, 1.2, 1], [m1, 12.6, 15.8, 1.5, 2], [m1, 4.4, 17.2, .9, 4], [m2, 7.6, 7.8, .7, 1], [m2, -6.4, 6.6, .55, 3], [m2, -7.4, -1.4, .7, 4], [d1, -27, -24, 1.3, 2], [d1, 33, -14, 1.4, 4], [d1, 9, -36, 1.0, 1], [c1, 8.2, -3.6, .7, 1]]) J.plantar(m.copia(), x, z, e, g);
    return { altura: A, adornos: J.adornos, focos, vida: { cabeza: cab, ojos, orejas, respira: cuerpo, pelajes: [cuerpo, pc], giro: .5 }, casa, base: new V3(-2, gp[1], -14), cara: new V3(-3.2, 10.0, -13.5), inicio: [6.4, 1.4], limite: [0, 3, 14, 11], luces: [[-4.4, 4.6], [9.8, 4.4], [2.2, -4.2], [-8.4, 8.2], [12.6, -2.2]] };
  }
});

/* ══ 3 · Algodón: la cabeza que carga un faro ══ */
MUNDOS.push({
  nombre: 'Algodón', muestra: ['#fff0ea', '#7f93e0'], dias: ['azul', 'ocaso', 'noche'], viento: [.8, .2, .09],
  async hacer(G, paso) {
    const r1 = ['#7a1440', '#f0607a'], r2 = ['#a8325c', '#ff9a94'], az = ['#2c3a7c', '#a8b8f0'], li = ['#6a5ab0', '#e8b8dc'];
    const L = K.lomas([
      { x: -8, z: 10, r: 9, rz: 5, h: 2.6, giro: 12, color: r1 }, { x: 4, z: 13, r: 9, rz: 4.5, h: 1.6, giro: -8, color: r2 }, { x: 12, z: 8, r: 8, rz: 6, h: 3.6, color: az }, { x: -2, z: 4, r: 8, rz: 4.5, h: 1.9, giro: 10, color: r2 }, { x: 6.5, z: 1, r: 6.5, rz: 5, h: 2.8, color: r1 },
      { x: -12, z: -1, r: 8, h: 3.4, color: li }, { x: 15, z: -4, r: 7, h: 4.6, color: r2 }, { x: 0, z: -7, r: 9, rz: 6, h: 1.8, color: li }, { x: 10, z: -12, r: 8, h: 4.2, color: r1 }, { x: -14, z: -13, r: 9, h: 4.4, color: r2 },
      { x: -5, z: 20, r: 8, rz: 4.5, h: 2.6, color: ['#16325c', '#4a7ab8'] }, { x: 9, z: 20, r: 8, rz: 4.5, h: 2.6, color: ['#14404c', '#5a9aa0'] }, { x: -21, z: 8, r: 9, h: 5, color: az }, { x: 21, z: 7, r: 9, h: 5.6, color: li }, { x: 25, z: -10, r: 10, h: 6, color: r2 }, { x: -26, z: -6, r: 10, h: 6, color: r1 }], { suelo: -1.2, color: '#5a3a8c', manchas: .22 });
    const gp = [-3.6, 1.5, -16.5], gig = new THREE.Group(); gig.position.set(...gp); G.add(gig);
    const cu = K.esculpir([{ f: 'elipsoide', c: [-2.6, -3.2, -2.4], r: [8.6, 6.6, 6.0], color: ['#ffd2c8', '#c9bdf0'] }, { f: 'capsula', a: [-.6, -1, -.6], b: [.2, 7.2, .4], ra: 4.4, rb: 2.6, color: ['#e8c4dc', '#cfc2f6'], k: 3.4 }, { f: 'elipsoide', c: [.4, 1.2, 1.9], r: [2.9, 5.4, 2.4], color: ['#ffb4b0', '#ffe9e0'], k: 2.4 }], { suavidad: 1.6, paso: .38, mezclaColor: 1.1, alcanceAO: 2 }); await paso();
    const cuerpo = K.pelar(cu, { fibra: 'melena', escala: .62 }); gig.add(cuerpo); await paso();
    const cab = new THREE.Group(); cab.position.set(.3, 8.2, .8); gig.add(cab);
    const ce = K.esculpir([
      { f: 'elipsoide', c: [0, 1.1, -.4], r: [3.3, 2.7, 3.0], color: ['#e4d6f8', '#6f8ee0'] }, { f: 'caja', c: [0, .1, 3.2], m: [2.1, 1.5, 1.9], r: 1.0, color: ['#ffd9d2', '#8fb4d8'], k: 1.4 }, { f: 'caja', c: [0, -1.75, 2.9], m: [2.0, .8, 1.9], r: .6, color: ['#ffb8b0', '#ffe4da'], k: .22, peso: 1.2 },
      { f: 'elipsoide', c: [-2.3, -.3, 1.2], r: [1.2, 1.1, 1.3], color: '#ffb0b8', k: .8 }, { f: 'elipsoide', c: [2.3, -.3, 1.2], r: [1.2, 1.1, 1.3], color: '#ffb0b8', k: .8 }, { f: 'esfera', c: [-.85, .75, 5.0], r: .32, resta: true, k: .25 }, { f: 'esfera', c: [.85, .75, 5.0], r: .32, resta: true, k: .25 },
    ], { suavidad: .6, paso: .22, mezclaColor: .3, alcanceAO: 1.4 }); await paso();
    const pc = K.pelar(ce, { fibra: 'melena', escala: .5, caida: .6, peine: [0, 0, -.5], claros: [[-1.6, 2.35, 2.1, 1.0], [1.6, 2.35, 2.1, 1.0], [-.85, .75, 5, .4], [.85, .75, 5, .4]] }); cab.add(pc);
    const ojos = [-1, 1].map(q => { const o = K.ojo({ r: .82, parpado: '#7f98e0', iris: '#20142c', aro: '#ff7f94', escala: 1.1, pupila: .44 }); o.position.set(q * 1.5, 2.4, 1.85); o.rotation.y = q * .2; cab.add(o); return o; });
    for (const [x, z] of [[-1.2, 4.6], [1.2, 4.6], [-1.85, 3.4], [1.85, 3.4], [-1.9, 2.2], [1.9, 2.2]]) cab.add(K.cuerno([[x, -1.0, z], [x * 1.02, -.42, z + .06]], { r: .19, punta: .03, anillos: 0, color: ['#fff4e4', '#fffaf0'], paso: .06 })); await paso();
    const focos = [], orejas = [], esp = [[-2.1, 3.4, -.4, 1.5], [2.1, 3.4, -.4, 1.5], [-2.9, 2.5, -1.6, 1.25], [2.9, 2.5, -1.6, 1.25], [0, 3.5, 1.2, 1.0]];
    for (const [x, y, z, h] of esp) { cab.add(K.cuerno([[x * .82, y - .5, z], [x, y + h * .5, z - .08], [x * 1.06, y + h, z - .3]], { r: h * .32, punta: .07, anillos: 4, color: ['#c9a48a', '#fff0dc'], paso: h * .1 })); focos.push({ padre: cab, p: new V3(x * 1.08, y + h + .32, z - .35) }); }
    for (const [x, y, z, s] of [[-2.3, 6.3, -1, 1.3], [-3.0, 4.6, -1.1, 1.5], [-4.1, 3.0, -1.4, 1.6], [-6.0, 2.1, -1.8, 1.4]]) gig.add(K.cuerno([[x + .5, y - .4, z], [x - s * .45, y + s * .5, z], [x - s * 1.1, y + s * .95, z - .1]], { r: s * .34, punta: .08, anillos: 4, color: ['#c9a48a', '#fff0dc'], paso: .13 }));
    for (const q of [-1, 1]) { const or = new THREE.Group(); or.position.set(q * 3.0, .9, -.6); or.add(K.pelar(K.esculpir([{ f: 'elipsoide', c: [q * 1.0, -.5, 0], r: [1.3, .62, .3], rot: [0, 0, q * -26], color: ['#ffb8c0', '#8f9fe8'] }], { paso: .15 }), { fibra: 'melena', escala: .4 })); cab.add(or); orejas.push(or); }
    const casa = U.faro({ alto: 4.4 }); casa.position.set(0, 3.3, -1.3); cab.add(casa); await paso();
    const te = K.terreno({ ancho: 64, fondo: 50, centro: [0, 1], paso: .36, ...L, oclusores: [(x, y, z) => cu.distancia(x - gp[0], y - gp[1], z - gp[2])] }); await paso();
    G.add(K.pelar(te, { fibra: 'pasto', escala: .55, densidad: 105, trozos: 5, peine: [.5, 0, .2] })); await paso();
    const A = L.altura, J = U.jardin(G, A), d1 = U.dedos({ color: ['#ffc0b0', '#e04a6a'], alto: 4.5, n: 7, semilla: 3 }), d2 = U.dedos({ color: ['#7a2a5c', '#ff8f94'], alto: 3, n: 5, semilla: 11 }), n1 = U.mata({ color: ['#c8b8e8', '#fff4ec'], fibra: 'felpa', escala: 1.9, semilla: 4, bolas: 6 }), m1 = U.mata({ color: ['#2a3a8c', '#7fa0f0'], semilla: 5 }), c1 = U.cipres({ color: ['#6a1430', '#e04a4c'], semilla: 2 }); await paso();
    J.plantar(d1, 5.6, -13, 1.1); J.plantar(d2, -9.8, -7.4, 1.2); J.plantar(n1, -11.4, 12.6, 1.9); J.plantar(m1, 13.2, 12.6, 1.5); J.plantar(c1, 16.0, 1.2, 1.2);
    for (const [m, x, z, e, g] of [[d1, 13.6, -8, 1.1, 2], [d1, -15, -9, 1.2, 1], [d2, 9, -8.4, .9, 3], [d2, 19, -2, 1.3, 1], [d1, -21, -2, 1.1, 4], [n1, 8.8, 17, 1.6, 2], [n1, 24, -20, 4.4, 1], [n1, -28, -20, 5, 3], [n1, 38, -12, 4, 2], [m1, -7.4, 17.4, 1.3, 1], [m1, -8.2, 2.4, .6, 2], [c1, 15.0, 2.8, 1, 2], [c1, -13.4, 5.6, 1.1, 1], [c1, -12.4, 6.6, .8, 1], [n1, 1.0, .8, .4, 3], [n1, -5.6, -4.8, .7, 1]]) J.plantar(m.copia(), x, z, e, g, .3);
    return { altura: A, adornos: J.adornos, focos, vida: { cabeza: cab, ojos, orejas, respira: cuerpo, pelajes: [cuerpo, pc], giro: .34 }, casa, base: new V3(...gp), cara: new V3(gp[0] + .4, gp[1] + 8.4, gp[2] + 5), inicio: [6.4, 1.2], limite: [0, 3, 14, 11], luces: [[-4.6, 4.6], [10, 5.4], [1.6, -4.8], [-8.6, 8.4], [12.4, -2.6]] };
  }
});
