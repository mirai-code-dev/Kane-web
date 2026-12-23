<p align="center">
  <img src="docs/banner.en.png" alt="Kane, a real-time auction. Made by Mirai Code." width="100%">
</p>

[Português](README.pt-BR.md)

Front end of [Kane](https://github.com/mirai-code-dev/Kane), a live auction: many participants bid on the same item at the same time, and
the server decides who is ahead. All data is fictional and no real money is involved. Screen texts are in Portuguese.

<p align="center">
  <img src="docs/lista.png" alt="List of open auctions, with a category illustration, current bid and a time bar" width="100%">
</p>

## Problem and solution

**Problem.** On an auction screen everything changes by itself: the price, who leads, the end (which anti-sniping pushes) and your balance.
Showing a stale price is worse than showing none, and a wrong browser clock makes someone miss a bid they thought there was still time for.

**Solution.** The server is the source of truth and the screen only mirrors it: SignalR events are written straight into the React Query
cache, idempotently and never lowering the price, and the countdown uses the server clock. The server closes the auction, never the browser.

## Screens

**Placing a bid, live.** The "Mínimo" shortcut sends the bid right away. If someone covers it, the notice shows up at once and the hold goes
back to the balance.

<p align="center">
  <img src="docs/dar-lance.gif" alt="Pick an auction, bid the minimum and get outbid in real time" width="80%">
</p>

**Item sheet, bid curve and history.** The curve is the price over time; automatic bids are tagged.

<p align="center">
  <img src="docs/leilao.png" alt="Auction screen: item sheet, bid form, bid curve, questions and history" width="80%">
</p>

**Questions to the seller.** They arrive and get answered without a reload. In this GIF a bot answers, through the same use case a human
would use.

<p align="center">
  <img src="docs/perguntas.gif" alt="A question to the seller and the answer arriving live" width="80%">
</p>

**How it works ("Como funciona").** A page that explains the rules (held balance, automatic bid, anti-sniping) and why each one exists.

<p align="center">
  <img src="docs/como-funciona.png" alt="How it works page" width="60%">
  &nbsp;
  <img src="docs/lista-mobile.png" alt="Auction list on a phone" width="25%">
</p>

## How the front end works

- **Real time.** One SignalR connection for the whole app. `BidPlaced`, `Outbid`, `AuctionClosed`, `Watchers`, `QuestionAsked` and
  `QuestionAnswered` land in `services/realtime/aplicar-evento.ts`, which writes to the React Query cache. After a drop, the screen rejoins
  the rooms and refetches.
- **The price never goes down.** A late event cannot take the current bid back; `aplicarLance` only takes the value if it is higher.
- **Server clock.** The browser-to-server offset comes from the `Date` header of every response, and the countdown uses that clock.
- **List refetched every 4 seconds.** The list joins no room. The Open tab hides what already passed its end without waiting.
- **Automatic bid.** The form accepts a ceiling; the server covers rival bids up to it, and the held balance is the ceiling.
- **My wins.** That filter shows only the closed auctions this session won.
- **Anonymous session.** One click creates the participant. The token lives in `sessionStorage`: closing the tab is signing out.
- **Shallow errors.** 401 and 403 show the same message ("Você não tem permissão."), so the screen does not teach which rule blocked you.

## Stack

React 19, TypeScript, Vite, Tailwind v4, React Query, Zustand, react-hook-form with zod, SignalR and React Router. Components and theme come
from `@mirai-code-dev/ui` (a private Mirai Code package), with Kane's neutral palette overridden in `src/styles/index.css`. Tests with Vitest.

## Structure

```
src/
  components/   leiloes/ (form, curve, questions, history, notices), primitives/, skeletons/
  pages/        leiloes/ (list and auction), como-funciona/
  services/
    api/        axios-client + <domain>/api-<domain>.{requests,queries,mutations,types}.ts
    realtime/   hub.ts (connection) and aplicar-evento.ts (event becomes cache)
  store/        auth-store (session) and live-store (who is watching)
  layout/, hooks/, routes/, utils/
```

Only `services` talks to the network; pages use queries and mutations.

## Trade-offs

**Events written to the cache, instead of refetching the resource on every event.** Gains: the screen changes instantly and without a request
per bid. Loses: the rule for "what the event changes" lives twice (server and `aplicar-evento.ts`), so that part is tested. Refetching would
make sense if events were rare or the derived state complicated.

**Refetching the list every 4 seconds, instead of a SignalR "lobby" group.** Gains: no extra room and no new "auction created" event. Loses:
up to 4 seconds before a new auction shows up, and a request per tab (React Query pauses it while the tab is hidden).

**Bid curve drawn by hand in SVG, instead of a chart library.** Gains: under 100 lines, no dependency and full control of the look (one step
per bid, only the last point marked). Loses: zoom, legends and everything a library brings. For a single one-series chart it pays off; for a
dashboard it would not.

**One illustration per category, instead of a photo per item.** Gains: a coherent demo with no image rights and no files to host. Loses: two
items of the same category look alike.

## Running it

It needs the Kane API (see the back-end repository's README) at `http://127.0.0.1:5200`, and `@mirai-code-dev/ui` linked with `bun link`.

```bash
bun install
bun run dev                                  # http://localhost:5173; the Vite proxy sends /api, /hubs and /health to the API
KANE_API=http://127.0.0.1:5300 bun run dev   # another API port
```

```bash
bun run typecheck && bun run lint && bun run test && bun run build
```

### Image and CI

The `Dockerfile` builds the app and serves it with nginx, which also proxies `/api` and `/hubs` (with WebSocket) to the API. `compose.full.yaml` in the back-end repository starts everything. The private UI package comes in as a named build context (`mirai-ui`), is built from source and linked with `bun link`, so nothing of it is published. nginx logs only the path, because the SignalR token travels in the query string.

The CI checks out `mirai-code-ui` with the `UI_REPO_TOKEN` secret (a fine-grained token with read access to that repository only) and runs three parallel jobs (typecheck and lint, tests, build) that share a composite action (`.github/actions/preparar`) to build and link the UI package.

The image runs nginx as a non-root user (`nginx-unprivileged`, port 8080). `.github/workflows/seguranca.yml` runs weekly and on every push and pull request: `bun audit`, SAST with Semgrep (OWASP Top 10, TypeScript and React rules), Trivy (dependencies, secrets, Dockerfile) and gitleaks over the history. The tools run as container images pinned by digest and every action is pinned by commit SHA; Dependabot keeps them current.

### Deploy

Every push to `main` that passes the CI runs the `Publicar` job: it builds with `VITE_API_URL` and publishes to Cloudflare Workers (static assets) with `wrangler deploy`. `wrangler.jsonc` holds the Worker name (`kane-web`), the custom domain and the single-page-app fallback, so deep links such as `/leiloes/<id>` open after a reload. One-time setup in GitHub (Settings → Environments → `producao`): the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and the variable `KANE_API_URL` (the API's public origin). Pull requests never publish.

### Another origin for the API

By default the app talks to the same origin (the Vite proxy in development, nginx in the image). With the front on Cloudflare Pages, set `VITE_API_URL` at build time (for example `VITE_API_URL=https://kane-api.miraicode.dev bun run build`; empty or absent means same origin); the API must then list the front's origin in `Cors:AllowedOrigins`. The `/status.json` file stays on the page's own origin.

### When the demo is off

The demo back end is not always up. Before mounting the router, the app polls `/health` every 15 s: without an answer it shows an "offline" page, and if the API drops while a screen is open it keeps the screen and adds a reconnecting notice. To explain a planned shutdown, edit `public/status.json` (`{ "mensagem": "...", "retorno": "2026-12-24T12:00:00-03:00" }`); it is read at run time, so it does not need a rebuild. The proxy in front (nginx, Vite) must forward `/health`, otherwise the SPA fallback answers `200` and the API would look alive.

Made by [Mirai Code](https://github.com/mirai-code-dev).
