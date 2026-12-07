# Página de anime enriquecida — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** que la página de cada anime muestre rankings, tags (con spoilers ocultos), dónde verlo, un adelanto de personajes y de staff, con subpáginas completas `/personajes` y `/staff`, y episodios paginados en bloques de 50.

**Arquitectura:** el backend agrega una consulta a AniList **solo de detalle** (los campos de siempre más los nuevos) y dos endpoints paginados para personajes y staff. La consulta en lote de "Mi lista" no cambia. El frontend suma tipos, dos server actions, componentes nuevos en `components/anime/`, dos rutas y la paginación en `EpisodesPanel`.

**Stack:** Spring Boot 4 (Java, records, Lombok, WebClient, JUnit 5 + AssertJ) · Next.js 16 App Router, React 19, TypeScript, Tailwind v4, Jest + Testing Library.

**Spec:** `Anitrack-Frontend/docs/superpowers/specs/2026-12-07-anime-detail-enriched-design.md`

Repos: `/home/graso/projects/Anitrack/Anitrack-Backend` (rama `main`) y `/home/graso/projects/Anitrack/Anitrack-Frontend` (ya en la rama `feat/anime-detail-enriched`).

## Restricciones globales

- Todo pasa por el backend. El frontend nunca llama a AniList.
- `FETCH_ANIMES_BY_MAL_IDS_QUERY` (lote de "Mi lista") **no** pide rankings, tags, externalLinks, characters ni staff.
- Una sola petición a AniList por vista de detalle.
- Adelanto de personajes: 6 (`perPage: 6`, `sort: [ROLE, RELEVANCE, ID]`), solo el primer seiyuu `JAPANESE`.
- Adelanto de staff: pide 12 entradas (`perPage: 12`, `sort: [RELEVANCE, ID]`), agrupa por persona y muestra 6.
- Subpáginas: 25 entradas por página de AniList, staff agrupado por persona dentro de la página.
- Tags spoiler (`isGeneralSpoiler || isMediaSpoiler`) ocultos por defecto. Botón con el texto "Mostrar spoilers". Nombres en inglés.
- Rankings: máximo 3. Orden: `allTime` → año sin temporada → temporada. Dentro de cada grupo, `rank` ascendente. Texto en español armado desde los campos, nunca desde `context`.
- Etiquetas de formato (solo si `format !== "TV"`): `MOVIE` película, `OVA` OVA, `ONA` ONA, `SPECIAL` especial, `TV_SHORT` TV corta, `MUSIC` video musical.
- Episodios: bloques de 50, sin selector si `total <= 50`. Se abre en el bloque del episodio `numEpisodes + 1` (limitado a `total`).
- Fetches del frontend: `revalidate: 86400`. 404 → `null`, cualquier otro error → `throw` (mismo contrato que `getAnimeById`).
- URL canónica `/anime/a-{aniListId}`. `m-{malId}` redirige con `permanentRedirect`, también en las subpáginas.
- Convenciones de `Anitrack-Frontend/AGENTS.md`: alias `@/*`, `Button` compartido, tokens de Tailwind de `globals.css`.
- Pre-commit del frontend: `npx tsc --noEmit && npx eslint . && npx jest`. Backend: `./mvnw test`.

## Foco de revisión

1. **Anime sin datos nuevos** (estreno reciente u obscuro): sin streaming, rankings, tags, personajes ni staff. AniList devuelve listas vacías o `null`. No se rompe nada y cada sección se oculta. → test en Task 1 (fixture vacía) y en Task 5/6 (componentes con listas vacías devuelven nada).
2. **Personaje sin seiyuu japonés** (`voiceActors: []`): la tarjeta muestra solo el personaje. → test en Task 1 y Task 6.
3. **`?pagina=` inválido** (`abc`, `0`, `-3`, `["2","3"]`) → página 1. Página más allá de la última (lista vacía con `pagina > 1`) → `notFound()`. → test en Task 9.
4. **Respuesta del lote ("Mi lista")**: los animes llegan con los campos nuevos en `null`. `AnimeResponse` y el frontend no deben fallar. → test en Task 1 (fixture sin campos nuevos) y en Task 2 (la consulta en lote no los pide).
5. **Episodios cuando el estado llega tarde**: `numEpisodes` llega después del primer render. El bloque tiene que moverse al del siguiente episodio sin ver mientras el usuario no haya tocado nada, y después quedarse quieto (marcar el 50 no salta al bloque 51–100). Bordes de 50 y 51 episodios. → tests en Task 8.

---

### Task 1: Backend — modelos y mapeo de los datos de detalle

**Archivos:**
- Crear (en `src/main/java/com/graso/anitrack/anime/model/`): `MediaRanking.java`, `MediaTag.java`, `StreamingLink.java`, `VoiceActor.java`, `AnimeCharacter.java`, `StaffMember.java`, `PageResult.java`
- Modificar: `anime/model/Anime.java`, `anime/controller/dto/AnimeResponse.java`, `anime/client/anilist/dto/ResponseFetchByIdAniListDto.java`, `anime/client/anilist/mapper/AniListAnimeMapper.java`
- Test: `src/test/java/com/graso/anitrack/anime/client/anilist/mapper/AniListAnimeMapperDetailTest.java`, fixtures `src/test/resources/anilist/media-detail.json` y `src/test/resources/anilist/media-empty.json`

