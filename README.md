<p align="center"><img src="icono.svg" alt="Bald Devs" width="220"></p>

# Mundo peluche · Bald Devs

Efecto de peluche, felpa y musgo en tiempo real para juegos, con gigantes peludos y un viajero chiquito.

**Jugar:** https://balddevsstudio.github.io/mundo-peluche/

**Ejemplo, bailarín de peluche:** https://balddevsstudio.github.io/mundo-peluche/bailarin.html

El bailarín trae deslizadores para escoger el tamaño, el largo y la tupidez del pelo en vivo.

![Ejemplos del efecto: cinco escenas con gigantes peludos y un viajero chiquito](skill/references/asi-debe-verse.jpg)

Arrastra para caminar, toca al gigante para que se sacuda y junta 5 luces para que anochezca.

## Contenido

| Carpeta | Qué es |
|---|---|
| `index.html` | El demo jugable (tres mundos) |
| `bailarin.html` | Ejemplo: un humanoide de peluche que baila, con controles para el pelo |
| `skill/` | El skill `mundo-peluche`: código para three.js y Godot 4, plantilla y guía |

Para empezar un juego nuevo, parte de `skill/assets/web/plantilla.html` y lee `skill/SKILL.md`.

Para cambiar el pelo desde tu código: `K.pelar(forma, { fibra: 'felpa', pelo: { tamano: 1.4, largo: 2, tupidez: .8 } })`, donde 1 es lo normal. Con `U.panelPelo([…])` salen los mismos deslizadores en tu juego.

La fluidez en un celular real todavía no está medida.

## Licencia

[MIT](LICENSE). Puedes usarlo, modificarlo y venderlo en tus proyectos, conservando el aviso de copyright y de la licencia.
