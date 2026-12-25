# VIVALDOO

**The best of classical New York, this week.**

VIVALDOO es el calendario de todos los conciertos públicos de música clásica de Nueva York, con cinco recomendaciones semanales elegidas por músicos. La marca junta lo clásico (una serifa de libro antiguo, el rojo de las butacas) con la claridad de una app moderna: fondo blanco, mucho aire, etiquetas que se entienden de un vistazo.

Versión 2 (diciembre de 2026). Sustituye a la primera propuesta "Terciopelo" (fondo crema, Fraunces, anteojos de ópera). La referencia visual es la homepage 9 y las pantallas de app del canvas "VIVALDOO · 5 direcciones de estilo".

## Esencia

- **Para el público:** el sitio de las entradas de música clásica en Nueva York. Quién toca, dónde y qué toca exactamente.
- **Para artistas y productores:** un sitio donde desarrollar audiencias.
- **Personalidad:** cercana, con criterio, de músicos. Recomienda como un amigo que toca, no como un algoritmo.

## Logotipo

La palabra **vivaldoo** en minúsculas, en Jost 500, color `ink`, con la doble "o" sustituida por **dos aros rojos** (`velvet`). Los aros también evocan unos anteojos de ópera y son el símbolo del Pasaporte.

- `assets/Logos/vivaldoo-wordmark.svg`: logotipo completo.
- `assets/Logos/vivaldoo-rings.svg`: solo los aros.
- `assets/Logos/vivaldoo-app-icon.svg`: icono de app, aros blancos sobre `velvet`.

En código: "vivald" + un SVG en línea de dos círculos (viewBox 0 0 56 26, radio 10,5, trazo 5) con altura 0,5 em y anchura 1,077 em.

Pendiente: trazar la palabra en curvas y ajustar el espaciado antes del lanzamiento.

## Color

| Token | Valor | Papel |
| --- | --- | --- |
| `velvet` | #C8322B | Rojo de marca: aros del logo, subrayado, botón "Get tickets", selección |
| `velvet-deep` | #9E2620 | Hover; texto sobre `velvet-tint` |
| `velvet-tint` | #F8E3DF | Fondo de la etiqueta de formato |
| `ink` | #1C1B2E | Texto principal, botones oscuros, día seleccionado, precio |
| `ink-muted` | #5E5A6B | Sala tras "at", obras, fechas, fuentes |
| `paper` | #FFFFFF | Fondo de página, siempre blanco |
| `surface` | #F4F4F6 | Panel de filtros, días sin seleccionar, huecos de logo |
| `room-tag` | #EEEEF2 | Fondo de la etiqueta de sala |
| `line` | #E5E5EA | Líneas entre obras y filas |
| `brass` | #C9A227 | Acento ocasional, nunca texto sobre blanco |

**Reglas:** fondo blanco siempre, sin crema. El rojo aparece poco y con intención: logo, subrayado, botón de compra, selección.

## Tipografía

- **Goudy Bookletter 1911** (display, peso 400): titulares, títulos de concierto ("Musica Sacra at Carnegie Hall"), círculos de compositores, nombres de formato en las tarjetas.
- **Jost** (texto, 400 y 500): todo lo demás, incluido el programa.

| Estilo | Uso |
| --- | --- |
| `display-l` 54/57 | Titular de portada ("this week's five picks.") |
| `heading` 38/42 | Títulos de sección ("find your concert.") |
| `concert-title-l` 44/46 | Pick destacado |
| `concert-title` 24/27 | Título en tarjeta |
| `concert-title-s` 21/25 | Título en lista |
| `composer` 15/20, 500 | Compositor en el programa |
| `program` 15/20, 400 | Obra, debajo del compositor, en `ink-muted` |
| `tag` 12/16, 500 | Etiquetas |
| `kicker` 11/16, 700 | Fecha y hora en mayúsculas espaciadas ("THURSDAY 17 · 7:30 PM") |

## El subrayado rojo

El acento de los titulares no es un cambio de color ni una cursiva: es un **subrayado rojo** sobre una o dos palabras. `text-decoration: underline; text-decoration-color: #C8322B; text-decoration-thickness: 0.09em; text-underline-offset: 0.14em`. Una sola vez por titular.

## Cómo se escribe un concierto

1. **Título:** ensemble o artista + "at" + sala. "Musica Sacra *at Carnegie Hall*", con "at sala" en `ink-muted`.
2. **Programa:** una línea por obra. El compositor, en nombre completo y `composer` (mismo tamaño que la obra, más peso); debajo, la obra en `program`. Nunca el compositor más pequeño que la obra.
3. **Etiquetas**, en este orden: formato, sala, precio, extras.
4. **Fuente:** "Source: musicasacrany.com" en pequeño, junto al botón de entradas.

## Etiquetas

Las etiquetas usan el mismo vocabulario que los filtros, para que se vea qué pasaría al filtrar.

| Tipo | Estilo | Ejemplos |
| --- | --- | --- |
| Formato | fondo `velvet-tint`, texto `velvet-deep` | Chamber, Orchestra, Opera, Choral |
| Sala | fondo `room-tag`, mini icono | Big hall (1.000+ butacas), Small room (menos de 300) |
| Gratis | borde `velvet` 1,5 px | Free |
| Barato | borde `ink` 1,5 px | Under $30, From $22.50 |
| Pasaporte | relleno `velvet`, texto blanco, aros | Passport |
| Extra | borde `line` 1 px, texto `ink-muted` | Family, Film, Solo piano, 1 hour |

Solo se pone una etiqueta cuando el dato es seguro.

## Filtros

Visuales, no listas de casillas:

- **Formato:** tarjetas con foto y el nombre en Goudy.
- **Compositor:** círculos de color con nombre y años; salen los más programados de la semana, más "All".
- **Precio:** tarjetas con icono (entrada "FREE", aros del Pasaporte, "-30").
- **Sala:** dibujos de sala grande llena de butacas y de sala pequeña.

Seleccionado: borde `velvet` y check.

## Estructura de la portada

1. Menú.
2. **Los 5 picks**, arriba del todo: uno destacado con el programa completo y cuatro en fila.
3. **find your concert:** los filtros visuales.
4. **and everything else:** tira de días y la lista del día.
5. Salas y ensembles (huecos para logos, solo con permiso).

En móvil: carrusel de picks, filtros en una hoja que sube desde abajo y barra inferior (This week, Explore, Passport, Tickets).

## Forma y espacio

- Esquinas redondeadas: fotos 20 px, panel de filtros y pick destacado 28 px, botones y etiquetas en píldora.
- Sin sombras. Las zonas se separan con `surface` o con líneas `line`.
- Contenido a 1.200 px de ancho máximo en escritorio.

## Fotografía

Orden de búsqueda y reglas en la sección "Fotos y derechos" de la especificación: foto con permiso del productor o artista, prensa, agencia, petición como medio, foto de la sala con licencia comercial (nunca "Editorial use only") y, si no hay nada, imagen propia por formato. Crédito siempre visible.

## Voz

Inglés, frases cortas, minúsculas en titulares ("and everything else."). Precios siempre a la vista; si no se conocen, "Tickets →". Nombres de obras y compositores bien escritos.

## Lo que evitamos

- Fondo crema o "papel viejo".
- Cambiar de color o poner en cursiva palabras del titular: para eso está el subrayado.
- Logos de salas o ensembles sin permiso.
- Inventar datos: precios, plazas del Pasaporte o tamaños de sala que no sabemos.
