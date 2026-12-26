# AGENTS.md

Quick orientation for agents working in this repo. Skip generic Next.js / TypeScript guidance — this file is only the stuff that's hard to infer from filenames.

## Stack
- **Next.js 16.4.6** App Router + React 19.3, TypeScript, Tailwind v4
- **State**: Zustand stores in `stores/` (user, sidebar, theme)
- **Data fetching**: server actions in `actions/` (every file starts with `"use server"`)
- **Forms**: react-hook-form; **UI icons**: react-icons
- **Carousels**: swiper
- **Auth**: cookie-based (`access_token`) read via `next/headers` `cookies()`; backend issues the cookie
- **Backend**: separate service at `BACKEND_URL` (Spring/Java). Anime data ultimately comes from AniList + MyAnimeList.

## Commands
| Task | Command |
|---|---|
| Install | `pnpm install` (pnpm is the only lockfile) |
| Dev server | `pnpm dev` (Turbopack) |
| Build | `pnpm build` |
| Typecheck | `npx tsc --noEmit` |
| **Lint** | `npx eslint .` (or `pnpm lint`) — flat config in `eslint.config.mjs` |
| Test all | `pnpm test` |
| Test one file | `npx jest <path-to.test.ts>` |
| Test pattern | `npx jest <regex>` |
| Screenshot | `pnpm screenshot <url> [out.png]` — flags: `--selector=#id`, `--screen`, `--width=`, `--height=`, `--scheme=light\|dark`, `--full`, `--scale=2`, `--hide=<sel1,sel2>`, `--wait=ms`. Default: `http://localhost:3000`, dark, 1440x900, guarda en `/tmp/opencode/screenshots/`. Primera vez: `npx playwright install chromium`. |

Recommended pre-commit order: `npx tsc --noEmit && npx eslint . && npx jest`.

## Layout
```
app/                   App Router routes (/, /en-emision, /anime/[id], /anime/[id]/personajes, /anime/[id]/staff, /animes, /mi-lista, /recomendaciones, /iniciar-sesion, /perfil)
actions/anime/         per-anime reads (by id, by MAL id, by any id)
actions/anime-list/    user list CRUD; `getAnimeList(token, status?)` is the entry point
actions/animes/        listing/search/filter endpoints (`getReleasingAnimes` is the calendar data source)
actions/auth/          login (MAL OAuth)
actions/recommendations/  `getRecommendations` (redirects on 401, `/recomendaciones`). `fetchRecommendations.ts` and `animes/getSimilarAnimes.ts` are not `"use server"`: the home reads through GET Route Handlers in `app/api/` (abortable, not queued like server actions)
actions/user/          empty — user reads happen client-side in `app/perfil/page.tsx` via `NEXT_PUBLIC_BACKEND_URL` + `credentials: "include"`
components/            feature-grouped; `general-components/` holds shared design-system widgets
stores/                zustand stores
types/                 all shared types; `anime/Anime.ts` exports most anime shapes
utils/                 `buildTrailerUrl`, `formatDate`, `getActualSeason`, `rankings`, `readableTextColor`, `episodeBlocks`, `animeCanonical`, `pageParam`, `peopleMetadata`, `peopleView`, `fetchPeoplePage`, `imageLoader`
__tests__/             mirrors source tree
```