**Interfaces:**
- Produce (modelos, `com.graso.anitrack.anime.model`):
  - `record MediaRanking(int rank, String type, String format, Integer year, String season, boolean allTime)`
  - `record MediaTag(String name, int rank, String category, boolean spoiler)`
  - `record StreamingLink(String site, String url, String icon, String color, String language)`
  - `record VoiceActor(int id, String name, String nativeName, String image)`
  - `record AnimeCharacter(int id, String name, String nativeName, String image, String role, VoiceActor voiceActor)`. `voiceActor` puede ser `null`.
  - `record StaffMember(int id, String name, String nativeName, String image, List<String> roles)`
  - `record PageResult<T>(List<T> items, int page, boolean hasNextPage, Integer total)`
  - `Anime` suma al final (después de `nextAiringEpisode`): `List<MediaRanking> rankings, List<MediaTag> tags, List<StreamingLink> streamingLinks, PageResult<AnimeCharacter> characters, PageResult<StaffMember> staff`. Todos `null` cuando la consulta no los pidió (lote).
  - `AnimeResponse` suma esos 5 componentes con los mismos nombres.
  - En `AniListAnimeMapper`: `public PageResult<AnimeCharacter> toCharacterPage(ResponseFetchByIdAniListDto.Data.Characters dto, int page)` y `public PageResult<StaffMember> toStaffPage(ResponseFetchByIdAniListDto.Data.Staff dto, int page)`. Task 3 los usa.
- DTO (records anidados nuevos en `ResponseFetchByIdAniListDto.Data`). `Media` suma al final: `List<Ranking> rankings, List<MediaTagDto> tags, List<ExternalLink> externalLinks, Characters characters, Staff staff`.
  - `Ranking(Integer rank, String type, String format, Integer year, String season, Boolean allTime, String context)`
  - `MediaTagDto(Integer id, String name, Integer rank, String category, Boolean isGeneralSpoiler, Boolean isMediaSpoiler)`
  - `ExternalLink(Integer id, String site, String url, String type, String icon, String color, String language)`
  - `PageInfo(Integer total, Boolean hasNextPage)`
  - `PersonName(String full, @JsonProperty("native") String nativeName)` (`native` es palabra reservada en Java)
  - `PersonImage(String large, String medium)`
  - `Person(int id, PersonName name, PersonImage image)`
  - `CharacterEdge(String role, Person node, List<Person> voiceActors)`
  - `Characters(PageInfo pageInfo, List<CharacterEdge> edges)`
  - `StaffEdge(String role, Person node)`
  - `Staff(PageInfo pageInfo, List<StaffEdge> edges)`

- [ ] **Paso 1: Crear la rama del backend**

```bash
cd /home/graso/projects/Anitrack/Anitrack-Backend && git checkout -b feat/anime-detail-enriched
```

- [ ] **Paso 2: Escribir las fixtures**

`media-detail.json`: una respuesta `{"data":{"Media":{...}}}` con los campos mínimos que `toDomain` necesita (`id: 154587`, `idMal: 52991`, `title`, `description: "<p>x</p>"`, `genres: []`, `synonyms: []`) y además:
- `rankings`: `{rank:1,type:"RATED",format:"TV",allTime:true}`, `{rank:4,type:"POPULAR",format:"TV",year:2023,allTime:false}`
- `tags`: `{name:"Elf",rank:96,category:"Cast-Traits",isGeneralSpoiler:false,isMediaSpoiler:false}`, `{name:"Tragedy",rank:70,isGeneralSpoiler:false,isMediaSpoiler:true}`
- `externalLinks`: uno `STREAMING` (`site:"Crunchyroll"`, `url`, `icon`, `color:"#F88B24"`, `language:"Japanese"`) y uno `INFO` (`site:"Twitter"`)
- `characters`: `pageInfo {total:40, hasNextPage:true}`, dos edges: Frieren (`MAIN`, con dos voiceActors, el primero `Atsumi Tanezaki`) y Stark (`MAIN`, `voiceActors: []`)
- `staff`: `pageInfo {total:30, hasNextPage:false}`, edges en este orden: Saitou `Director`, Evan Call `Music`, Saitou `Storyboard (ep 1)`

`media-empty.json`: mismos campos mínimos, sin `rankings`, `tags`, `externalLinks`, `characters` ni `staff` (como llega del lote).

- [ ] **Paso 3: Escribir los tests que fallan**

`AniListAnimeMapperDetailTest` deserializa con `new com.fasterxml.jackson.databind.ObjectMapper()` (igual que `MyAnimeListApiClient`) a `ResponseFetchByIdAniListDto` y llama a `new AniListAnimeMapper().toDomain(dto)`.

