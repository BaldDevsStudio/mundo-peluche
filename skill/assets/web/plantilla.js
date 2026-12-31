// Punto de partida: terreno, un gigante sencillo, viajero, cámara y controles. Cambia lo marcado con ◆
import * as THREE from 'three';
import * as K from './peluche.js';
import * as U from './utileria.js';

const Q = new URLSearchParams(location.search), FOTO = Q.has('foto'), $ = id => document.getElementById(id), lienzo = $('lienzo'), V3 = THREE.Vector3;
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: FOTO });
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(32, 1, .5, 420);
const mundo = K.crearMundo({ renderer, escena, camara, ambiente: 'cobalto', nubes: { arco: 1.7 }, ...(Q.has('n') ? { nivel: +Q.get('n') } : {}) }); // ◆ ambiente
const medir = () => { renderer.setSize(innerWidth, innerHeight, false); camara.aspect = innerWidth / innerHeight; camara.fov = innerWidth > innerHeight ? 30 : 32; camara.updateProjectionMatrix(); };
addEventListener('resize', medir); medir();
await new Promise(r => setTimeout(r, 30)); // deja que se pinte el telón antes de armar

/* ◆ TERRENO: lomas de colores. Las de z grande quedan junto a la cámara (oscuras), las de z chica al fondo (claras) */
const L = K.lomas([
  { x: -9, z: 9, r: 8, rz: 6, h: 3, color: ['#6a1040', '#d8395e'] }, { x: 4, z: 13, r: 8, rz: 5, h: 1.8, color: ['#8a1a48', '#f0586f'] }, { x: 11, z: 6, r: 8, rz: 6, h: 3.2, color: ['#5e0e44', '#e8466a'] },
  { x: -3, z: 3, r: 7, rz: 5, h: 1.9, color: ['#b83a5c', '#ff8a7e'] }, { x: 5, z: 0, r: 6, rz: 5, h: 2.4, color: ['#c04468', '#ffa08c'] }, { x: -13, z: -3, r: 9, h: 4, color: ['#5a2a8c', '#c65aa8'] },
  { x: 14, z: -6, r: 9, h: 4.6, color: ['#6a2a8c', '#e86a9c'] }, { x: 0, z: -8, r: 9, rz: 6, h: 2, color: ['#c0587c', '#ffb0a4'] }, { x: 0, z: 21, r: 14, rz: 5, h: 2.6, color: ['#1c1a54', '#4a5ab8'] },
], { suelo: -1.2, color: '#5a2478' });
const altura = L.altura;

/* ◆ GIGANTE: cuerpo + cabeza aparte para que pueda voltear. Todo se ve hacia +z */
const base = new V3(-2.4, 1.6, -16), gig = new THREE.Group(); gig.position.copy(base); escena.add(gig);
const formaCuerpo = K.esculpir([{ f: 'elipsoide', c: [0, 1, 0], r: [5.4, 5.6, 4.4], color: ['#8a1a5e', '#f0607f'] }, { f: 'elipsoide', c: [0, .4, 1.6], r: [3.9, 4.6, 3.6], color: ['#ffa39c', '#ff9aa8'] }], { suavidad: 1, paso: .32, mezclaColor: .6, alcanceAO: 1.8 });
const cuerpo = K.pelar(formaCuerpo, { fibra: 'melena', escala: .7 }), cabeza = new THREE.Group(); cabeza.position.set(0, 6.2, 1.4); gig.add(cuerpo, cabeza);
const cara = K.pelar(K.esculpir([
  { f: 'elipsoide', c: [0, .4, 0], r: [3.3, 3.1, 2.8], color: ['#e04a74', '#f0607f'] }, { f: 'elipsoide', c: [0, -1.1, 2.1], r: [1.8, 1.1, 1.2], color: '#ffbdb2', k: .5, largo: .35, peso: 1.5 },
], { suavidad: .5, paso: .2, mezclaColor: .3, alcanceAO: 1.2 }), { fibra: 'melena', escala: .55, claros: [[-1.3, .7, 2.5, .8], [1.3, .7, 2.5, .8]] }); cabeza.add(cara);
const ojos = [-1, 1].map(q => { const o = K.ojo({ r: .68, parpado: '#c02654' }); o.position.set(q * 1.3, .7, 2.4); o.rotation.y = q * .15; cabeza.add(o); return o; });
for (const q of [-1, 1]) cabeza.add(K.cuerno([[q * 2.1, 2.2, 0], [q * 3.4, 3.2, .1], [q * 3.7, 4.8, .5]], { r: .55, anillos: 7 }));
const G = U.vida({ cabeza, ojos, respira: cuerpo, pelajes: [cuerpo, cara], giro: .3 });

