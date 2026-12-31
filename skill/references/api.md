# API

Convenciones: `y` es arriba, las criaturas ven hacia `+z`, y los colores aceptan `'#hex'` o `['#abajo', '#arriba']`.

## Contenido
1. Mundo · 2. Formas · 3. Pelo · 4. Lo liso · 5. Utilería · 6. Limpiar

## 1. Mundo — `K.crearMundo(op)`

Uno por escena. Pone sol con sombra, luz de cielo, niebla de aire, domo, nubes, grano y calidad automática.

| Opción | De fábrica | |
|---|---|---|
| `renderer, escena, camara` | — | obligatorias |
| `ambiente` | `'cobalto'` | `cobalto`, `azul`, `dia`, `ocaso`, `noche`, o un objeto (ver `K.AMBIENTES`) |
| `radioSombra` | `26` | mitad del área con sombra. Más chica = sombra más nítida |
| `sombra` | `2048` | resolución del mapa |
| `pisadas` | `24` | lado del área con huellas alrededor del foco; `0` las quita |
| `recupera` | `9` | segundos que tarda el pelo en levantarse |
| `nubes` | `{}` | `n, radio, alto: [min, max], ancho, semilla, arco, centro`. `conNubes: false` las quita |
| `grano` | `.07` | fuerza del grano. `conGrano: false` lo quita |
| `nivel` | automático | `0` (mejor) … `5` (más ligero). Fijarlo apaga el ajuste automático |

Métodos: `actualizar(dt)` cada cuadro antes de dibujar · `enfocar(x, y, z)` centro de la sombra y las huellas · `pisar(x, z, radio = .7, fuerza = 1, dx, dz)` · `ambiente(nombre, segundos)` · `viento(x, z, fuerza)` (0.1 brisa, 0.4 ventarrón) · `luz(i, x, y, z, color, radio, fuerza)` cuatro lámparas, `i` de 0 a 3, que iluminan pelo y lo liso; radio 0 apaga · `recupera(s)`.
Para leer: `pelos`, `triangulos`, `nivel`, `hoy.n[0]` (fuerza del sol: 2 de día, 0.6 de noche), `sol`, `hemi`.

## 2. Formas

**`K.esculpir(piezas, op)`** → `{ geometria, distancia(x, y, z), caja }`

- `esfera { c, r }` · `elipsoide { c, r: [x, y, z], rot }` · `capsula { a, b, ra, rb }` (o `r`) · `caja { c, m: [medias medidas], r: redondeo, rot }`. `rot` en grados.
- De cada pieza: `color`, `largo` (0 = pelona), `k` (suavidad propia), `resta: true` (perfora), `peso` (manda más en el color).
- `op`: `suavidad .3`, `paso .15`, `mezclaColor .35`, `relieve: [altura, frecuencia]`, `tono(o, x, y, z, normal)` para retocar `o.r/g/b/largo`, `oclusores: [distancia…]` de objetos vecinos que hacen sombra, `alcanceAO 1`.

**`K.lomas(lista, op)`** → `{ altura(x, z), tinta }`. Loma: `{ x, z, r, h, color, rz, giro, forma }`. `op`: `suelo −1`, `color` del suelo, `pliegue .5`, `relieve .12`, `manchas .16`, `vetas .45`.

**`K.terreno({ ancho, fondo, centro, paso, altura, tinta, oclusores })`** → forma con `altura`. `paso` de 0.3 a 0.45. Cualquier función `altura(x, z)` sirve, no solo lomas.

**`K.deMalla(mallaOGeometría, { color, largo, tono, textura })`** convierte un GLB o una primitiva. Toma el color de los vértices, de la textura o del material.

## 3. Pelo — `K.pelar(forma, op)` → grupo

