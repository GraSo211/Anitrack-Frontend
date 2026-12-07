# Códigos HTTP reales en subpáginas de personas — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que `/anime/[id]/personajes` y `/anime/[id]/staff` devuelvan 308 y 404 reales en lugar de 200.

**Architecture:** Mover el `page.tsx` y el `loading.tsx` del detalle al route group `app/anime/[id]/(detalle)/`. Así el boundary de Suspense deja de envolver a las subpáginas, y estas resuelven la redirección o el 404 antes de mandar headers.

**Tech Stack:** Next.js 16 App Router.

**Spec:** `docs/superpowers/specs/2026-12-07-people-subpages-status-design.md`

## Global Constraints
- Ninguna URL cambia.
- El detalle sigue siendo ISR (`●` en el build) y conserva su `loading.tsx`.
- Una página vacía (`?pagina` posterior a la última) sigue devolviendo 200 con estado vacío y noindex.

## Review Focus
- La ruta `/anime/[id]` debe seguir saliendo como `●` en el build. Si se pierde `generateStaticParams`, deja de ser ISR.
- La regresión del detalle debe mantenerse: `a-154587` 200, `m-52991` 308, `a-999999999` 404.
- `/staff` debe comportarse igual que `/personajes`.

---

### Task 1: Route group + verificación HTTP

**Files:**
- Move: `app/anime/[id]/page.tsx` → `app/anime/[id]/(detalle)/page.tsx`
- Move: `app/anime/[id]/loading.tsx` → `app/anime/[id]/(detalle)/loading.tsx`
- Create: `scripts/check-http-status.mjs`
- Modify: `package.json` (agregar el script `check:status`)
- Modify: `AGENTS.md`

- [ ] **Step 1: Escribir `scripts/check-http-status.mjs`.**
  - Recibe `BASE_URL` (por defecto `http://localhost:3000`).
  - Hace `fetch(..., { redirect: "manual" })` y compara el `status` contra esta tabla:

| Ruta | Esperado |
|---|---|
| `/anime/a-154587` | 200 |
| `/anime/m-52991` | 308 |
| `/anime/a-999999999` | 404 |
| `/anime/{a-154587,m-52991,a-999999999}/{personajes,staff}` | 200 / 308 / 404 |
| `/anime/a-154587/{personajes,staff}?pagina=999` | 404 |
| `/anime/a-154587/personajes?pagina=5` | 200 |

  - Sale con código 1 si alguna ruta no coincide.
- [ ] **Step 2: Comprobar que el script falla hoy.**
  - Hacer `next build` y `next start` contra el backend local.
  - Correr `npm run check:status`.
  - Debe fallar en las subpáginas, que hoy devuelven 200.
- [ ] **Step 3: Mover los dos archivos con `git mv` y actualizar la ruta del detalle en AGENTS.md.**
- [ ] **Step 4: Rebuild y correr `npm run check:status`.**
  - Todas las rutas deben dar OK.
  - En el build, `/anime/[id]` debe seguir saliendo como `●`.
- [ ] **Step 5: Correr `tsc`, `eslint` y `jest` sin errores, y hacer commit.**
