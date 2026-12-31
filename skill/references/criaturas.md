# Esculpir gigantes, viajeros y adornos

Una criatura son 4 a 9 piezas simples que `K.esculpir` funde en una sola piel lisa, y encima va el pelo, que tapa cualquier imperfección. No hace falta modelar.

## Medidas que funcionan

- Trabaja al tamaño real de la escena: cuerpo de 8 a 16 unidades de alto, cabeza de 5 a 9. El viajero mide 1.6.
- `paso` (finura de la malla): alto ÷ 40 para cuerpos, ÷ 30 para cabezas. Bajarlo a la mitad cuesta ocho veces más.
- `suavidad` (cuánto se funden): 10–15 % del radio de las piezas. `k` en una pieza la cambia solo ahí: chica para cejas y labios, grande para cuello y panza.
- `mezclaColor`: qué tan difuminado pasa el color de una pieza a otra. ~60 % de la suavidad.
- `alcanceAO`: 20–25 % del tamaño. Es la sombrita de los pliegues.

## Cuerpo y cabeza por separado

La cabeza va en su propio `THREE.Group` con el pivote en el cuello, viendo hacia **+z**, para que `U.vida` la gire. Ojos, cuernos, orejas y casa se agregan a ese grupo.

```js
const cab = new THREE.Group(); cab.position.set(0, 9, 2.4); gigante.add(cab);
const cara = K.esculpir([
  { f: 'elipsoide', c: [0, .6, 0], r: [4.9, 4.7, 4.2], color: ['#e04a74', '#f0607f'] },            // cráneo
  { f: 'elipsoide', c: [-2.8, -1.5, 2.2], r: [2.1, 1.9, 1.9], color: '#ff8a98', k: .9 },            // cachetes
  { f: 'elipsoide', c: [2.8, -1.5, 2.2], r: [2.1, 1.9, 1.9], color: '#ff8a98', k: .9 },
  { f: 'elipsoide', c: [0, -1.9, 3.5], r: [2.5, 1.5, 1.6], color: '#ffbdb2', k: .6, largo: .3, peso: 1.5 }, // hocico: claro y de pelo corto
  { f: 'capsula', a: [-3.4, 2.75, 3], b: [-1.2, 3.1, 3.8], ra: .55, rb: .72, color: '#a8184a', k: .5, largo: .7 }, // ceja
  { f: 'capsula', a: [3.4, 2.75, 3], b: [1.2, 3.1, 3.8], ra: .55, rb: .72, color: '#a8184a', k: .5, largo: .7 },
], { suavidad: .7, paso: .28, mezclaColor: .4, alcanceAO: 1.8 });
cab.add(K.pelar(cara, { fibra: 'melena', escala: .85, claros: [[-1.95, .95, 3.9, 1.25], [1.95, .95, 3.9, 1.25]] }));
```

## La cara, que es lo que se recuerda

- **Ojos**: radio de 20–25 % del ancho del cráneo, bien separados, metidos un tercio en la piel. Una `claros: [x, y, z, radio]` en cada uno, con radio ≈ 1.2 veces el del ojo.
- Con hocico largo, sube los ojos por encima de él y júntalos al frente (`rotation.y` de ±0.2). La cámara ve desde abajo.
- **Cejas** casi horizontales. Si la punta de adentro baja, se ve enojado; si sube, triste.
- **Nariz**: `K.liso(K.esculpir([...]))` con dos esferas `resta: true` como fosas.
- **Boca**: no se modela; basta un hocico claro, un labio de caja (`k` chica) y dos o cuatro colmillos con `K.cuerno(..., { anillos: 0 })`.
- **Orejas**: elipsoide aplastado y girado, en su propio grupo con el pivote donde nace, para que se muevan.
- `escala` de la cara ≈ 80 % de la del cuerpo.

## Cuellos, colas y lomos largos

Encadena cápsulas a lo largo de una curva y dale a la panza su propio color:

```js
const p = new THREE.CatmullRomCurve3([[-9,.5,-2],[-8,4.4,-2],[-5,7.4,-1],[0,6.4,1.6]].map(v => new THREE.Vector3(...v))).getSpacedPoints(12).map(v => v.toArray());
const piezas = p.slice(1).map((b, i) => ({ f: 'capsula', a: p[i], b, ra: 2.5 - i * .1, rb: 2.4 - i * .1, color: '#8b9c36', k: .5 }));
```

Púas: una `K.cuerno` por punto, saliendo en la perpendicular de la curva y empezando adentro del cuerpo.

## Peinado

`caida` jala hacia abajo (la melena ya cuelga; −0.9 para que apunte hacia arriba, como un ciprés). `peine: [x, y, z]` lo acuesta parejo hacia un lado. `peineEn(x, y, z, nx, ny, nz, o)` deja escribir la dirección en cada punto: por ejemplo, que el pelo de la cara salga desde la nariz hacia afuera.

## Reptiles

`K.escamas(forma, { tam: .55 })` en lugar de `K.pelar`. Escamas de 1/20 a 1/30 del cuerpo. Se lucen con ojo de aro naranja y púas lisas.

## Lo que cargan

`U.casita`, `U.faro` o un árbol encima dan la escala de golpe. Súbelo hasta que la base se hunda medio centímetro en el pelo y agrégalo al grupo que se mueve (cabeza o cuerpo). `encender(1)` prende las ventanas de noche.

## Adornos

Haz un original y repite con `.copia('#tinta')`: no gasta memoria. Con `J.plantar(objeto, x, z, tamaño, giro)` de `U.jardin`, la cámara de póster los agacha cuando estorban.

## Vida

`U.vida({ cabeza, ojos, orejas, respira: cuerpo, pelajes, giro })` da respiración, parpadeo, mirada y sacudida al tocarlo. `contento = 1` entrecierra los ojos y lo mece: guárdalo para cuando el jugador gana.
