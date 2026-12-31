// Ejemplo completo: junta cinco luces y préndele los cuernos al gigante mientras cae la noche. Tres mundos.
import * as THREE from 'three';
import * as K from './peluche.js';
import * as U from './utileria.js';
import { MUNDOS } from './mundos.js';

const Q = new URLSearchParams(location.search), FOTO = Q.has('foto'), V3 = THREE.Vector3, { mez, lim, suave } = K, $ = id => document.getElementById(id), lienzo = $('lienzo');
let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: FOTO }); } catch (e) { $('telon').textContent = 'Este navegador no puede dibujar el mundo: le falta WebGL 2.'; throw e; }
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(32, 1, .5, 420), pocoMov = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mundo = K.crearMundo({ renderer, escena, camara, ambiente: 'cobalto', grano: .05, recupera: 14, radioSombra: 24, nubes: { n: 6, alto: [22, 52], ancho: 40, semilla: 6, arco: 1.7 }, ...(Q.has('n') ? { nivel: +Q.get('n') } : {}) });
const medir = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camara.aspect = w / h; camara.fov = w > h ? 30 : 32; camara.updateProjectionMatrix(); }; addEventListener('resize', medir); medir();

/* ───────── personajes y luces ───────── */
const quien = { pos: new V3(), rumbo: Math.PI }, pos = quien.pos, viajero = U.viajero(); escena.add(viajero);
const N = 70, bichos = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)), new THREE.PointsMaterial({ map: U.halo(), size: .55, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); bichos.frustumCulled = false; escena.add(bichos);
const sitio = Array.from({ length: N }, (_, i) => { const r = K.azar(i + 40); return [(r() - .5) * 34, r() * 5 + .6, (r() - .5) * 30, r() * 6.28, .4 + r()]; });
let grupo = null, M = null, G = null, mirar = null, idx = 0, t = 0, juntas = 0, cargando = true, luces = []; const a = new V3(), b = new V3();
const pintarPuntos = () => { $('puntos').innerHTML = luces.map((l, i) => `<i class="${i < juntas ? 'si' : ''}"></i>`).join(''); $('puntos').setAttribute('aria-label', `${juntas} de ${luces.length} luces`); };

async function cargar(i) {
  cargando = true; $('telon').classList.remove('fuera'); $('fin').hidden = true; let n = 0; const barra = $('barra').style; barra.width = '0';
  const paso = async () => { barra.width = Math.min(100, ++n * 9) + '%'; if (!FOTO) await new Promise(r => setTimeout(r, 0)); };
  if (!FOTO) await new Promise(r => setTimeout(r, grupo ? 260 : 30)); if (grupo) K.soltar(grupo);
  idx = i; const d = MUNDOS[i]; grupo = new THREE.Group(); escena.add(grupo); M = await d.hacer(grupo, paso); mundo.ambiente(d.dias[0]); mundo.viento(d.viento[0], d.viento[1], d.viento[2] * (pocoMov ? .3 : 1));
  G = U.vida(M.vida); mirar = U.camaraPoster(camara, M); juntas = 0; pos.set(M.inicio[0], M.altura(...M.inicio), M.inicio[1]); quien.rumbo = Math.PI + .2;
  luces = M.luces.map(([x, z], k) => { const m = U.lucecita(); m.position.set(x, M.altura(x, z) + .75, z); grupo.add(m); return { m, k, estado: 0, t: 0, x, z, de: new V3() }; });
  document.querySelectorAll('.parche').forEach((e, k) => e.setAttribute('aria-pressed', k === i)); pintarPuntos(); barra.width = '100%'; cargando = false; $('telon').classList.add('fuera');
}

/* ───────── controles ───────── */
const rayo = new THREE.Raycaster(), mando = U.palanca(lienzo, {
  indicador: $('palanca'), alMover: () => $('pista').classList.add('fuera'),
  alTocar(x, y) { if (cargando) return; rayo.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camara); M.vida.cabeza.getWorldPosition(a); if (rayo.ray.distanceToPoint(a) < 5) G.sacudir(); },
});