## Patterns an agent will get wrong
- **Path alias is `@/*`** (not `~/`, not `src/`). Already configured in `tsconfig.json` and `jest.config.ts`.
- **Server actions** are imported into both server and client components freely — Next.js handles the RPC. Do **not** wrap them in `fetch()` from the client.
- **Server pages must `await connection()`** if they read `cookies()` (see `app/en-emision/page.tsx`). Otherwise builds/runtime warn.
- **Auth check pattern** for pages: `const token = (await cookies()).get("access_token")?.value;` then either `if (!token) redirect("/iniciar-sesion")` (strict) or pass `null` to client (lenient). `app/mi-lista/page.tsx` uses strict; `app/en-emision/page.tsx` and `app/page.tsx` use lenient.
- **Cookie forwarding in server actions**: the action reads the cookie and puts it in a `Cookie: access_token=<token>` header itself (see `actions/anime-list/getAnimeList.ts`). Do not rely on browser-side cookies for these calls.
- **List updates are partial**: `modifyAnimeToList(id, update)` sends only the fields that changed; anything omitted stays as it is in MyAnimeList. Never send defaults (`score: 0`, `comments: ""`) for values the user did not touch. Dates are `YYYY-MM-DD`, and an empty string clears them (MAL accepts this although its docs do not list the fields). Changes that begin or complete an anime go through `withAutoDates` (`utils/autoDates.ts`), which adds today without replacing saved dates; the CSV import does not use it. MAL returns notes, dates and the rewatch count only in `/animeList/{id}/status`, not in the full list.
- **Public profile** (`app/u/[usuario]`): data comes from `GET /api/v1/profiles/{username}`, which only exists while the owner shares it. Never cache that response, or turning it off would not take effect. Its statistics are computed by the backend from the public list, because MyAnimeList does not expose other users' profiles.
- **Year recap** (`/recap/[ano]`): private, read with the owner's session and never cached, including its image (`/recap/[ano]/imagen`). MyAnimeList has no watch history, so the backend proposes the year's anime (finish date, else premiere year) without asking; the owner can correct it and only the differences are stored. Banners and music (`getRecapMedia`, openings from AnimeThemes, non-commercial use only) are decoration: the story must work without them, and sound only starts from a tap. It opens every December (`utils/recapSeason.ts`, same rule as the backend).
- **Calendar feed** (`components/calendar/CalendarSubscribe.tsx`): links point to the backend (`/api/v1/calendar/{username}.ics`), never to the site, because Vercel can answer 429 to calendar apps. The feed carries no session: it reads the public MyAnimeList list, so a private one answers 403.
- **Session renewal**: the backend sets `session_fresh` (7 days) next to the tokens. When it is missing, `/api/session` answers `renew: true` and `stores/session.ts` calls `POST /api/v1/auth/refresh` before publishing the status. Renewing revokes the previous access token, so don't abort that request.
- **Anime id mismatch** is the #1 footgun. The user's list (`AnimeItem.id`) uses **MAL ids**. The releasing calendar (`AnimeReleasing.id`) uses **AniList ids**; MAL id is `idMal`. Always match on `idMal === a.id` for "is this in my list" filters. The shared helper `components/airingAnime/filterAnimesByUserList.ts` does this correctly — reuse it.
- **AiringSwitch value mapping**: `components/anime-general/table/AiringSwitch.tsx` calls `onChange("all" | "following")` (not `"mine"`). Parent components must translate `"following" → "mine"`. See `AiringAnimeDay.tsx`, `AnimeWeek.tsx`, `AnimeWeekMobile.tsx`.
- **`AnimeWeekMobile.tsx` is now a client component** (`"use client"`). It used to be a server component; that change is required for the all/mine toggle to work on mobile. If you split it, keep the directive.
- **Reuse `Button`** from `components/general-components/Button.tsx` — variants `primary | secondary | ghost | danger | success`, sizes `sm | md | lg | icon`. Don't hand-roll buttons.
- **`User.url` comes from the backend** (`GET /users/me` returns `"https://myanimelist.net/profile/{name}"`). Never build it from `user.name` client-side.
- **`mainPicture` swap bug (backend)**: `MyAnimeListAnimeListMapper.mapPicture` puts the MAL **large** URL in `mainPicture.medium` and the MAL **medium** URL in `mainPicture.large`. The frontend renders `mainPicture.large` on `/mi-lista` (so it shows the medium image). This is a **backend bug** — don't "fix" it by switching reads in the frontend, it would break once the mapper is corrected.
- **Anime detail page** (`app/anime/[id]/(detalle)/`, route group so its `loading.tsx` does not wrap the dynamic subpages — a Suspense boundary above them would stream a 200 before `notFound()`/`permanentRedirect()` run): left column cover → Dónde verlo → Rankings → MetadataCard → Tags → Relacionados; main column header → controls → synopsis → characters preview → trailer → episodes → staff preview. Optional blocks sit in `empty:hidden` wrappers so empty sections leave no gap. `AnimeStatusContext` (provider, client, in `components/anime/right-section/`) owns `{status, score, numEpisodes, watched[], consecutive}` and syncs to MAL via `modifyAnimeToList` (`PATCH /animeList/{id}/update`). `AnimeStatusControls` renders the add-to-list/status/score/count bar; `EpisodesPanel` renders the row list in blocks of 50 (`manualBlock` pins the block after user interaction) with the `consecutive` switch (default ON, marks all previous episodes when you mark one; when OFF each row toggles independently and the synced count is the number of watched rows). The `Episodes.tsx` leaf takes `episodeNumber`/`watched`/`onToggle` (rows are generated from `anime.episodes`, falling back to `animeStatus.numEpisodes`/`nextAiringEpisode.episode`). Characters/staff cards and previews live in `components/anime/people/`.
- **`/anime/[id]/personajes` and `/anime/[id]/staff`** are ISR like the detail page (`generateStaticParams` returns `[]`): page 1 is the base path and later pages live at `/personajes/N` (`[pagina]/page.tsx`), built with `peoplePagePath`. Do not read `searchParams` there, or the route turns dynamic and renders on every request. Old `?pagina=N` links are redirected in `next.config.ts`. Empty page > 1 renders an empty state with `robots: { index: false }`; null result (backend 404/400) → `notFound()` (AniList `hasNextPage` can be true on an exactly-full last page).