```java
@Test void mapsRankingsTagsAndOnlyStreamingLinks() {
    Anime a = map("media-detail.json");
    assertThat(a.getRankings()).extracting(MediaRanking::rank).containsExactly(1, 4);
    assertThat(a.getRankings().get(0).allTime()).isTrue();
    assertThat(a.getTags()).extracting(MediaTag::name, MediaTag::spoiler)
        .containsExactly(tuple("Elf", false), tuple("Tragedy", true));
    assertThat(a.getStreamingLinks()).extracting(StreamingLink::site).containsExactly("Crunchyroll");
}
@Test void mapsCharactersWithFirstJapaneseVoiceActorOrNull() {
    PageResult<AnimeCharacter> c = map("media-detail.json").getCharacters();
    assertThat(c.items()).extracting(AnimeCharacter::name).containsExactly("Frieren", "Stark");
    assertThat(c.items().get(0).voiceActor().name()).isEqualTo("Atsumi Tanezaki");
    assertThat(c.items().get(1).voiceActor()).isNull();
    assertThat(c.hasNextPage()).isTrue();
    assertThat(c.page()).isEqualTo(1);
}
@Test void groupsStaffByPersonKeepingFirstAppearanceOrder() {
    PageResult<StaffMember> s = map("media-detail.json").getStaff();
    assertThat(s.items()).extracting(StaffMember::name).containsExactly("Keiichirou Saitou", "Evan Call");
    assertThat(s.items().get(0).roles()).containsExactly("Director", "Storyboard (ep 1)");
}
@Test void staffPreviewShowsSixPeopleAndHasMoreWhenGroupedExceedsSix() { /* fixture inline con 8 personas distintas y hasNextPage:false → 6 items, hasNextPage true */ }
@Test void batchShapedMediaLeavesNewFieldsNull() {
    Anime a = map("media-empty.json");
    assertThat(a.getRankings()).isNull();
    assertThat(a.getCharacters()).isNull();
    assertThat(AnimeResponse.from(a).staff()).isNull();
}
```

- [ ] **Paso 4: Correr y ver que falla**

Run: `./mvnw test -Dtest=AniListAnimeMapperDetailTest`
Expected: falla la compilación (`MediaRanking` y los otros no existen).

- [ ] **Paso 5: Implementar modelos, DTO y mapeo**

- `toDomain(Media)` mapea los 5 campos nuevos. Si el campo del DTO es `null`, el del dominio queda `null`. Si es una lista vacía, queda vacía.
- `MediaTag.spoiler = TRUE.equals(isGeneralSpoiler) || TRUE.equals(isMediaSpoiler)`.
- `streamingLinks` filtra `type == "STREAMING"`.
- La imagen de cada persona es `large`, o `medium` si `large` falta.
- Para el adelanto del staff: `toStaffPage(dto, 1)` limitado a 6 personas, con `hasNextPage = agrupados.size() > 6 || pageInfo.hasNextPage`. El adelanto de personajes usa `toCharacterPage(dto, 1)` tal cual.
- `toStaffPage` agrupa por `node.id` con un `LinkedHashMap` (orden de primera aparición) y une los roles en orden.
- Los `PageResult` del mapper toman `total` y `hasNextPage` de `pageInfo` (`hasNextPage` null → `false`).

- [ ] **Paso 6: Correr y ver que pasa**

Run: `./mvnw test -Dtest=AniListAnimeMapperDetailTest`
Expected: PASS (5 tests)

- [ ] **Paso 7: Commit**

```bash
git add -A src && git commit -m "feat(anime): modelos y mapeo de rankings, tags, streaming, personajes y staff"
```

---

### Task 2: Backend — consulta solo de detalle

**Archivos:**
- Modificar: `anime/client/anilist/AniListClient.java`
- Test: `src/test/java/com/graso/anitrack/anime/client/anilist/AniListClientQueriesTest.java`

**Interfaces:**
- Consume: los campos de DTO de Task 1.
- Produce: constantes package-private `ANIME_DETAIL_FIELDS`, `FETCH_ANIME_BY_ID_QUERY` y `FETCH_ANIMES_BY_MAL_IDS_QUERY`. Se les quita `private` para poder testearlas. `findById` y `findByMalId` mantienen la firma.

- [ ] **Paso 1: Escribir el test que falla**

```java
@Test void detailQueryAsksForAllNewFields() {
    assertThat(AniListClient.FETCH_ANIME_BY_ID_QUERY)
        .contains("rankings", "isMediaSpoiler", "externalLinks",
                  "characters(page: 1, perPage: 6, sort: [ROLE, RELEVANCE, ID])",
                  "voiceActors(language: JAPANESE", "staff(page: 1, perPage: 12, sort: [RELEVANCE, ID])");
}
@Test void batchQueryStaysLean() {
    assertThat(AniListClient.FETCH_ANIMES_BY_MAL_IDS_QUERY)
        .doesNotContain("rankings", "externalLinks", "characters", "staff");
}
```

- [ ] **Paso 2: Correr y ver que falla**