/* ───────── las luces: en el piso → volando → en el gigante ───────── */
function lucir(dt) {
  const d = MUNDOS[idx], noche = lim(1 - (mundo.hoy.n[0] - .62) / 1.3); let cerca = null, dm = 1e9; const lado = [[0, new V3()], [0, new V3()]];
  for (const l of luces) {
    const m = l.m;
    if (l.estado === 0) {
      m.position.y = M.altura(l.x, l.z) + .78 + Math.sin(t * 1.7 + l.k) * .13; mundo.pisar(l.x, l.z, .8, .8); const e = Math.hypot(pos.x - l.x, pos.z - l.z); // el pelo se abre como nido
      if (e < 1.15) { l.estado = 1; l.t = 0; l.de.copy(m.position); l.n = juntas++; pintarPuntos(); $('pista').classList.add('fuera'); if (juntas === 2) mundo.ambiente(d.dias[1], 5); if (juntas === 4) mundo.ambiente(d.dias[2], 6); }
      if (e < dm) { dm = e; cerca = l; }
    } else if (l.estado === 1) {
      l.t += dt / 1.7; const k = suave(0, 1, l.t), f = M.focos[l.n]; f.padre.localToWorld(b.copy(f.p)); m.position.lerpVectors(l.de, b, k); m.position.y += Math.sin(k * Math.PI) * 5; cerca = l; dm = 0;
      if (l.t >= 1) { l.estado = 2; f.padre.add(m); m.position.copy(f.p); m.scale.setScalar(1.7 / f.padre.getWorldScale(a).x); G.sacudir(); if (luces.every(q => q.estado === 2)) { M.casa?.encender?.(1); G.fiesta = true; setTimeout(() => { $('fin').hidden = false; }, 2600); } }
    } else { m.getWorldPosition(b); const q = lado[M.focos[l.n].p.x < 0 ? 0 : 1]; q[0]++; q[1].add(b); }
    m.halo.scale.setScalar((l.estado === 2 ? 1.9 : 2.3) * (1 + .1 * Math.sin(t * 5 + l.k * 2)) * mez(.85, 1.35, noche)); m.halo.material.opacity = mez(.75, 1, noche);
  }
  if (G.fiesta) G.contento = Math.min(1, G.contento + dt * .5);
  // cuatro lámparas: linterna, luz más cercana y los dos lados del gigante
  const p = viajero.posFarol(), A = '#000'; mundo.luz(0, p.x, p.y, p.z, '#ffbe6a', mez(3, 9.5, noche), mez(.25, 3.4, noche));
  if (cerca) { cerca.m.getWorldPosition(b); mundo.luz(1, b.x, b.y + .3, b.z, '#ffd27a', mez(3.2, 7, noche), mez(1.1, 3, noche)); } else mundo.luz(1, 0, 0, 0, A, 0);
  lado.forEach(([n, v], i) => { if (n) { v.multiplyScalar(1 / n); mundo.luz(2 + i, v.x, v.y + .3, v.z + 1.4, '#ffc46e', mez(5, 13, noche), mez(.5, 1.5, noche) * Math.sqrt(n)); } else mundo.luz(2 + i, 0, 0, 0, A, 0); });
  bichos.visible = noche > .02; bichos.material.opacity = noche * .9; if (bichos.visible) { const P = bichos.geometry.attributes.position; sitio.forEach(([x, y, z, f, v], i) => { const X = x + Math.sin(t * .4 * v + f) * 1.6, Z = z + Math.cos(t * .33 * v + f) * 1.6; P.setXYZ(i, X, M.altura(X, Z) + y + Math.sin(t * v + f) * .5, Z); }); P.needsUpdate = true; }
}

/* ───────── cada cuadro ───────── */
let vel = 0, nC = 0, sC = 0;
function cuadro(dt) {
  if (cargando) return; t += dt;
  const p = U.caminar(quien, mando.leer(), camara, M.altura, dt, { limite: M.limite }); vel = mez(vel, p.vel, 1 - Math.exp(-dt * 12)); mundo.pisar(pos.x, pos.z, p.vel ? .62 : .5, p.vel ? 1 : .9, p.dx, p.dz);
  viajero.position.set(pos.x, pos.y - .03, pos.z); viajero.rotation.y = quien.rumbo; viajero.animar(dt, vel, t);
  mirar(dt, pos); G.actualizar(dt, pos); lucir(dt);
  mundo.enfocar(mez(pos.x, M.base.x, .5), pos.y, mez(pos.z, M.base.z, .5) + 3); mundo.actualizar(dt); renderer.render(escena, camara);
  nC++; sC += dt; if (sC > 1) { $('datos').textContent = `${Math.round(nC / sC)} fps · ${Math.round(mundo.pelos / 1000)} mil pelos a la vez`; nC = sC = 0; }
}

/* ───────── interfaz y arranque ───────── */
$('mundos').innerHTML = MUNDOS.map((m, i) => `<button class="parche" style="--a:${m.muestra[0]};--b:${m.muestra[1]}" aria-label="Mundo ${m.nombre}" data-i="${i}"></button>`).join('');
$('mundos').addEventListener('click', e => { const p = e.target.closest('[data-i]'); if (p && !cargando && +p.dataset.i !== idx) cargar(+p.dataset.i); });
$('otro').addEventListener('click', () => cargar((idx + 1) % MUNDOS.length));
if (Q.has('prueba')) window.prueba = { pos, mundo, camara, get luces() { return luces; }, get M() { return M; }, get juntas() { return juntas; }, get cargando() { return cargando; } };

if (FOTO) { // ?foto&m=0&n=1&luces=5&dia=noche&x=2&z=8&limpia → una imagen fija para revisar
  const t0 = performance.now(); await cargar(+(Q.get('m') ?? 0)); const tc = performance.now() - t0 | 0; if (Q.has('x')) pos.set(+Q.get('x'), M.altura(+Q.get('x'), +Q.get('z')), +Q.get('z'));
  for (let i = 0; i < +(Q.get('luces') ?? 0); i++) { luces[i].estado = 1; luces[i].t = 1; luces[i].n = juntas++; } pintarPuntos(); if (Q.has('dia')) mundo.ambiente(Q.get('dia'));
  for (let i = 0; i < 14; i++) cuadro(1 / 20); renderer.getContext().finish(); $('telon').remove(); if (Q.has('limpia')) document.querySelectorAll('.ui').forEach(e => e.hidden = true);
  window.listo = `mundo ${idx} · crear ${tc} ms · ${mundo.pelos} pelos · ${renderer.info.render.triangles} triángulos · ${renderer.info.render.calls} dibujos`;
} else {
  const ir = d => cargar(MUNDOS[d?.i] ? d.i : 0), H = window.claude?.hot; H?.snapshot?.(() => ({ i: idx })); H?.ready ? H.ready(ir) : ir({}); // en un artifact recuerda en qué mundo ibas
  let ant = 0; const f = n => { cuadro(Math.min(.2, (n - ant) / 1000 || .016)); ant = n; requestAnimationFrame(f); }; requestAnimationFrame(f); window.listo = 1;
}
