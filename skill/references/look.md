# El look: color, luz y composición

Los tonos salen de medir once imágenes de referencia de este estilo, completados con los que ya funcionaron en el ejemplo. Los medidos ya traen luz y sombra: para el `color` de una pieza usa tonos un poco más claros, porque la raíz del pelo oscurece.

## Contenido
1. Paletas que funcionan · 2. Luz y hora · 3. Composición · 4. Materiales · 5. Qué lo rompe · 6. Ideas para no repetir

## 1. Paletas que funcionan

| Mundo | Mundo claro | Mundo medio | Mundo oscuro | Contrario | Cielo (arriba → abajo) |
|---|---|---|---|---|---|
| Frambuesa | `#e09da4` `#ff9a8e` | `#d85e68` `#d3404e` | `#85283a` `#64173a` | azul `#31325b` `#5a86dc` | `#165797` → `#7798c9` |
| Rosa capilla | `#e1b3b7` | `#cd517a` `#cc7999` | `#933765` `#58192d` | azul rey `#1e408d` | `#13235e` → `#486bbc` |
| Musgo | `#b09c6c` `#9a8c2b` | `#85863c` `#71743c` | `#5e481c` `#281d15` | coral `#d8636a` `#ae5a69` | `#2b5ba7` → `#7d7caf` |
| Algodón | `#e3c0ba` `#fff0ea` | `#df8388` `#9b6182` | `#a0354d` `#591426` | azul lila `#8687bd` | `#315099` → `#b7a2dc` |
| Ocaso | `#e1b4b3` | `#cb788b` `#bf4961` | `#254b73` `#102b38` | verde azulado `#5a9aa0` | `#3c5097` → `#ee6f86` |

Cómo armar una nueva: tres colores vecinos (claro, medio, oscuro del mismo rumbo) para el 80 % de la pantalla, uno contrario en matas y sombras para el 15 %, y el color del viajero, que no aparece en ningún otro lado. Amarillo impermeable sobre rosa, rojo sobre musgo, negro sobre blanco.

El color cambia **dentro** de cada objeto: abajo oscuro y saturado, arriba claro y lechoso, más manchones grandes (`vetas` en `lomas`, `mezclaColor` en `esculpir`). Entre una loma y la de junto, cambia de tono, no solo de brillo: carmín junto a salmón junto a lila.

## 2. Luz y hora

- `cobalto`: el de fábrica. Rosas y rojos sobre azul.
- `azul`: criaturas blancas o pastel; el horizonte lila las recorta.
- `dia`: verdes y musgos.
- `ocaso`: dramático, sombras largas. Con criaturas rojas se empasta; mejor con claras o verdes.
- `noche`: solo se luce con lámparas (`mundo.luz`): una linterna que ilumina el pelo alrededor del viajero vale por sí sola.

Cambiar de hora mientras se juega (`mundo.ambiente('ocaso', 6)`) es el premio más barato y vistoso que hay.

Ambiente propio: `mundo.ambiente({ cielo: ['#arriba', '#medio', '#abajo'], sol: '#…', dir: [28, 19, 13], … })`; lo que no pongas se toma de `cobalto`. Mantén el sol entre 15° y 40° de altura y a un lado de la cámara.

## 3. Composición

- Lente larga: `fov` de 28 a 34. Con más ángulo el gigante se achica y se pierde el efecto de maqueta.
- Vertical: gigante en los dos tercios de arriba, viajero a la derecha en el tercio de abajo, una loma oscura cruzando la esquina inferior.
- Horizontal: gigante al centro o a un tercio, y el resto lleno con columnas y lomas a distintas distancias.
- Tres planos: loma o mata oscura pegada a la cámara; lomas saturadas donde se camina; columnas o montañas claras al fondo.
- La mirada del gigante cae en el viajero. `U.vida` lo hace solo.
- Deja aire: al menos un tercio de la pantalla es cielo, con una o dos nubes, no seis.

## 4. Materiales

Lo liso contrasta con lo peludo y además guía la vista a la cara:

- Ojos de vidrio con pupila grande y un aro de color (`K.ojo`).
- Nariz lisa con un poco de brillo (`liso(..., { roughness: .5 })`).
- Cuernos, colmillos y púas color hueso, mate, con anillos (`K.cuerno`).
- Casas de yeso con techo rojo de fieltro.
- Escamas brillosas (`K.escamas`) para reptiles; combínalas con terreno peludo.
- Agua (`K.agua`): refleja el horizonte del ambiente y rompe tanto pelo.

## 5. Qué lo rompe

- Lomas en punta o triangulares. Todo es redondo, como cojines.
- Un solo color de pelo en toda la pantalla.
- Viajero peludo o del color del mundo.
- Brillos blancos fuertes sobre el pelo, sombras negras, resplandor (bloom) exagerado.
- Muchos adornos del mismo tamaño. Uno grande, dos medianos y varios chicos.
- Pelo del mismo largo en cara y cuerpo: la cara va más corta (`largo: .3` en el hocico).

## 6. Ideas para no repetir

Gigantes: ballena de algodón que flota sobre las lomas, tortuga con un bosque encima, gato-colina dormido, caracol con un pueblo en la concha, cangrejo de musgo, cabeza de piedra afelpada, elefante de lana con trompa de camino. Regla de tres rasgos: una silueta (cuernos, orejas, joroba), algo que carga (faro, árbol, molino) y un gesto (aburrido, curioso, dormido).

Juegos que lucen el efecto: caminar y encender (el del ejemplo), peinar o podar pelo (`largo()` y `mapa` de pisadas), esconderse en el pasto alto, subir por el gigante, remar en un lago, plataformas laterales con cámara de lado, vuelo sobre lomas.
