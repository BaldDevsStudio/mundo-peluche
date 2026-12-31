# Que corra en un celular

## Cómo se controla solo

`mundo.actualizar` mide los cuadros y mueve un nivel. Arranca en 1 en computadora y en 2 en celular, baja de nivel si pasa de 22 ms por cuadro y solo sube si nunca se atoró.

| Nivel | Pixeles (máx. por punto) | Grosor mínimo del pelo | Tope de triángulos de pelo | Sombra cada |
|---|---|---|---|---|
| 0 | 2 | 1.4 px | 2 000 000 | cuadro |
| 1 | 1.75 | 1.6 px | 1 200 000 | cuadro |
| 2 | 1.5 | 1.8 px | 750 000 | 2 |
| 3 | 1.25 | 1.9 px | 480 000 | 2 |
| 4 | 1 | 1.9 px | 300 000 | 3 |
| 5 | 0.85 | 2 px | 180 000 | 4 |

Cada cuadro, según lo que mide el pelo en pantalla: primero simplifica la brizna (de 5 triángulos a 3 a 1) y luego dibuja menos, pero más gruesas. La piel pintada de abajo tapa los huecos, por eso en el nivel 4 casi no se nota. Para ver un nivel fijo en las fotos: `consulta=foto&n=4`.

## Presupuesto de una escena

- Pelos sembrados: hasta 600 mil entre todo. En computadora se siembra cerca de un millón por segundo; un celular tarda varias veces más, así que pon un telón de carga y arma por partes con `await`.
- Terreno de 60×50 con `escala: .8` y `trozos: 5`: ~320 mil. Es lo que más pesa.
- `tupidez ÷ tamano` multiplica los pelos que se dibujan, y `reserva` los que se siembran. El tope de triángulos sigue mandando: en un celular lento, tupir de más se nota menos.
- Llamadas de dibujo: menos de 120. Cada `pelar` son dos (pelo y piel); cada `trozo` del terreno, una más.
- Adornos con `.copia()`, nunca volviendo a esculpir.

## Si va lento

1. Mira `mundo.nivel`, `mundo.triangulos` y `mundo.pelos` en el celular.
2. ¿Tarda en cargar? Sube `paso` y baja `densidad` del terreno; revisa que no haya un `esculpir` con `paso` muy fino.
3. ¿Pocos fps ya en nivel 5? Son los pixeles: menos matas de pétalos en primer plano, `trozos` más chicos, `radioSombra` menor.
4. ¿Tirones al caminar? Algo se crea cada cuadro. Reutiliza vectores.
5. Mundo grande: varios terrenos de ~30×30 que se crean y se `soltar` según avanzas.

## Sin internet (Play Store, WebView)

`armar.mjs` deja three.js en el CDN. Para meterlo todo: `npm i three@0.180.0 esbuild && npx esbuild juego.js --bundle --minify --format=esm --outfile=paquete.js`, y en el HTML un solo `<script type="module" src="paquete.js"></script>` sin mapa de importación.

## Qué no está medido

Las pruebas se hicieron con un renderizador por software, sin GPU: sirven para ver que se dibuja bien, no para saber los fps. Pide el número que marca la esquina del juego en un celular real antes de prometer nada.
