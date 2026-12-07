# Página de anime enriquecida: personajes, staff, tags, rankings y dónde verlo

Fecha: 2026-12-07 · Alcance: `Anitrack-Backend` + `Anitrack-Frontend`

## Intención

La página de detalle (`/anime/[id]`) muestra hoy datos básicos: metadatos, sinopsis, tráiler, relacionados y episodios. El usuario quiere ver **más datos y mejor organizados** de cada anime, en concreto:

- personajes con sus seiyuus
- tags
- rankings o insignias ("#1 mejor valorado de todos los tiempos")
- staff
- **dónde verlo** (Crunchyroll, Netflix, Disney+…)

Además, la lista de episodios tiene que **paginarse**: animes como One Piece dibujan hoy más de 1100 filas de una vez.

## Objetivos

- Mostrar en la página de detalle rankings, tags, enlaces de streaming, un adelanto de personajes y un adelanto del staff.
- Sumar páginas completas `/anime/a-{id}/personajes` y `/anime/a-{id}/staff`, que se puedan compartir e indexar.
- Paginar el panel de episodios en bloques de 50.
- Mantener **una sola petición a AniList** por cada vista de la página de detalle.

## No objetivos

- Páginas propias de personaje, seiyuu o persona del staff dentro de AniTrack.
- Traducir los tags (quedan en inglés, como los da AniList).
- Saber en qué países está disponible cada plataforma de streaming (AniList no lo informa).
- Seiyuus en otros idiomas que no sean japonés.
- Cambios en "Mi lista", el calendario o el catálogo.

## Anti-objetivos (fallaría aunque funcione)

- Hacer más lenta "Mi lista": la consulta en lote (`FETCH_ANIMES_BY_MAL_IDS_QUERY`, 50 animes por vez) **no** debe pedir personajes, staff ni los demás campos nuevos.
- Multiplicar las peticiones a AniList por cada visita (rate limit).
- Mostrar spoilers sin que el usuario lo pida (tags marcados como spoiler).
- Romper el modo consecutivo de episodios al paginar.

## Restricciones

- Todo pasa por el backend (Spring). El frontend nunca consulta AniList directamente.
- `ANIME_MEDIA_FIELDS` en `AniListClient` es compartido entre `FETCH_ANIME_BY_ID_QUERY` y `FETCH_ANIMES_BY_MAL_IDS_QUERY`. Los campos nuevos van en una consulta **solo de detalle**.
- La página de detalle es ISR con `revalidate: 86400` en `getAnimeById`. Las páginas nuevas siguen el mismo patrón.
- URL canónica por anime: `/anime/a-{aniListId}`. `/anime/m-{malId}` redirige con `permanentRedirect`. Las subpáginas `/personajes` y `/staff` deben comportarse igual.
- Convenciones del frontend en `AGENTS.md`: server actions en `actions/`, alias `@/*`, el componente `Button` compartido y los tokens de Tailwind de `globals.css`.

## Enfoques considerados

1. **Ampliar el endpoint de detalle y sumar dos endpoints paginados** *(elegido)*. `GET /anime/{id}` y `GET /anime/mal/{id}` usan una consulta propia que agrega rankings, tags, enlaces externos, los primeros personajes y el primer staff. Se suman `GET /anime/{id}/characters?page=N` y `GET /anime/{id}/staff?page=N` para las páginas completas. Sigue siendo una petición a AniList por visita, con el caché ISR de un día. En contra: la respuesta del detalle crece un poco.
2. **Un endpoint por sección** (`/rankings`, `/tags`, `/streaming`, `/characters`, `/staff`) pedidos en paralelo. Si falla una sección el resto se muestra igual, pero son 5 o 6 peticiones a AniList por visita en vez de 1, y AniList limita las peticiones por minuto. Descartado por eso.
3. **El frontend consulta AniList directo.** Descartado porque rompe el patrón actual y pierde el caché del backend.

## Diseño decidido

### Disposición de la página de detalle (escritorio)

Una sola página por secciones, sin pestañas (opción B del boceto), con el staff **debajo de los episodios**.

```
┌─────────────── banner ───────────────┐
│ ┌──────────┐  Título · géneros         │
│ │ portada  │  [Tu lista]               │
│ ├──────────┤  Sinopsis                 │
│ │Dónde     │  Personajes   Ver todos → │
│ │verlo     │  Tráiler                  │
│ ├──────────┤  Episodios (paginados)    │
│ │Rankings  │  Staff        Ver todos → │
│ ├──────────┤                           │
│ │Datos     │                           │
│ ├──────────┤                           │
│ │Tags      │                           │
│ ├──────────┤                           │
│ │Relación. │                           │
│ └──────────┘                           │
└──────────────────────────────────────┘
```

