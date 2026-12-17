# VIVALDOO · Especificación de la web, fase 1

Dec 14, 2026 · Guillermo Laporta

## Objetivo de la fase 1

La fase 1 es una web pública que muestra, actualizados automáticamente, todos los conciertos públicos de música clásica de Nueva York, con enlace a la venta oficial. Junto al calendario se publican un blog y una sección para artistas y productores, ambos sencillos.

El criterio de éxito es que una persona entre un martes y vea en un minuto todo lo que hay hoy, esta semana y la próxima, desde Carnegie Hall hasta una iglesia del Upper West Side. Y que ChatGPT o Claude puedan leer la misma información.

Fuera de la fase 1, para más adelante:

- Pasaporte VIVALDOO (cuentas de socio, reservas, cuotas).
- Venta propia de entradas y pagos.
- Portal de organizadores con acceso privado. En la fase 1 basta con un formulario de contacto.
- API pública y servidor MCP. En la fase 1 basta con datos estructurados en cada página.
- App móvil nativa.

Idioma de la web: inglés, porque el público está en Nueva York. El español puede llegar después.

## Mapa de páginas

La fase 1 tiene 12 páginas públicas y un panel interno. Las rutas van en inglés porque la web es en inglés.

| Página | Ruta | Qué muestra | Fase |
| --- | --- | --- | --- |
| Portada | `/` | Buscador, "Tonight", "This week", conciertos destacados, accesos al blog y a artistas | 1 |
| Calendario | `/concerts` | Lista filtrable por fecha, barrio, sala, precio, tipo de concierto y "gratis" | 1 |
| Concierto | `/concerts/[slug]` | Ficha completa del concierto con enlace a la venta oficial | 1 |
| Sala | `/venues/[slug]` | Datos de la sala, mapa y próximos conciertos | 1 |
| Organizador | `/presenters/[slug]` | Próximos conciertos de ese organizador o ensemble | 1 |
| Blog | `/blog` y `/blog/[slug]` | Artículos sobre crear audiencias y guías para el público | 1 |
| Para artistas | `/for-artists` | Propuesta para grupos y productores, paquetes de producción y formulario de contacto | 1 |
| Añadir concierto | `/submit` | Formulario para que un organizador envíe su concierto, con revisión manual | 1 |
| Pasaporte | `/passport` | Explicación del Pasaporte y lista de espera | 1 (solo lista de espera) |
| Sobre nosotros | `/about` | Misión: crear audiencias para la música clásica | 1 |
| Legal | `/privacy`, `/terms` | Privacidad y condiciones | 1 |
| Panel interno | `/admin` | Revisión de eventos dudosos, duplicados y fuentes con errores | 1 |
| Compositores | `/composers/[slug]` | Próximos conciertos con obras de un compositor | 2 |
| Cuenta de socio | `/account` | Pasaporte, reservas y entradas | 2 |

## Orden de trabajo

Se empieza por los datos, no por el diseño: primero dos fuentes funcionando de principio a fin, después se amplía. Cada paso termina en algo que se puede comprobar.

1. **Preparación.** Repositorio, proyecto de Supabase, despliegue en Vercel con un dominio provisional.
   - Hecho cuando: una página vacía está publicada y conectada a la base de datos.
2. **Modelo de datos.** Tablas de fuentes, salas, organizadores, conciertos y procedencia (ver sección Modelo de datos).
   - Hecho cuando: las migraciones están aplicadas y hay datos de prueba.
3. **Motor de recopilación con dos fuentes:** Carnegie Hall y Lincoln Center.
   - Hecho cuando: los conciertos de los próximos 60 días de ambas salas están en la base, se actualizan solos cada día y coinciden con sus webs en una muestra de 20.
4. **Calendario y ficha de concierto**, alimentados con los datos reales.
   - Hecho cuando: se puede filtrar por hoy, esta semana y la próxima, y cada ficha enlaza a la venta oficial.
5. **Ampliar a 15 fuentes**, con detección de duplicados y panel interno de revisión.
   - Hecho cuando: el panel muestra las fuentes con errores y los posibles duplicados.
6. Portada, salas, organizadores, datos estructurados y sitemap.xml.
7. Blog, Para artistas, Añadir concierto, lista de espera del Pasaporte y páginas legales.
8. Identidad visual y pulido en móvil. Hasta aquí basta con un diseño limpio y provisional.
9. **Prueba de cobertura.** Se elige una semana y se compara a mano con las webs de las salas.
   - Hecho cuando: la web muestra al menos el 90% de los conciertos de las fuentes conectadas. Entonces se lanza.

## Motor de recopilación de eventos

Cada fuente tiene su propio adaptador, un pequeño programa que saca los conciertos de esa web y los entrega en un formato común. Así, si Carnegie Hall cambia su web, solo se arregla su adaptador.