## Styling
- Tailwind v4 (PostCSS plugin `@tailwindcss/postcss`). No `tailwind.config.*` — theme is defined in `app/globals.css` via CSS variables and the `@theme` directive. Tokens: `bg-bg-secondary`, `text-text-primary`, `border-border-default`, `accent-primary`, etc.
- Font: Montserrat, applied globally in `app/layout.tsx`.
- Use `next/image` with `fill` + `sizes` for remote covers. Uses a custom loader (`utils/imageLoader.ts`, `images.loader: "custom"`), not `unoptimized`; it picks the CDN's own sizes instead of Vercel's optimizer. `next.config.ts` whitelists `s4.anilist.co`, `cdn.myanimelist.net`, `i.ytimg.com`. New image hosts require editing that file.
- Fallback cover: `/coverImagePlaceholder.png` (not `.jpg` — the README and some comments are wrong; trust the actual imports).

## Calendar / airing schedule feature
Two surfaces share the same "all airing vs. my watching list" filter:
- `/en-emision` — per-day detail view (`AiringAnimeDay`)
- Home page weekly grid — `AnimeWeek` (desktop) + `AnimeWeekMobile` (mobile) inside `AiringAnimeTable`

Both server components fetch `getReleasingAnimes()` + (if `access_token` exists) `getAnimeList(token, "watching")`, then pass both to a client child that owns the toggle. Toggle is **hidden** when there's no token or the watching list is empty — do not show a disabled state. See `components/airingAnime/filterAnimesByUserList.ts` for the shared filter.

## Daily games (`/juegos`)

- One challenge per game and day (`escena`, `personajes`, `openings`, `anidle`), the same for everyone. The day changes at 00:00 Argentina time; the backend decides it, never the browser.
- The browser only talks to `app/api/games/*`, which forwards through `utils/games/gameApi.ts` with the session cookie and `X-Guest-Id`. The `game_guest` cookie is created only by `POST /api/games/[game]/play`; logging in moves today's guest plays to the account.
- Anime ids inside the games are **AniList ids**. Link to them as `/anime/a-<id>`.
- Never send or render anything that reveals the answer while a round is open. Images and audio are requested by opaque token (`mediaUrl`), never by their source URL.
- `SuggestInput` is the shared autocomplete. Character names are only suggestions (free text is valid) and must never say which anime they belong to; `AnimePicker` only accepts a chosen option.
- `useGame(slug)` owns the play. Resending after a network failure reuses the same `requestId`, so an answer is never counted twice.
- Clip audio comes from AnimeThemes, whose terms only allow **non-commercial** use; keep the visible credit.
- Admin review lives in `components/administrador/games/`.

## Testing
- Jest + Testing Library + jsdom. `jest.setup.ts` already mocks `next/navigation`, `next/headers`, and sets `BACKEND_URL` / `NEXT_PUBLIC_BACKEND_URL`.
- Mock `useSearchParams` per-test if the component reads the day param (`AiringAnimeDay` does).
- Co-locate tests under `__tests__/` mirroring the source path.
- **Three pre-existing test suites are red on master** and unrelated to recent work: `__tests__/components/general-components/Header/Header.test.tsx`, `Sidebar.test.tsx`, `anime-general/info/AnimeStatus.test.tsx`. Don't try to "fix" them in unrelated PRs — they fail on `screen.getByText("Iniciar Sesion")` (no accent) vs the actual rendered `Iniciar Sesión` (with accent), and `Header` also asserts `Perfil` vs the rendered `Mi Perfil`. Confirmed by stashing changes and re-running.

## Conventions
- Spanish UI strings, English code identifiers. Comments and JSDoc are mixed Spanish/English — match surrounding style.
- **No code comments unless the user asks.** The repo has plenty of JSDoc on shared widgets but zero inline comments in feature code.
- `import { ... } from "@/..."` only — no relative `../../`.
- Server action error contract: `getAnimeById` and the people actions return `null` on 404 (people also on 400) and `throw` on any other error, so ISR keeps serving the last good page. Pages turn `null` into `notFound()`.
- Filenames: kebab-case for actions (`getAnimeByMalId.ts`), PascalCase for components (`AiringAnimeDay.tsx`).
- No barrel `index.ts` files; one component per file.

## Other instruction sources
- `.github/copilot-instructions.md` — older, broader overview; mostly consistent with this file but a few claims are stale (e.g. it says `pnpm lint`, which doesn't work; says `coverImagePlaceholder.jpg`, which is `.png`).

## Git
- Branch: `master`.
- Commit messages: short, lowercase, often no scope/prefix (e.g. `aesthetic changes`, `refactor: update import paths for anime and user types`). Don't invent Conventional Commits.
- No pre-commit hooks, no Husky, no lint-staged.
- Push needs SSH; the `origin` remote was switched to `git@github.com:GraSo211/Anitrack-Frontend.git`. HTTPS push prompts fail in this environment.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
