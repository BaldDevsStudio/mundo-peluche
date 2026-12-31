# Godot 4

Probado en 4.4.1, 4.5 y 4.7.1, con imagen idéntica o casi en Compatibility y Mobile (y Forward+ en 4.5). Necesita 4.4 o más nuevo.

## Montarlo

1. Copia `assets/godot/` a `res://peluche/` (sin `ejemplo.gd` ni `figuras-ejemplo.mjs`).
2. Las formas se esculpen con `peluche.js` y se exportan. En una carpeta con `peluche.js` y `npm i three@0.180.0`:
   `node <skill>/scripts/a-glb.mjs figuras.mjs formas/` y copia los `.glb` a `res://formas/`. Mira `figuras-ejemplo.mjs`.
   También sirve cualquier malla: un `.glb` de Blender, un `SphereMesh`, un terreno.
3. En la escena: un nodo `MundoPeluche` y, como hijo de cada `MeshInstance3D`, un `Peluche`. Al entrar al árbol se peina solo. `ejemplo.gd` arma todo por código.

```gdscript
var mundo := MundoPeluche.new()          # sol, cielo, niebla, nubes y detalle automático
add_child(mundo)
var p := Peluche.new()
p.fibra = Peluche.Fibra.MELENA           # PASTO, MUSGO, FELPA, MELENA, PETALO
p.escala = .85
mi_malla.add_child(p)
```

## Peluche

`tamano`, `largo` y `tupidez` cambian el pelo en vivo, desde el editor o por código (`p.largo = 2.5`); 1 = normal. Con `reserva = 2` se siembran pelos de sobra para poder tupir o afinar después.
Al sembrar: `escala`, `densidad`, `peine`, `claros` (`Array[Vector4]`: xyz + radio), `pisable`, `semilla`. Con una malla que no salió de `a-glb.mjs`: `malla_simple = true` y `color`.
Por código: `sacudir(0..1)`, `tenir(Color)`, `poner("contraluz", .8)` para cualquier uniforme del shader, `peinar()` si cambió la malla.
En el editor, la casilla `volver_a_peinar` lo refresca.

## MundoPeluche

- `poner("ocaso", 5.)` cambia de ambiente en cinco segundos: `cobalto`, `azul`, `dia`, `ocaso`, `noche`.
- `pisar(posición, radio)` cada cuadro; solo aplasta los `Peluche` con `pisable = true`. Guarda las últimas doce huellas.
- `px` (grosor mínimo del pelo, 1.8) y `tope_triangulos` (600 mil) son las perillas de rendimiento. Celular modesto: `px = 2.2`, tope de 300 mil. No se ajustan solas.
- `nubes`, `rumbo_nubes`, `arco_nubes`, `viento`, `recupera`.
- Las `OmniLight3D` y `SpotLight3D` iluminan el pelo sin hacer nada.

## Diferencias con la versión web

- El pelo **no** sigue la deformación de un `Skeleton3D`. Parte el personaje en piezas rígidas (cabeza, brazos, cuerpo) y cuélgalas de `BoneAttachment3D`.
- No trae escamas, agua, ojo con párpado ni utilería: esas piezas hazlas con materiales de Godot.
- Un terreno grande va en varios `.glb` de ~16×16 para que Godot descarte los que no se ven: exporta uno por pedazo cambiando `centro`.
- En Compatibility la luz del sol se suma de otra forma y `MundoPeluche` ya la compensa. Si pones tu propio sol, bájale a ~70 %.
- Antialias: `rendering/anti_aliasing/quality/msaa_3d = 2`. Sin él el pelo se ve picado.

## Verlo sin abrir el editor

```bash
godot --headless --import                       # la primera vez y cada que cambien archivos; revisa que no salga SCRIPT ERROR
xvfb-run -a -s "-screen 0 900x1500x24" godot --audio-driver Dummy --rendering-method gl_compatibility --rendering-driver opengl3
```

La escena guarda la foto: espera unos ocho cuadros, `await RenderingServer.frame_post_draw` y `get_viewport().get_texture().get_image().save_png("res://salida.png")`.
El ejecutable de Linux está en los releases de GitHub de `godotengine/godot`.