Métodos, en orden de preferencia. Cada adaptador usa el más fiable que ofrezca la fuente:

1. API o feed oficial (JSON, RSS, iCal).
2. Datos estructurados dentro de la página (JSON-LD de tipo schema.org/Event). Muchas salas grandes los publican para Google.
3. Lectura del HTML del calendario. Si la página se carga con JavaScript, se usa un navegador automático (Playwright).
4. Extracción con IA como último recurso: un modelo convierte el HTML en campos estructurados, y el resultado siempre se valida.
5. Envío manual del organizador desde /submit, o importación de un calendario compartido.

### Flujo de cada ejecución

1. **Descargar**, respetando robots.txt, con pausas de varios segundos entre peticiones al mismo dominio y un identificador con email de contacto.
2. **Extraer** al formato común.
3. **Normalizar:** horas en zona America/New_York, precios en USD y nombres de sala enlazados a la tabla de salas.
4. **Deduplicar:** misma sala, misma hora con 30 minutos de margen y título parecido cuentan como el mismo concierto. Los casos dudosos van al panel interno.
5. **Guardar con procedencia:** URL de origen, fecha de extracción y huella del contenido para detectar cambios.
6. **Detectar cambios y cancelaciones:** si un concierto desaparece de su fuente, se marca "sin confirmar" y después se oculta. Nunca se borra.
7. **Avisar:** si una fuente devuelve cero conciertos o falla dos días seguidos, aparece en el panel interno.

Frecuencia: una vez al día, de madrugada. Los conciertos de los próximos tres días se revisan cada seis horas.

### Reglas que no se negocian

- Solo se recogen hechos: título, fecha, hora, sala, intérpretes, programa, precio y enlace de compra.
- No se copian descripciones ni fotos de las webs de origen. Los textos son propios y breves, y las fotos solo se usan con permiso del organizador.
- Antes de conectar una fuente se revisan sus condiciones de uso. Si prohíben la recopilación, se pide permiso o un feed.
- Solo fuentes primarias (salas y organizadores). Nunca se recopila de otros agregadores como Bachtrack o Time Out.
- Nunca se inventa un dato. Si falta el precio, se muestra "See venue for prices".

En general los datos de un evento no tienen derechos de autor, pero los textos y las fotos sí. Conviene confirmarlo con un abogado antes del lanzamiento.

## Fuentes iniciales

Se empieza por las dos instituciones que más conciertos concentran y después se sigue por salas y escuelas con programación regular. Claude Code debe comprobar en cada fuente qué método de recopilación ofrece antes de escribir su adaptador.

| Fuente | Qué incluye | Prioridad |
| --- | --- | --- |
| Carnegie Hall | Stern Auditorium, Zankel Hall y Weill Recital Hall, incluidos los alquileres de sala | 1 (paso 3) |
| Lincoln Center | David Geffen Hall, Alice Tully Hall y las entidades residentes: New York Philharmonic, Metropolitan Opera, Chamber Music Society, Juilliard. Cada una puede tener su propia web | 1 (paso 3) |
| 92NY | Conciertos y recitales | 2 |
| Kaufman Music Center | Merkin Hall | 2 |
| Manhattan School of Music | Conciertos de alumnos y profesores, muchos gratis | 2 |
| Mannes / The New School | Conciertos de alumnos y profesores | 2 |
| Miller Theatre (Columbia) | Temporada propia | 2 |
| Bargemusic | Música de cámara | 2 |
| BAM | Programación de música | 2 |
| Park Avenue Armory | Conciertos y recitales | 2 |
| Trinity Church Wall Street | Conciertos, muchos gratis | 2 |
| St. Thomas Church Fifth Avenue | Conciertos y música coral | 2 |
| The Morgan Library & Museum | Conciertos | 2 |
| National Sawdust | Música contemporánea | 2 |
| Le Poisson Rouge | Clásica y contemporánea | 2 |
| Iglesias, universidades y ensembles independientes | Entran por /submit, por calendarios compartidos o con adaptadores a medida | 3 |

La lista de prioridad 2 es un punto de partida, no un cierre. Se añaden fuentes según cuántos conciertos aportan.

## Modelo de datos

El concierto es la pieza central, y cada concierto guarda de qué fuente viene y cuándo se verificó por última vez. Las tablas viven en Supabase (PostgreSQL); el blog va en archivos dentro del repositorio.

