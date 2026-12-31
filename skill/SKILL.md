---
name: mundo-peluche
description: Hace juegos y escenas 3D en tiempo real que se ven de peluche, felpa, musgo o fieltro — lomas acolchadas de colores, gigantes peludos (o de escamas) con un viajero chiquito enfrente, cielo cobalto con grano — en three.js/HTML y en Godot 4, con código listo que ajusta solo su calidad en el celular y deja escoger tamaño, largo y tupidez del pelo en vivo. Úsalo siempre que un juego o escena deba verse peludo, afelpado, de lana, de musgo o «como esas imágenes de monstruos rosas gigantes», cuando pidan pelo, pasto tupido o plush/fur/fluffy en 3D, o cuando pasen referencias con ese acabado aunque no lo nombren.
---

# Mundo peluche

El acabado sale de tres cosas juntas: **briznas de verdad** (miles de tiritas que doblan la luz una por una), **formas gordas y redondas** que se juntan con un pliegue, y **una escena de póster**: un gigante peludo, un viajero diminuto y liso, y un cielo limpio detrás. Si falta una, se ve como pasto común.

El pelo, la luz, las formas, el viento, las pisadas y la calidad automática ya están resueltos en `assets/` (se revisó cómo se ven y que no den errores; los fps en un celular real no están medidos). No vuelvas a escribir el shader: gasta tu esfuerzo en diseñar el mundo y la regla del juego.

## Qué trae

| Archivo | Para qué |
|---|---|
| `assets/web/peluche.js` | Núcleo para three.js: esculpir, terreno, pelo, escamas, agua, ojos, cuernos, cielo, nubes, luz, pisadas, calidad automática |
| `assets/web/utileria.js` | Piezas de juego: matas, columnas, hongos, árboles, casita, faro, viajero animado, vida del gigante, controles, cámara de póster, panel para escoger el pelo |
| `assets/web/plantilla.html` + `.js` | Juego mínimo que ya corre. Parte de aquí |
| `assets/ejemplo/` | Juego completo con tres mundos y tres gigantes. Para correrlo, cópialo junto a `assets/web/*.js`. Cópiale soluciones, no personajes |
| `assets/godot/` | Pelo, luz, cielo, nubes, viento y pisadas para Godot 4.4 o más nuevo, en sus tres renderizadores |
| `scripts/foto.mjs` | Foto de la página en un navegador sin ventana, con aviso de errores |
| `scripts/armar.mjs` | Junta todo en un solo `.html` legible |
| `scripts/a-glb.mjs` | Pasa las esculturas a `.glb` para Godot, Blender o Unity |

Mira primero `references/asi-debe-verse.jpg`: cinco escenas hechas con este código; esa es la vara. Luego lee según lo que toque: `references/look.md` antes de elegir colores y composición · `references/criaturas.md` antes de esculpir · `references/api.md` para los parámetros · `references/godot.md` si es Godot · `references/rendimiento.md` si va lento o el mundo es grande.

## Flujo (three.js, un solo HTML)

1. **Copia** `assets/web/*` a la carpeta de trabajo y corre ahí `npm i three@0.180.0` (solo para las fotos; el juego final carga three del CDN).
2. **Diseña en cinco líneas antes de programar**: quién es el gigante y qué lo hace distinto, quién es el viajero y de qué color (uno que no exista en el mundo), tres colores del mundo más uno contrario, la hora del día, y la regla del juego. Lee `look.md`.
3. **Edita `plantilla.js`**: lo marcado con ◆ es lo tuyo. Esculpe por partes, empezando por la silueta del gigante.
4. **Mírate el trabajo**: `node <skill>/scripts/foto.mjs plantilla.html foto.png`. Abre la imagen y compárala con la lista de abajo. Repite en horizontal (`ancho=1280 alto=720 dpr=1`), en otra hora (`"consulta=foto&n=1&dia=ocaso"`) y desde otro lugar (`&x=-6&z=6`), que es donde salen los estorbos.
5. **Interfaz**: poca y encima del cielo o de las lomas oscuras. Para HUD y menús, si está la skill `game-ui-designer`, síguela.
6. **Junta y entrega**: `node <skill>/scripts/armar.mjs plantilla.html juego.html`. Queda un solo archivo que se puede publicar o abrir en el celular.

En Godot el flujo es otro: ve a `references/godot.md`.

## Lo mínimo para pintar algo

```js
const mundo = K.crearMundo({ renderer, escena, camara, ambiente: 'cobalto' });          // una vez por escena
const forma = K.esculpir([{ f: 'esfera', c: [0, 1, 0], r: 2, color: ['#8a1a5e', '#f0607f'] },
                          { f: 'capsula', a: [0, 2, 0], b: [2, 4, 0], ra: 1, rb: .6, color: '#ff9a94' }]);
escena.add(K.pelar(forma, { fibra: 'melena' }));                                         // piel + pelo
// cada cuadro:
mundo.pisar(x, z); mundo.enfocar(x, y, z); mundo.actualizar(dt); renderer.render(escena, camara);
```