Run: `./mvnw test -Dtest=AniListClientQueriesTest`
Expected: falla la compilación (las constantes son privadas).

- [ ] **Paso 3: Implementar**

`ANIME_DETAIL_FIELDS` = `ANIME_MEDIA_FIELDS` + los bloques de la sección "Backend" del spec (rankings, tags, externalLinks, characters y staff), con `staff(... perPage: 12 ...)`. `FETCH_ANIME_BY_ID_QUERY` pasa a usar `ANIME_DETAIL_FIELDS`. `FETCH_ANIMES_BY_MAL_IDS_QUERY` no cambia.

- [ ] **Paso 4: Correr toda la suite**

Run: `./mvnw test`
Expected: PASS (incluye los tests de `importer/` y `AniTrackApplicationTests`)

- [ ] **Paso 5: Commit**

```bash
git add -A src && git commit -m "feat(anime): consulta de detalle propia con los datos nuevos"
```

---

### Task 3: Backend — endpoints paginados de personajes y staff

**Archivos:**
- Modificar: `anime/client/anilist/AniListClient.java`, `anime/service/AnimeService.java`, `anime/controller/AnimeController.java`
- Test: suma casos en `AniListClientQueriesTest` y en `AniListAnimeMapperDetailTest`

**Interfaces:**
- Consume: `toCharacterPage` y `toStaffPage` (Task 1).
- Produce:
  - `AniListClient.findCharacters(int id, int page): PageResult<AnimeCharacter>` y `findStaff(int id, int page): PageResult<StaffMember>`. Reusan `ResponseFetchByIdAniListDto` (solo viene `Media.characters` o `Media.staff`). Si `data.Media` es `null` → `PageResult` vacío.
  - `AnimeService.getCharacters(int id, int page)` y `getStaff(int id, int page)`, que delegan en el client.
  - `GET /api/v1/anime/{id}/characters?page=N` y `GET /api/v1/anime/{id}/staff?page=N` (`@RequestParam(defaultValue = "1") @Min(1) int page`) → `PageResult` como JSON `{items, page, hasNextPage, total}`. Un anime inexistente: AniList responde 404, `WebClientResponseException` lo propaga y `GlobalExceptionHandler` devuelve 404 (igual que `GET /{id}`).
  - Constantes `FETCH_CHARACTERS_PAGE_QUERY` y `FETCH_STAFF_PAGE_QUERY` (`query($id: Int, $page: Int)`, `perPage: 25`, mismos `sort` y campos que el adelanto).

- [ ] **Paso 1: Escribir los tests que fallan**

```java
// AniListClientQueriesTest
@Test void pageQueriesUse25PerPageAndPageVariable() {
    assertThat(AniListClient.FETCH_CHARACTERS_PAGE_QUERY).contains("page: $page", "perPage: 25", "voiceActors(language: JAPANESE");
    assertThat(AniListClient.FETCH_STAFF_PAGE_QUERY).contains("page: $page", "perPage: 25");
}
// AniListAnimeMapperDetailTest
@Test void staffPageGroupsWithinPageAndKeepsPageNumber() {
    PageResult<StaffMember> p = mapper.toStaffPage(staffDtoFrom("media-detail.json"), 3);
    assertThat(p.page()).isEqualTo(3);
    assertThat(p.items()).hasSize(2);
    assertThat(p.hasNextPage()).isFalse();
}
```

- [ ] **Paso 2: Correr y ver que falla**

Run: `./mvnw test -Dtest='AniListClientQueriesTest,AniListAnimeMapperDetailTest'`
Expected: FAIL (las constantes nuevas no existen).

- [ ] **Paso 3: Implementar client, service y controller** según las interfaces de arriba. `toStaffPage` **no** limita a 6 cuando se usa para una página completa (el límite de 6 es solo del adelanto, en `toDomain`).

- [ ] **Paso 4: Correr la suite**

Run: `./mvnw test`
Expected: PASS

- [ ] **Paso 5: Verificar contra AniList real**

Run (con el backend levantado con `./mvnw spring-boot:run`):
`curl -s "localhost:8080/api/v1/anime/154587/characters?page=2" | head -c 400` → JSON con `"page":2` e `items` no vacío.
`curl -s "localhost:8080/api/v1/anime/154587" | grep -o '"rankings":\[[^]]*' | head -c 200` → rankings presentes.
`curl -s -o /dev/null -w '%{http_code}' "localhost:8080/api/v1/anime/999999999/staff"` → `404`.
(El puerto puede ser otro: ver `BACKEND_URL` en `Anitrack-Frontend/.env`.)

- [ ] **Paso 6: Commit**

```bash
git add -A src && git commit -m "feat(anime): endpoints paginados de personajes y staff"
```

---

### Task 4: Frontend — tipos y server actions

**Archivos:**
- Crear: `types/anime/AnimeExtras.ts`, `actions/anime/getAnimeCharacters.ts`, `actions/anime/getAnimeStaff.ts`
- Modificar: `types/anime/Anime.ts`
- Test: `__tests__/actions/anime/getAnimePeople.test.ts`