- **Columna izquierda:** portada → dónde verlo → rankings → datos (el `MetadataCard` actual) → tags → relacionados.
- **Columna principal:** título y géneros (`AnimeHeader`) → controles de lista (solo con sesión) → sinopsis → adelanto de personajes → tráiler → episodios (solo con sesión) → adelanto de staff.
- Sin sesión no hay panel de episodios, así que el staff queda justo después del tráiler.
- Cada sección nueva se oculta si no hay datos (sin streaming, sin rankings, etc.).

### Dónde verlo

- Se toman de `externalLinks` de AniList los de `type == STREAMING`.
- Cada enlace se muestra con el nombre del sitio, el ícono (`icon`) y el color (`color`) si AniList los da, y abre `url` en una pestaña nueva.
- Si el enlace trae `language`, se puede mostrar como etiqueta chica (por ejemplo, Crunchyroll en japonés y en inglés como dos enlaces).

### Rankings / insignias

- Se toman de `rankings` de AniList (`rank`, `type` RATED|POPULAR, `allTime`, `year`, `season`, `format`, `context`).
- Se muestran **como máximo 3**, priorizando: 1) los `allTime`, 2) los del año (`year` sin `season`), 3) los de temporada. Dentro de cada grupo, el `rank` más bajo primero.
- El texto se arma en español en el frontend a partir de los campos estructurados (por ejemplo, "#1 Mejor valorado · histórico" o "#4 Más popular · 2023"), **no** desde `context`, que viene en inglés.
- *(Decisión propia.)* Cada ranking de AniList es dentro de un `format`. Si el formato es `TV`, la etiqueta no lo menciona, igual que en AniList. Para cualquier otro formato se agrega entre paréntesis ("#3 Mejor valorada (película) · histórico") para no exagerar el ranking. Etiquetas: `MOVIE` → película, `OVA` → OVA, `ONA` → ONA, `SPECIAL` → especial, `TV_SHORT` → TV corta, `MUSIC` → video musical.
- RATED y POPULAR usan dos estilos de insignia distintos (dorado y azul en el boceto).

### Tags

- Se toman de `tags` de AniList (`name`, `rank` = porcentaje, `isGeneralSpoiler`, `isMediaSpoiler`, `category`).
- Ordenados por `rank` descendente, mostrados como chips "Nombre NN%".
- Los tags con `isGeneralSpoiler || isMediaSpoiler` se **ocultan por defecto**, con un botón "Mostrar spoilers" que los revela en el mismo lugar.
- Nombres en inglés, sin traducir.

### Personajes

- **Adelanto en la página de detalle:** los primeros 6 personajes, ordenados por rol (MAIN antes que SUPPORTING) y relevancia. Cada tarjeta muestra la imagen y el nombre del personaje a la izquierda y la imagen y el nombre del **seiyuu japonés** a la derecha (si lo hay). Enlace "Ver todos →" a `/anime/a-{id}/personajes`, solo si hay más de los que se muestran.
- **Página completa `/anime/a-{id}/personajes`:** todos los personajes paginados, con la misma tarjeta y el rol (Principal / Secundario / De fondo). Encabezado con el título del anime y un enlace para volver al detalle.

### Staff

- *(Decisión propia.)* AniList devuelve una entrada por cada rol, así que la misma persona puede aparecer varias veces ("Director" y "Storyboard (ep 1)"). Las entradas se **agrupan por persona dentro de cada página**, con sus roles unidos ("Director, Storyboard (ep 1)"). No se pide el staff completo para agrupar, por el rate limit. Una persona puede repetirse entre dos páginas de la vista completa, y es aceptable.
- **Adelanto:** el detalle pide las primeras 12 entradas, las agrupa y muestra las primeras 6 personas, ordenadas por relevancia, como "Roles · Nombre" con imagen. Enlace "Ver todos →" a `/anime/a-{id}/staff`, solo si hay más.
- **Página completa `/anime/a-{id}/staff`:** todo el staff paginado (25 entradas por página, agrupadas por persona dentro de la página).
- El rol viene en inglés desde AniList ("Director", "Music", "Original Creator"…) y se muestra tal cual.

### Paginación de episodios (solo frontend)