| Tabla | Para qué | Campos clave |
| --- | --- | --- |
| sources | Cada web que se recopila | nombre, URL, método (api, ical, jsonld, html, ia, manual), frecuencia, última ejecución, último estado, nº de eventos, activa |
| venues | Recintos y salas | slug, nombre, dirección, barrio, coordenadas, web, recinto padre (Zankel Hall dentro de Carnegie Hall), aforo, tamaño (big hall 1.000+ butacas, mid, small room menos de 300), foto de la sala con licencia |
| presenters | Organizadores y ensembles | slug, nombre, web, tipo (institución, ensemble, escuela, iglesia) |
| events | Los conciertos | slug, ensemble o artista principal (el título visible es «ensemble at sala»), inicio, fin, sala, organizador, intérpretes (nombre y papel), formato (chamber, orchestra, opera, choral), etiquetas extra (family, film, solo piano…), precio mínimo y máximo, gratis, plazas Pasaporte, enlace de compra, estado, texto propio, última verificación |
| event_works | El programa de cada concierto, obra a obra | concierto, orden, compositor, obra, catálogo (BWV, Op.), «y más» cuando la fuente no da el programa entero |
| composers | Compositores para el filtro y las fichas | slug, nombre completo, nombre corto, años, color del círculo; los círculos del filtro salen de los más programados esa semana |
| picks | Los 5 picks de la semana, elegidos a mano | semana, concierto, posición (1 a 5; el 1 es el destacado), motivo en una frase, autor |
| images | Fotos de conciertos y salas con su permiso | concierto o sala, URL, tipo de fuente (productor, prensa, agencia, sala, banco con licencia, propia), crédito, permiso, fecha del permiso |
| event_sources | Procedencia de cada concierto | concierto, fuente, URL de origen, id externo, fecha de extracción, huella del contenido, datos en bruto |
| review_queue | Lo que necesita ojos humanos | tipo (duplicado, conflicto, error de fuente), detalle, estado |
| submissions | Conciertos enviados desde /submit | datos del concierto, contacto, estado de revisión |
| leads | Contactos desde Para artistas | nombre, email, organización, tipo (grupo, productor, gira), mensaje |
| waitlist | Lista de espera del Pasaporte | email, página de origen, fecha |

Los estados de un concierto son: programado, sin confirmar, cancelado y oculto. Ningún concierto se borra.

## Páginas clave en detalle

Todas las páginas se diseñan primero para móvil. El mensaje para el público es uno: todo lo de clásica en Nueva York, en un solo sitio.

### Portada (`/`)

- Frase principal y buscador en lenguaje natural ("chamber music this weekend under $40").
- Bloques "Tonight", "This weekend" y "Free concerts this week".
- Una selección destacada, hecha a mano al principio.
- Accesos discretos al blog, a Para artistas y a la lista de espera del Pasaporte.

### Calendario (`/concerts`)

- Filtros: fecha (hoy, mañana, fin de semana, semana próxima, rango), barrio, sala, precio, tipo (orquesta, cámara, ópera, coral, recital, contemporánea) y gratis.
- Los filtros se guardan en la URL para poder compartir una búsqueda.
- Lista agrupada por día, con hora, título, sala, precio desde y etiqueta "Free" si aplica.

### Ficha de concierto (`/concerts/[slug]`)

- Título, fecha y hora, sala con mapa, intérpretes y programa.
- Precio desde y botón "Get tickets" que lleva a la venta oficial.
- Línea de procedencia: "Source: carnegiehall.org · Verified Dec 14".
- Botón para añadir al calendario (.ics) y para compartir.
- "More at this venue" y "More this week".
- Datos estructurados JSON-LD de tipo Event.

### Sala y organizador

- Datos básicos, mapa y lista de próximos conciertos.

### Blog

- Dos líneas: guías para el público ("Your first concert at Carnegie Hall") y artículos para grupos sobre crear audiencias.
- Cada artículo termina con un enlace al calendario o a Para artistas.

### Para artistas (`/for-artists`)

- Mensaje: "We help you build your audience."
- Tres bloques: publica tus conciertos gratis, ayuda para llenar la sala y paquetes de producción para grupos que vienen a Nueva York.
- Formulario de contacto que guarda en leads.

### Panel interno (`/admin`)

- Solo para el fundador, con inicio de sesión.
- Estado de cada fuente, cola de revisión, envíos pendientes y contactos.

## Visibilidad en buscadores y asistentes de IA

Cada concierto tiene su propia página, legible tanto por Google como por ChatGPT o Claude. Es lo más barato que hay para captar visitas.

- Páginas renderizadas en el servidor, para que el contenido esté en el HTML sin depender de JavaScript.
- JSON-LD schema.org/Event en cada concierto: nombre, fecha, sala con dirección, intérpretes, precio y enlace de compra.
- sitemap.xml que se regenera cada día, con la fecha de última modificación de cada concierto.
- robots.txt que permite el acceso a los rastreadores de buscadores y de asistentes de IA.
- llms.txt con una descripción breve de la web y enlaces a las páginas de calendario.
- Feeds públicos: un iCal y un JSON con los conciertos de los próximos 30 días. Son la semilla de la futura API.
- Fase 2: API con clave y servidor MCP para que los asistentes consulten y, más adelante, reserven.