**Interfaces:**
- Produce (`@/types/anime/AnimeExtras`): `AnimeRanking { rank: number; type: "RATED" | "POPULAR"; format: string; year: number | null; season: string | null; allTime: boolean }`, `AnimeTag { name: string; rank: number; category: string | null; spoiler: boolean }`, `StreamingLink { site: string; url: string; icon: string | null; color: string | null; language: string | null }`, `VoiceActor { id: number; name: string; nativeName: string | null; image: string | null }`, `AnimeCharacter { id: number; name: string; nativeName: string | null; image: string | null; role: "MAIN" | "SUPPORTING" | "BACKGROUND"; voiceActor: VoiceActor | null }`, `StaffMember { id: number; name: string; nativeName: string | null; image: string | null; roles: string[] }`, `PageResult<T> { items: T[]; page: number; hasNextPage: boolean; total: number | null }`.
- `Anime` suma campos opcionales: `rankings?`, `tags?`, `streamingLinks?`, `characters?: PageResult<AnimeCharacter> | null`, `staff?: PageResult<StaffMember> | null` (las listas, `| null`).
- `getAnimeCharacters(id: number, page: number): Promise<PageResult<AnimeCharacter> | null>` → `${BACKEND_URL}/api/v1/anime/${id}/characters?page=${page}`. `getAnimeStaff` igual con `/staff`. Las dos con `"use server"`, `method: "GET"` y `next: { revalidate: 86400 }`.

- [ ] **Paso 1: Escribir los tests que fallan** (mismo estilo que `getAnimeById.test.ts`, mockeando `global.fetch`)

```ts
it("pide la página de personajes con revalidate de un día", async () => { /* ok → devuelve el body; fetch llamado con stringContaining("/api/v1/anime/154587/characters?page=2") y objectContaining({ next: { revalidate: 86400 } }) */ });
it("404 devuelve null", async () => { /* status 404 → null */ });
it("otro error lanza", async () => { /* status 500 → rejects.toThrow() */ });
it("getAnimeStaff usa /staff", async () => { /* stringContaining("/api/v1/anime/154587/staff?page=1") */ });
```

- [ ] **Paso 2: Correr y ver que falla**: `npx jest __tests__/actions/anime/getAnimePeople.test.ts` → no encuentra el módulo.
- [ ] **Paso 3: Implementar tipos y actions** según las interfaces.
- [ ] **Paso 4: Correr y ver que pasa**: mismo comando → PASS. Además, `npx tsc --noEmit` sin errores.
- [ ] **Paso 5: Commit**

```bash
git add types actions __tests__/actions && git commit -m "feat(anime): tipos y server actions de personajes y staff"
```

---

### Task 5: Frontend — rankings, dónde verlo y tags

**Archivos:**
- Crear: `utils/rankings.ts`, `components/anime/RankingBadges.tsx`, `components/anime/StreamingLinks.tsx`, `components/anime/TagList.tsx`
- Test: `__tests__/utils/rankings.test.ts`, `__tests__/components/anime/AnimeExtrasSidebar.test.tsx`

**Interfaces:**
- Consume: los tipos de Task 4.
- Produce:
  - `selectRankings(rankings: AnimeRanking[] | null | undefined, max = 3): AnimeRanking[]`
  - `rankingLabel(r: AnimeRanking): string`
  - `<RankingBadges rankings={...} />`, `<StreamingLinks links={...} />` (componentes de servidor) y `<TagList tags={...} />` (`"use client"`, el único interactivo). Los tres devuelven `null` si no hay nada que mostrar. Llevan un título `h2` como `RelatedAnime`: "Rankings", "Dónde verlo" y "Tags".

- [ ] **Paso 1: Escribir los tests que fallan**

```ts
// rankings.test.ts
const r = (o: Partial<AnimeRanking>): AnimeRanking => ({ rank: 1, type: "RATED", format: "TV", year: null, season: null, allTime: false, ...o });
it("prioriza histórico, luego año, luego temporada, rank ascendente, máximo 3", () => {
  const out = selectRankings([r({ rank: 2, year: 2023, season: "FALL" }), r({ rank: 9, year: 2023 }), r({ rank: 5, allTime: true }), r({ rank: 1, allTime: true, type: "POPULAR" })]);
  expect(out.map(x => x.rank)).toEqual([1, 5, 9]);
});
it("arma las etiquetas en español", () => {
  expect(rankingLabel(r({ rank: 1, allTime: true }))).toBe("#1 Mejor valorado · histórico");
  expect(rankingLabel(r({ rank: 4, type: "POPULAR", year: 2023 }))).toBe("#4 Más popular · 2023");
  expect(rankingLabel(r({ rank: 2, year: 2023, season: "FALL" }))).toBe("#2 Mejor valorado · otoño 2023");
  expect(rankingLabel(r({ rank: 3, allTime: true, format: "MOVIE" }))).toBe("#3 Mejor valorado (película) · histórico");
});
it("sin rankings devuelve []", () => expect(selectRankings(null)).toEqual([]));
// AnimeExtrasSidebar.test.tsx
it("TagList oculta spoilers hasta tocar 'Mostrar spoilers'", async () => { /* render con Elf (96) y Tragedy (spoiler); Tragedy ausente; click en el botón; aparece "Tragedy 70%" */ });
it("TagList con solo spoilers muestra solo el botón", () => { /* ningún chip visible, botón presente */ });
it("TagList ordena por rank descendente y muestra 'Nombre NN%'", () => {});
it("StreamingLinks abre en pestaña nueva", () => { /* link con href, target _blank, rel noopener noreferrer */ });
it("los tres componentes no renderizan nada sin datos", () => { /* container vacío con [] y null */ });
```