También sirve cualquier modelo: `K.pelar(K.deMalla(malla), {...})`, y si tiene huesos, `esqueleto: malla` y el pelo sigue la animación.

## Qué fibra va en qué

| Fibra | Se ve como | Úsala en |
|---|---|---|
| `pasto` | briznas medianas peinadas | lomas, dragones de pasto |
| `musgo` | pelito corto y revuelto | lomas verdes de cerca, copas de árbol |
| `felpa` | peluche fino | columnas, hongos, nubes de algodón, párpados |
| `melena` | pelo largo que cuelga, con pelos sueltos | bestias, barbas, cejas |
| `petalo` | hojitas gordas | matas del primer plano |

`escala` cambia largo, grosor y densidad juntos. Regla: el pelo mide entre 1/10 y 1/30 de lo que cubre. Más largo se ve despeinado y más corto deja de leerse como pelo.

## Tamaño, largo y tupidez

Tres perillas que multiplican lo de fábrica (1 = normal). Van al crear o se mueven en vivo, sin volver a sembrar:

```js
const oso = K.pelar(forma, { fibra: 'felpa', escala: .5, reserva: 2, pelo: { largo: 2 } });  // nace greñudo
oso.pelo({ tamano: 1.6, tupidez: .7 });                                                       // cambia en vivo; lo que no mandas se queda
U.panelPelo([oso]);                                                                           // deslizadores para que lo escoja el jugador
```

| Perilla | Qué cambia | Buen rango |
|---|---|---|
| `tamano` | lo grueso de cada pelo, y un poco su largo | .4 terciopelo … 2.5 estambre |
| `largo` | al crecer, cuelga | .2 rapado … 4 greñudo |
| `tupidez` | cuántos pelos; con pocos se ve la piel | .1 ralo … 2.5 tupido |

Primero elige `fibra` y `escala` para el objeto y luego usa esto encima. `reserva: 2` siembra pelos de sobra: ponla si alguien va a tupir o afinar en vivo; si no, déjala fuera, que cuesta memoria. En Godot son propiedades de `Peluche` con los mismos nombres. Ejemplo completo: `bailarin.html` en https://github.com/BaldDevsStudio/mundo-peluche.

## Reglas del look

- **Dos colores por pieza**, abajo oscuro y arriba claro. Un solo color plano mata el volumen.
- **Contraste de materiales**: ojos, nariz, cuernos, casitas y viajero van lisos (`liso`, `fieltro`, `cuerno`, `ojo`). El pelo se nota porque algo no lo tiene.
- **Sol bajo y de lado, sombra azul-violeta**. Ya viene en los ambientes; no pongas el sol de frente ni sombras grises.
- **Primer plano oscuro, medio saturado, fondo claro y con aire.** Es lo que da profundidad.
- **Escala**: el viajero mide 6–9 % del alto de la pantalla y el gigante 45–65 %. El viajero siempre contra algo limpio.
- **Diseña personajes propios.** De una referencia se toma la textura, la luz y el tipo de personaje, no la criatura exacta.

## Errores que ya costaron tiempo

- El gigante sale enojado: cejas muy bajas o inclinadas hacia la nariz. Súbelas y déjalas casi planas.
- Los ojos no se ven desde abajo: el hocico los tapa. Ponlos más arriba y al frente, y agrega `claros` en su lugar para que no los cruce el pelo.
- Pelo como agujas en un objeto chico: `escala` muy grande para su tamaño, o el objeto está escalado con `.scale`.
- Algo flota o deja hueco: las piezas pegadas a una escultura no la siguen; reubícalas cada vez que muevas el cuerpo.
- Un círculo negro raro sobre el gigante suele ser la sombra de una columna que quedó entre él y el sol.
- Dos `crearMundo` en la misma escena duplican el sol. Al cambiar de nivel usa `K.soltar(grupo)` y conserva el mundo.
- La interfaz desaparece: el grano vive en `z-index: 1`; tu HUD va de 2 en adelante.
- El pelo solo toma en cuenta el primer sol con sombra. Las lámparas van con `mundo.luz(i, …)`, cuatro como máximo: una `PointLight` suelta ilumina lo liso pero no el pelo.
- El jugador queda tapado: deja libre el corredor entre la cámara y donde camina. `U.jardin` agacha los adornos, pero las lomas no se agachan.

## Antes de entregar

Mira las fotos y contesta: ¿se lee la silueta del gigante en miniatura? ¿el viajero se encuentra en un segundo? ¿hay al menos tres tonos en cada loma? ¿se ve la huella al caminar? ¿funciona en vertical y horizontal? ¿`foto.mjs` dijo «sin errores»? ¿el celular se queda en 30 fps o más (el indicador de la esquina)? Nadie ha medido fps por ti: aquí no hay GPU real, así que dilo y pide el dato a quien lo pruebe.