- `EpisodesPanel` divide los episodios en bloques de 50: selectores de rango `[1–50] [51–100] …`, desplazables en horizontal si no entran.
- Si `total <= 50`, no se muestra ningún selector (queda como hoy).
- Al cargar se abre en el bloque que contiene el **siguiente episodio sin ver** (`numEpisodes + 1`, limitado a `total`). Si el anime no está en la lista, se abre en el primer bloque.
- El estado `watched[]` de `AnimeStatusContext` sigue cubriendo la serie completa. El modo consecutivo marca todos los episodios anteriores aunque estén en otros bloques. Solo cambia qué filas se dibujan.

### Backend

- **Consulta de detalle nueva** en `AniListClient`: `ANIME_MEDIA_FIELDS` + campos de detalle. `findById` y `findByMalId` pasan a usarla. `FETCH_ANIMES_BY_MAL_IDS_QUERY` no cambia.
  - `rankings { rank type format year season allTime context }`
  - `tags { id name rank category isGeneralSpoiler isMediaSpoiler }`
  - `externalLinks { id site url type icon color language }` (se filtra `STREAMING` en el backend)
  - `characters(page: 1, perPage: 6, sort: [ROLE, RELEVANCE, ID]) { pageInfo { total hasNextPage } edges { role node { id name { full native } image { large medium } } voiceActors(language: JAPANESE, sort: [RELEVANCE, ID]) { id name { full native } image { large medium } } } }`. Solo se usa el primer seiyuu de cada personaje.
  - `staff(page: 1, perPage: 12, sort: [RELEVANCE, ID]) { pageInfo { total hasNextPage } edges { role node { id name { full native } image { large medium } } } }`
- **Modelo:** `Anime` (dominio) y el DTO de respuesta suman `rankings`, `tags`, `streamingLinks`, `characters` (lista + `hasMore`) y `staff` (lista + `hasMore`). Los otros usos de `Anime` (lote, listados) dejan esos campos en `null`.
- **Endpoints nuevos** en `AnimeController`:
  - `GET /api/v1/anime/{id}/characters?page=N` → `{ items: [...], page, hasNextPage, total }`
  - `GET /api/v1/anime/{id}/staff?page=N` → misma forma
  - `{id}` es el id de AniList. Página por defecto: 1. Tamaño de página: 25 (el máximo de AniList).
  - Si el anime no existe → 404, con el mismo manejo de errores que `GET /anime/{id}`.

### Frontend

- Tipos nuevos en `types/anime/` para ranking, tag, enlace de streaming, personaje (con seiyuu), miembro del staff y página paginada. `Anime` suma esos campos como opcionales.
- Server actions nuevas en `actions/anime/`: `getAnimeCharacters(id, page)` y `getAnimeStaff(id, page)`, con `revalidate: 86400` y el mismo contrato de errores que `getAnimeById` (404 → `null`, otro error → `throw`).
- Componentes nuevos en `components/anime/`: dónde verlo, rankings, tags (con el botón de spoilers, que es lo único interactivo), adelanto de personajes, adelanto de staff, y la tarjeta de personaje y la de staff, reutilizadas en las subpáginas.
- Rutas nuevas: `app/anime/[id]/personajes/page.tsx` y `app/anime/[id]/staff/page.tsx`, con la paginación en la URL (`?pagina=N`), renderizadas en el servidor, `generateMetadata` propio ("Personajes de {título}") y canonical / redirección desde `m-{malId}` como el detalle.

## Decisiones del builder

- Tamaño exacto de las imágenes, espaciados y estilos finales, siempre con los tokens existentes.
- Orden de las secciones nuevas en móvil (el detalle usa clases `order-*` para intercalar las columnas). Sugerencia: portada → título → controles → dónde verlo → rankings → sinopsis → personajes → tráiler → episodios → staff → datos → tags → relacionados.
- Controles de paginación de las subpáginas (anterior/siguiente con números u otra forma), siempre con enlaces reales (`?pagina=N`) para que se puedan indexar.
- Si las subpáginas van al `sitemap.ts` o no.
- Nombres de clases, DTOs y mappers, siguiendo la estructura existente (`client/anilist/dto`, `mapper`, `controller/dto`).
- Tests: el backend tiene tests unitarios en `importer/`. El frontend refleja el árbol en `__tests__/`. Cubrir como mínimo la selección de rankings, el filtro de tags spoiler, el cálculo del bloque inicial de episodios y las server actions nuevas.