Temporadas: `WINTER` invierno, `SPRING` primavera, `SUMMER` verano, `FALL` otoño. `RATED` → "Mejor valorado", `POPULAR` → "Más popular".

- [ ] **Paso 2: Correr y ver que falla**: `npx jest __tests__/utils/rankings.test.ts __tests__/components/anime/AnimeExtrasSidebar.test.tsx`
- [ ] **Paso 3: Implementar.** Insignias RATED con estilo dorado y POPULAR con `accent-primary` (como el boceto B). Los enlaces de streaming se muestran como píldoras con el `color` de AniList de fondo (si falta, `bg-bg-quaternary`), el `icon` con `next/image` de 16px si existe, y `language` como texto chico. Los tags son chips "Elf 96%". El botón "Mostrar spoilers" usa `Button` (`variant="ghost"`, `size="sm"`) y no aparece si no hay spoilers.
- [ ] **Paso 4: Correr y ver que pasa**: mismo comando → PASS.
- [ ] **Paso 5: Commit**: `git add utils components/anime __tests__ && git commit -m "feat(anime): rankings, dónde verlo y tags con spoilers ocultos"`

---

### Task 6: Frontend — tarjetas y adelantos de personajes y staff

**Archivos:**
- Crear: `components/anime/people/CharacterCard.tsx`, `components/anime/people/StaffCard.tsx`, `components/anime/people/CharactersPreview.tsx`, `components/anime/people/StaffPreview.tsx`
- Test: `__tests__/components/anime/people.test.tsx`

**Interfaces:**
- Consume: `AnimeCharacter`, `StaffMember`, `PageResult` (Task 4).
- Produce:
  - `<CharacterCard character={AnimeCharacter} showRole?: boolean />`: personaje a la izquierda (imagen y nombre) y seiyuu a la derecha (imagen y nombre), o solo el personaje si `voiceActor` es `null`. Con `showRole`, muestra "Principal", "Secundario" o "De fondo".
  - `<StaffCard member={StaffMember} />`: imagen, nombre y roles unidos con ", ".
  - `<CharactersPreview animeId={number} characters={PageResult<AnimeCharacter> | null | undefined} />`: `h2` "Personajes", grilla de tarjetas y enlace "Ver todos →" a `/anime/a-${animeId}/personajes` solo si `hasNextPage`.
  - `<StaffPreview animeId=... staff=... />`: lo mismo con `h2` "Staff" y `/anime/a-${animeId}/staff`.
  - Los adelantos devuelven `null` si no hay items.

- [ ] **Paso 1: Escribir los tests que fallan**

```tsx
it("CharacterCard muestra personaje y seiyuu", () => { /* "Frieren" y "Atsumi Tanezaki" visibles */ });
it("CharacterCard sin seiyuu muestra solo el personaje", () => { /* "Stark" visible, ninguna imagen con alt de seiyuu */ });
it("CharacterCard con showRole traduce el rol", () => { /* MAIN → "Principal" */ });
it("StaffCard une los roles", () => { /* "Director, Storyboard (ep 1)" */ });
it("CharactersPreview enlaza a /personajes solo si hay más", () => { /* hasNextPage true → link href "/anime/a-154587/personajes"; false → sin link */ });
it("los adelantos no renderizan nada sin items", () => {});
```

- [ ] **Paso 2: Correr y ver que falla**: `npx jest __tests__/components/anime/people.test.tsx`
- [ ] **Paso 3: Implementar.** Imágenes con `next/image` (`s4.anilist.co` ya está en `remotePatterns`), sin imagen si `image` es `null`. La grilla del adelanto de personajes es de 1 columna en móvil, 2 en `sm` y 3 en `xl`.
- [ ] **Paso 4: Correr y ver que pasa**: mismo comando → PASS.
- [ ] **Paso 5: Commit**: `git add components/anime/people __tests__ && git commit -m "feat(anime): tarjetas y adelantos de personajes y staff"`

---

### Task 7: Frontend — integrar las secciones en la página de detalle

**Archivos:**
- Crear: `utils/animeCanonical.ts`
- Modificar: `app/anime/[id]/page.tsx`
- Test: `__tests__/utils/animeCanonical.test.ts`

