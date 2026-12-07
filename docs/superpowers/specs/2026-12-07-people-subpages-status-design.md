# Códigos HTTP reales en /anime/[id]/personajes y /staff — diseño corto

**Estado:** aprobado (2026-12-07).

## Por qué
Las subpáginas de personajes y staff son dinámicas y quedan envueltas por `app/anime/[id]/loading.tsx`. Next manda el esqueleto con 200 antes de que la página decida redirigir o dar 404, así que esas respuestas terminan como 200 con meta-refresh o noindex. La página de detalle, que es ISR, ya devuelve 308 y 404 reales.

| Ruta | Hoy | Objetivo |
|---|---|---|
| `/anime/m-52991/personajes` | 200 + meta-refresh | 308 → `/anime/a-154587/personajes` |
| `/anime/a-999999999/personajes` | 200 + noindex | 404 |
| `/anime/a-154587/personajes?pagina=999` | 200 + noindex | 404 |

Lo mismo aplica a `/staff`.

## Objetivos y no-objetivos
- **Objetivo:** que las subpáginas devuelvan 308 y 404 reales.
- **Objetivo:** que ninguna URL cambie.
- **Objetivo:** que el detalle conserve su esqueleto de carga y siga siendo ISR, con los mismos 308 y 404 que hoy.
- **No-objetivo:** dar un esqueleto propio a las subpáginas, porque volvería a introducir el problema.
- **Anti-objetivo:** que la página vacía (`?pagina` posterior a la última) pase a 404. Debe seguir siendo 200, con estado vacío y noindex.

## Enfoques
1. **Elegido: route group.** Mover `page.tsx` y `loading.tsx` del detalle a `app/anime/[id]/(detalle)/`. El `loading` deja de envolver a `personajes/` y `staff/`.
2. **Borrar `loading.tsx`:** se descarta porque el detalle pierde el esqueleto.
3. **Comprobaciones en `app/anime/[id]/layout.tsx`:** se descarta porque el layout no recibe `searchParams`, así que `pagina=999` seguiría devolviendo 200.

## Cómo
- `git mv` de los dos archivos y ajuste de los imports relativos, si los hay.
- Una verificación con el build de producción y curl que compruebe los códigos de la tabla de arriba, más la regresión del detalle: `a-154587` 200, `m-52991` 308, `a-999999999` 404.
- Actualizar las rutas mencionadas en AGENTS.md si nombran esos archivos.

## Queda al builder
Si los tests de Jest importan `app/anime/[id]/page`, hay que actualizar esas rutas.