escena.add(K.pelar(K.terreno({ ancho: 60, fondo: 48, centro: [0, 1], paso: .36, ...L, oclusores: [(x, y, z) => formaCuerpo.distancia(x - base.x, y - base.y, z - base.z)] }), { fibra: 'pasto', escala: .8, trozos: 5 }));

/* ◆ ADORNOS */
const J = U.jardin(escena, altura), azul = U.mata({ color: ['#1e2a7c', '#5a86dc'], semilla: 5 }), dedo = U.dedos({ color: ['#ffa79a', '#b01c44'], alto: 5, semilla: 3 });
J.plantar(azul, -8, 14, 1.5); J.plantar(dedo, 17, -9, 1.1);
for (const [o, x, z, e] of [[azul, 13, 11, 1], [azul, -6, -4, .6], [dedo, -14, -9, 1], [dedo, 9, -16, .9]]) J.plantar(o.copia(), x, z, e, x);

/* VIAJERO, CONTROLES Y CÁMARA */
const viajero = U.viajero(); escena.add(viajero); // ◆ colores
const quien = { pos: new V3(5, altura(5, 1.5), 1.5), rumbo: Math.PI }, pos = quien.pos, rayo = new THREE.Raycaster(), tmp = new V3();
const mando = U.palanca(lienzo, { indicador: $('palanca'), alMover: () => $('pista').classList.add('fuera'), alTocar(x, y) { rayo.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camara); if (rayo.ray.distanceToPoint(cabeza.getWorldPosition(tmp)) < 4) G.sacudir(); } });
const mirar = U.camaraPoster(camara, { altura, base, cara: new V3(base.x, base.y + 6.4, base.z + 4), adornos: J.adornos });

let t = 0, vel = 0, nC = 0, sC = 0;
function cuadro(dt) {
  t += dt; const p = U.caminar(quien, mando.leer(), camara, altura, dt, { limite: [0, 3, 14, 11] }); vel = K.mez(vel, p.vel, 1 - Math.exp(-dt * 12));
  mundo.pisar(pos.x, pos.z, .6, 1, p.dx, p.dz); viajero.position.set(pos.x, pos.y - .03, pos.z); viajero.rotation.y = quien.rumbo; viajero.animar(dt, vel, t);
  mirar(dt, pos); G.actualizar(dt, pos);
  /* ◆ aquí va la regla de tu juego */
  mundo.enfocar(K.mez(pos.x, base.x, .5), pos.y, K.mez(pos.z, base.z, .5) + 3); mundo.actualizar(dt); renderer.render(escena, camara);
  nC++; sC += dt; if (sC > 1) { $('datos').textContent = `${Math.round(nC / sC)} fps · ${Math.round(mundo.pelos / 1000)} mil pelos`; nC = sC = 0; }
}

if (FOTO) { // ?foto&n=1&x=2&z=8&dia=ocaso&limpia → imagen fija para revisar con scripts/foto.mjs
  if (Q.has('x')) pos.set(+Q.get('x'), altura(+Q.get('x'), +Q.get('z')), +Q.get('z')); if (Q.has('dia')) mundo.ambiente(Q.get('dia'));
  for (let i = 0; i < 14; i++) cuadro(.05); renderer.getContext().finish(); if (Q.has('limpia')) document.querySelectorAll('.ui').forEach(e => e.hidden = true); $('telon').remove();
  window.listo = `${mundo.pelos} pelos · ${renderer.info.render.triangles} triángulos · ${renderer.info.render.calls} dibujos`;
} else { $('telon').classList.add('fuera'); let ant = 0; const f = n => { cuadro(Math.min(.2, (n - ant) / 1000 || .016)); ant = n; requestAnimationFrame(f); }; requestAnimationFrame(f); window.listo = 1; }