**Interfaces:**
- Produce: `canonicalAnimePath(anime: Anime, requestedId: string): string`, movida tal cual desde `canonicalPath` en `page.tsx` (Task 9 la usa).
- Consume: los componentes de Tasks 5 y 6.

- [ ] **Paso 1: Escribir el test que falla**: `canonicalAnimePath({ id: 154587, ... }, "m-52991")` → `"/anime/a-154587"`. Con `id` que no es número → `"/anime/m-52991"`.
- [ ] **Paso 2: Correr y ver que falla**: `npx jest __tests__/utils/animeCanonical.test.ts`
- [ ] **Paso 3: Mover el helper y reordenar la página.**
  - Columna izquierda: portada → `StreamingLinks` → `RankingBadges` → `MetadataCard` → `TagList` → `RelatedAnime`.
  - Columna principal: `AnimeHeader` → controles (`SignedInOnly`) → sinopsis → `CharactersPreview` → tráiler → `EpisodesPanel` (`SignedInOnly`) → `StaffPreview`.
  - Clases `order-*` para móvil: portada 1, header 2, controles 3, streaming 4, rankings 5, sinopsis 6, personajes 7, tráiler 8, episodios 9, staff 10, metadatos 11, tags 12, relacionados 13. Cada sección envuelta en su `div` con `order-N lg:order-none`, como ya se hace.
- [ ] **Paso 4: Verificar**: `npx jest __tests__/utils/animeCanonical.test.ts` → PASS. Después, `npx tsc --noEmit && npx eslint .` sin errores.
- [ ] **Paso 5: Commit**: `git add utils app/anime __tests__ && git commit -m "feat(anime): secciones nuevas en la página de detalle"`

---

### Task 8: Frontend — paginación de episodios

**Archivos:**
- Crear: `utils/episodeBlocks.ts`
- Modificar: `components/anime/right-section/EpisodesPanel.tsx`
- Test: `__tests__/utils/episodeBlocks.test.ts`, `__tests__/components/anime/EpisodesPanel.test.tsx`

**Interfaces:**
- Produce:
  - `EPISODE_BLOCK_SIZE = 50`
  - `episodeBlocks(total: number): { start: number; end: number }[]` (1-based, inclusivo)
  - `initialBlockIndex(total: number, numEpisodes: number): number`, el índice del bloque que contiene `min(numEpisodes + 1, total)`. Con `total <= 0` → 0.
- Consume: `useAnimeStatus()` (`total`, `numEpisodes`, `watched`, `toggleEpisode`, …), sin cambios en el contexto.

- [ ] **Paso 1: Escribir los tests que fallan**

```ts
it("divide en bloques de 50", () => {
  expect(episodeBlocks(50)).toEqual([{ start: 1, end: 50 }]);
  expect(episodeBlocks(51)).toEqual([{ start: 1, end: 50 }, { start: 51, end: 51 }]);
  expect(episodeBlocks(1150)).toHaveLength(23);
});
it("abre en el bloque del siguiente episodio sin ver", () => {
  expect(initialBlockIndex(1150, 1102)).toBe(22);
  expect(initialBlockIndex(1150, 0)).toBe(0);
  expect(initialBlockIndex(100, 50)).toBe(1);   // siguiente es el 51
  expect(initialBlockIndex(100, 100)).toBe(1);  // terminado: último bloque
});
// EpisodesPanel.test.tsx (render con AnimeStatusProvider y getMyAnimeStatus mockeado, como AnimeStatusContext.test.tsx)
it("con 50 episodios o menos no muestra selector", () => {});
it("con 120 episodios y 60 vistos dibuja solo 51–100 y marca ese rango como seleccionado", async () => { /* getByText("Ep. 51") sí, queryByText("Ep. 1") no */ });
it("cuando el estado llega tarde salta al bloque correcto", async () => { /* primer render sin estado → bloque 0; tras resolver numEpisodes 60 → bloque 51–100 */ });
it("después de marcar un episodio no cambia de bloque solo", async () => { /* 49 vistos, bloque 1–50; toggle del 50 → sigue mostrando 1–50 */ });
it("el modo consecutivo marca episodios de bloques anteriores", async () => { /* 0 vistos, ir a 51–100, marcar 60 → numEpisodes 60 */ });
```

Antes de escribir los asserts, mirar cómo `Episodes.tsx` muestra el número para usar el texto correcto.

- [ ] **Paso 2: Correr y ver que falla**: `npx jest __tests__/utils/episodeBlocks.test.ts __tests__/components/anime/EpisodesPanel.test.tsx`
- [ ] **Paso 3: Implementar.** `EpisodesPanel` guarda `manualBlock: number | null` (empieza en `null`). El bloque visible es `manualBlock ?? initialBlockIndex(total, numEpisodes)`. Elegir un rango lo fija. Marcar un episodio también lo fija en el bloque actual, antes de llamar a `toggleEpisode`. Los selectores son `Button` (`size="sm"`, `variant="primary"` el activo y `"ghost"` el resto) dentro de un contenedor con `overflow-x-auto`, con `aria-pressed` en el activo. Solo se dibujan las filas del bloque.
- [ ] **Paso 4: Correr y ver que pasa**: mismo comando → PASS.
- [ ] **Paso 5: Commit**: `git add utils components/anime __tests__ && git commit -m "feat(anime): episodios paginados en bloques de 50"`