| Opción | |
|---|---|
| `fibra` | `pasto`, `musgo`, `felpa`, `melena`, `petalo` |
| `escala` | 1. Largo, ancho y densidad juntos |
| `largo, ancho, densidad` | en unidades del mundo y pelos por unidad²; mandan sobre `escala` |
| `pelo: { tamano, largo, tupidez }` | multiplican lo anterior; 1 = de fábrica. También en vivo con `grupo.pelo({ … })` |
| `reserva` | 1. `2` siembra el doble y dibuja los de siempre: sobran para tupir o afinar en vivo. Tope, 6 |
| `trozos` | n×n pedazos para terrenos: solo se dibuja lo que se ve. 5 para 60×50 |
| `peine, peineEn, caida, caos, mechon, sueltos, variar` | peinado (ver `criaturas.md`) |
| `claros` | `[[x, y, z, radio], …]` pelo corto alrededor de ojos y nariz |
| `largoEn(x, y, z)`, `densidadEn(x, y, z)` | multiplican de 0 a 1; un sendero es `largoEn` en 0 |
| `punta, raiz, envoltura, contraluz, brillo` | luz: cuánto aclara la punta, oscurece la raíz, envuelve el sol, pasa a contraluz, brilla |
| `esqueleto` | un `SkinnedMesh`: el pelo sigue sus huesos. Oculta la malla original |
| `semilla` | |

El grupo trae: `sacudir(0..1)` · `tenir('#hex')` multiplica el color · `pelo({ tamano, largo, tupidez })` cambia en vivo y, sin nada, regresa lo que hay; las copias cambian con el original · `largo(×)` atajo del anterior · `copia('#tinta')` · `quitar()` · `total`, `piel`, `mechas`. `copia` no sirve con `esqueleto`.

Personaje de Blender con huesos:

```js
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
const gltf = await new GLTFLoader().loadAsync('oso.glb'); let malla; gltf.scene.traverse(o => { if (o.isSkinnedMesh) malla = o; });
const pelo = K.pelar(K.deMalla(malla), { fibra: 'felpa', escala: .5, esqueleto: malla });
malla.parent.add(pelo); pelo.position.copy(malla.position); pelo.quaternion.copy(malla.quaternion); pelo.scale.copy(malla.scale); malla.visible = false;
```

Los modelos en centímetros (Mixamo, muchos de Blender) piden `escala` cien veces mayor, porque el pelo se mide en las unidades de la malla. `armar.mjs` ya declara `three/addons/` en el mapa de importación.

## 4. Lo liso

`K.liso(forma, material)` · `K.fieltro('#hex', op)` material de tela · `K.escamas(forma, { tam, hondo, junta, …material })` · `K.cuerno(puntos, { r, punta, anillos, color, paso })` · `K.ojo({ r, iris, aro, blanco, pupila, parpado, escala })` con `mirar(h, v)` de −1 a 1 y `abrir(0..1)` · `K.agua({ ancho, fondo, color, claro })`.

## 5. Utilería — `utileria.js`

Adornos: `mata`, `dedos`, `cipres`, `hongo`, `bonsai` (todos con `color`, `semilla`, `escala` y `.copia()`), `casita`, `faro` (con `encender(0..1)`), `lucecita`, `halo()`.

`U.viajero({ abrigo, bufanda, mochila, pantalon, botas, piel, farol, tam })` → `animar(dt, velocidad, tiempo)`, `posFarol()`.

`U.vida(partes)` → `actualizar(dt, objetivo)`, `sacudir()`, `contento`.

`U.palanca(lienzo, { alTocar, alMover, indicador })` → `leer()` da `{ x, y }`. Dedo, ratón, WASD y flechas.

`U.jardin(grupo, altura)` → `plantar(objeto, x, z, tamaño, giro)`, `adornos`.

`U.camaraPoster(camara, { altura, base, cara, adornos, lejos: 27, lado: 1.2 })` → función `(dt, pos)`.

`U.caminar(quien, palanca, camara, altura, dt, { velocidad, limite: [x, z, rx, rz] })` con `quien = { pos, rumbo }` → `{ vel, dx, dz }`.

`U.panelPelo(pelajes, { padre, rangos, alCambiar })` → tres deslizadores para tamaño, largo y tupidez, con «Restablecer». `rangos: { largo: [.2, 4] }` pone los extremos (la marca de en medio siempre es 1); `alCambiar(valores)` sirve para guardarlos. El elemento trae `poner({ … })` y `valores`; el color de la perilla es `--perilla` en CSS. Vive en `z-index: 2`, pegado abajo.

## 6. Limpiar

`K.soltar(objeto)` quita de la escena y libera memoria de todo lo que cuelga de él. Agrupa cada nivel en un `THREE.Group` y suéltalo al cambiar.

Versiones: probado en three r160, r170, r180, r184 y r188 con `WebGLRenderer`. No funciona con `WebGPURenderer`.