## Fotos y derechos

Cada concierto muestra una foto real solo si hay permiso o una fuente que lo autoriza; si no, una imagen propia según el formato. Copiar o enlazar la foto de una web ajena no es seguro en Nueva York: varios tribunales federales del distrito sur han rechazado el "server test" y el Segundo Circuito no lo ha resuelto.

### Orden de búsqueda de la foto de cada evento

1. Subida por el productor o el artista al dar de alta el evento, con la casilla de permiso marcada.
2. Página de prensa del artista o del ensemble. En músicos individuales la foto buena suele estar en la web del ensemble o de su agencia de management, con el crédito del fotógrafo.
3. Agencia de prensa con acuerdo. Una agencia representa a muchos artistas: un acuerdo cubre buena parte del calendario (ejemplo: el Oratorio Society of New York trabaja con WildKat PR).
4. Petición como medio a la sala. Carnegie Hall y el Met facilitan imágenes a la prensa bajo petición; el blog de VIVALDOO es lo que permite pedirlas como medio acreditado.
5. Foto de la sala con licencia comercial. Una foto por sala, comprada una vez en iStock u otro banco de imágenes y guardada en la ficha de la sala; sale en todos sus conciertos. Nunca fotos marcadas "Editorial use only": no permiten uso comercial ni promocional. Si el interior solo existe como editorial, usar la fachada desde la calle o pasar al paso siguiente. La foto no debe sugerir que la sala patrocina VIVALDOO.
6. Imagen propia por formato (coro, orquesta, cámara, piano, ópera): fotos con licencia o las ilustraciones de la marca.

### Reglas

- Crédito del fotógrafo siempre visible junto a la foto.
- Enlace a la página oficial de entradas en cada evento.
- Correo de retirada visible; una foto se retira en menos de 24 horas.
- Cada foto se guarda con su origen, su permiso y la fecha del permiso (tabla images: event_id, url, source_type, credit, permission, granted_at).
- Comprobar que la foto es del artista correcto: hay nombres repetidos (Musica Sacra de Nueva York y Musica Sacra de Boston no tienen relación).
- Las producciones propias y los grupos con paquete de producción incluyen la cesión de fotos en el contrato.

Casilla de permiso en el alta (texto a cerrar con el abogado): "Autorizo a VIVALDOO a mostrar las imágenes de prensa de este evento, con crédito al fotógrafo, para promocionarlo."

Pendiente: consulta con un abogado de propiedad intelectual de Nueva York sobre la casilla, los términos de uso y el uso de imágenes enlazadas.

## Stack técnico recomendado

Una pila sencilla y barata, que una sola persona con Claude Code puede mantener. Los costes de la fase 1 deberían quedarse en los planes gratuitos o de entrada de cada servicio.

| Parte | Herramienta | Por qué |
| --- | --- | --- |
| Web | Next.js con TypeScript y Tailwind | Renderizado en servidor, bueno para buscadores |
| Base de datos y acceso | Supabase (PostgreSQL y Auth) | Ya previsto en el plan; incluye el inicio de sesión del panel |
| Alojamiento web | Vercel | Despliegue automático desde el repositorio |
| Recopilación | Scripts en TypeScript con Playwright, ejecutados por GitHub Actions con un horario programado | Playwright necesita un navegador completo, que no cabe en funciones ligeras |
| Extracción con IA | API de Claude, solo para fuentes sin estructura | Se usa poco, así que el coste es bajo |
| Blog | Archivos MDX en el repositorio | Sin gestor de contenidos que mantener |
| Mapas | Mapbox o Google Maps | Mapa en salas y conciertos |
| Analítica | Plausible o Vercel Analytics | Simple y respetuosa con la privacidad |

El buscador de la portada empieza con búsqueda por texto y filtros. La interpretación en lenguaje natural se añade cuando el calendario esté completo.

## Decisiones pendientes

- [ ] Confirmar el nombre tras la búsqueda de marcas y comprar el dominio.
- [x] Crear las cuentas de GitHub, Supabase y Vercel a nombre de VIVALDOO, separadas de CreArtBox.
- [ ] Confirmar que la web se lanza solo en inglés.
- [ ] Identidad visual y guía de marca: dirección elegida (homepage 9, Goudy + Jost, subrayado rojo); falta trazar el logo en vectores.
- [ ] Consulta legal sobre la recopilación de datos de otras webs.
- [ ] Decidir quién escribe el blog y con qué frecuencia.