---

### Task 9: Frontend — subpáginas `/personajes` y `/staff`

**Archivos:**
- Crear: `utils/pageParam.ts`, `components/anime/people/PeoplePageLayout.tsx`, `app/anime/[id]/personajes/page.tsx`, `app/anime/[id]/staff/page.tsx`
- Test: `__tests__/utils/pageParam.test.ts`, `__tests__/components/anime/PeoplePageLayout.test.tsx`

**Interfaces:**
- Consume: `getAnimeByAnyId`, `canonicalAnimePath` (Task 7), `getAnimeCharacters` y `getAnimeStaff` (Task 4), `CharacterCard` y `StaffCard` (Task 6).
- Produce:
  - `parsePageParam(value: string | string[] | undefined): number`: entero ≥ 1, cualquier otra cosa → 1, arrays → primer valor.
  - `<PeoplePageLayout title={string} animePath={string} page={number} hasNextPage={boolean} basePath={string}>{children}</PeoplePageLayout>`: encabezado con el título y el enlace "← Volver a {título}", contenido, y navegación con "Anterior" (`?pagina=N-1`, omitida en la página 1 y que en la página 2 apunta a `basePath` sin query), "Página N" y "Siguiente" (`?pagina=N+1`, solo si `hasNextPage`).
  - Cada page: `params: Promise<{ id: string }>` y `searchParams: Promise<{ pagina?: string | string[] }>`. Pasos: traer el anime con `getAnimeByAnyId` (con `cache()` como el detalle), `notFound()` si no existe, `permanentRedirect` a `${canonicalAnimePath}/personajes` conservando `?pagina` si el id no es canónico, pedir la página, y `notFound()` si `items` está vacío y `pagina > 1`. `generateMetadata` con título "Personajes de {título}" / "Staff de {título}" y `alternates.canonical` con la ruta de la subpágina. No se agregan al `sitemap.ts`.

- [ ] **Paso 1: Escribir los tests que fallan**

```ts
it.each([[undefined, 1], ["2", 2], ["0", 1], ["-3", 1], ["abc", 1], ["2.5", 1], [["3", "4"], 3]])("parsePageParam(%p) → %p", (v, n) => expect(parsePageParam(v)).toBe(n));
// PeoplePageLayout.test.tsx
it("en la página 1 no hay 'Anterior' y 'Siguiente' apunta a ?pagina=2", () => {});
it("en la página 2 'Anterior' apunta a basePath sin query", () => {});
it("sin hasNextPage no hay 'Siguiente'", () => {});
```

- [ ] **Paso 2: Correr y ver que falla**: `npx jest __tests__/utils/pageParam.test.ts __tests__/components/anime/PeoplePageLayout.test.tsx`
- [ ] **Paso 3: Implementar** el util, el layout y las dos pages. La grilla de personajes usa `CharacterCard showRole`.
- [ ] **Paso 4: Correr y ver que pasa**: mismo comando → PASS. Después, `npx tsc --noEmit && npx eslint . && npx jest` sin errores.
- [ ] **Paso 5: Commit**: `git add utils components app __tests__ && git commit -m "feat(anime): páginas completas de personajes y staff"`

---

### Task 10: Verificación de punta a punta

**Archivos:** ninguno (solo se corrige lo que aparezca).

- [ ] **Paso 1: Levantar todo**: backend con `./mvnw spring-boot:run` y frontend con `pnpm dev`.
- [ ] **Paso 2: Capturas** con `pnpm screenshot` en escritorio y con `--width=390 --height=844` (móvil) de:
  - `http://localhost:3000/anime/a-154587` (Frieren): streaming, 2–3 insignias, tags, 6 personajes con seiyuu y staff al final.
  - `http://localhost:3000/anime/a-21` (One Piece): con sesión, el panel de episodios tiene selector de rangos (requiere login; si no se puede, cubrirlo con los tests de Task 8 y decirlo).
  - `http://localhost:3000/anime/a-154587/personajes?pagina=2` y `.../staff`.
  - Un anime recién anunciado (cualquiera de `/animes` con estado "Próximamente"): sin errores y sin secciones vacías.
- [ ] **Paso 3: Redirecciones y bordes**: `curl -sI localhost:3000/anime/m-52991/personajes?pagina=2` → 308 a `/anime/a-154587/personajes?pagina=2`. `curl -s -o /dev/null -w '%{http_code}' 'localhost:3000/anime/a-154587/personajes?pagina=999'` → 404.
- [ ] **Paso 4: "Mi lista" sin cambios**: abrir `/mi-lista` con sesión y comprobar que carga igual que antes.
- [ ] **Paso 5: Suites completas**: `./mvnw test` en el backend y `npx tsc --noEmit && npx eslint . && npx jest` en el frontend, todo en verde.
