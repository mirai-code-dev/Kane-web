<p align="center">
  <img src="docs/banner.png" alt="Kane, leilão em tempo real. Feito por Mirai Code." width="100%">
</p>

[English](README.md)

Front-end do [Kane](https://github.com/mirai-code-dev/Kane), um leilão em tempo real: vários participantes dão lance no mesmo item ao mesmo
tempo e o servidor decide quem está na frente. Os dados são fictícios e nenhum dinheiro real entra na história.

<p align="center">
  <img src="docs/lista.png" alt="Lista de leilões abertos, com ilustração por categoria, lance atual e barra de tempo" width="100%">
</p>

## Problema e solução

**Problema.** Numa tela de leilão tudo muda sozinho: o preço, quem lidera, o fim (que o anti-sniping empurra) e o seu saldo. Mostrar um preço
velho é pior que não mostrar nada, e um relógio do navegador errado faz a pessoa perder um lance que achou que ainda dava tempo.

**Solução.** O servidor é a fonte da verdade e a tela só o reflete: os eventos do SignalR são escritos direto no cache do React Query, de
forma idempotente e sem nunca baixar o preço, e a contagem usa o relógio do servidor. Quem encerra o leilão é o servidor, nunca o navegador.

## Telas

**Dar lance, ao vivo.** O atalho "Mínimo" já envia o lance. Se outro participante cobrir, o aviso aparece na hora e a reserva volta ao saldo.

<p align="center">
  <img src="docs/dar-lance.gif" alt="Escolher um leilão, dar o lance mínimo e ser superado em tempo real" width="80%">
</p>

**Ficha do item, curva de lances e histórico.** A curva é o preço ao longo do tempo; lances automáticos aparecem marcados.

<p align="center">
  <img src="docs/leilao.png" alt="Tela do leilão: ficha do item, formulário de lance, curva de lances, perguntas e histórico" width="80%">
</p>

**Perguntas ao vendedor.** Chegam e são respondidas sem recarregar. Neste GIF quem responde é um bot, pelo mesmo caso de uso que um humano
usaria.

<p align="center">
  <img src="docs/perguntas.gif" alt="Uma pergunta feita ao vendedor e a resposta chegando ao vivo" width="80%">
</p>

**Como funciona.** Uma página que explica as regras (saldo reservado, lance automático, anti-sniping) e o porquê de cada uma.

<p align="center">
  <img src="docs/como-funciona.png" alt="Página Como funciona" width="60%">
  &nbsp;
  <img src="docs/lista-mobile.png" alt="Lista de leilões no celular" width="25%">
</p>

## Como o front funciona

- **Tempo real.** Uma conexão SignalR para o app todo. `BidPlaced`, `Outbid`, `AuctionClosed`, `Watchers`, `QuestionAsked` e
  `QuestionAnswered` caem em `services/realtime/aplicar-evento.ts`, que escreve no cache do React Query. Depois de uma queda, a tela reentra
  nas salas e relê tudo.
- **Preço nunca desce.** Um evento atrasado não pode fazer o lance atual voltar atrás; `aplicarLance` só assume o valor se ele for maior.
- **Relógio do servidor.** A diferença entre o navegador e o servidor vem do cabeçalho `Date` de cada resposta. A contagem usa esse relógio.
- **Lista relida a cada 4 segundos.** A lista não entra em sala nenhuma. A aba Abertos esconde na hora o que já passou do fim.
- **Lance automático.** O formulário aceita um teto; o servidor cobre os lances rivais até ele, e o saldo reservado é o teto.
- **Meus arremates.** Esse filtro mostra só os encerrados que a própria sessão venceu.
- **Sessão anônima.** Um clique cria o participante. O token fica em `sessionStorage`: fechar a aba é sair.
- **Erros rasos.** 401 e 403 mostram a mesma mensagem ("Você não tem permissão."), para a tela não ensinar qual regra barrou.

## Stack

React 19, TypeScript, Vite, Tailwind v4, React Query, Zustand, react-hook-form com zod, SignalR e React Router. Componentes e tema vêm do
`@mirai-code-dev/ui` (pacote privado da Mirai Code), com a paleta neutra do Kane sobreposta em `src/styles/index.css`. Testes com Vitest.

## Estrutura

```
src/
  components/   leiloes/ (formulário, curva, perguntas, histórico, avisos), primitives/, skeletons/
  pages/        leiloes/ (lista e leilão), como-funciona/
  services/
    api/        axios-client + <dominio>/api-<dominio>.{requests,queries,mutations,types}.ts
    realtime/   hub.ts (conexão) e aplicar-evento.ts (evento vira cache)
  store/        auth-store (sessão) e live-store (quem está vendo)
  layout/, hooks/, routes/, utils/
```

Só `services` fala com a rede; as páginas usam queries e mutations.

## Trade-offs

**Evento escrito no cache, em vez de reler o recurso a cada evento.** Ganha: a tela muda na hora e sem uma requisição por lance. Perde: a
regra de "o que o evento muda" mora duas vezes (no servidor e em `aplicar-evento.ts`), e por isso essa parte tem testes. Faria sentido reler
se os eventos fossem raros ou o estado derivado, complicado.

**Reler a lista a cada 4 segundos, em vez de um grupo "lobby" no SignalR.** Ganha: nenhuma sala a mais e nenhum evento novo de "leilão
criado". Perde: até 4 segundos para um leilão novo aparecer, e uma requisição por aba (o React Query pausa com a aba escondida).

**Curva de lances desenhada à mão em SVG, em vez de uma biblioteca de gráficos.** Ganha: menos de 100 linhas, nenhuma dependência e total
controle do visual (um degrau por lance, só o último ponto marcado). Perde: zoom, legenda e tudo o que uma biblioteca já traz. Para um único
gráfico de uma série, compensa; para um painel, não.

**Uma ilustração por categoria, em vez de foto por item.** Ganha: demo coerente, sem direitos de imagem e sem hospedar arquivos. Perde: dois
itens da mesma categoria têm a mesma cara.

## Como rodar

Precisa da API do Kane (veja o README do repositório do back) em `http://127.0.0.1:5200` e do `@mirai-code-dev/ui` ligado com `bun link`.

```bash
bun install
bun run dev                                  # http://localhost:5173; o proxy do Vite leva /api, /hubs e /health para a API
KANE_API=http://127.0.0.1:5300 bun run dev   # outra porta da API
```

```bash
bun run typecheck && bun run lint && bun run test && bun run build
```

### Imagem e CI

O `Dockerfile` constrói o app e o serve com nginx, que também leva `/api` e `/hubs` (com WebSocket) até a API. O `compose.full.yaml` do repositório do back sobe tudo. O pacote de UI privado entra como contexto de build nomeado (`mirai-ui`), é construído do fonte e ligado com `bun link`, então nada dele é publicado. O nginx registra só o caminho, porque o token do SignalR viaja na query.

A CI baixa o `mirai-code-ui` com o segredo `UI_REPO_TOKEN` (token fine-grained com leitura só nesse repositório) e roda três jobs em paralelo (tipos e lint, testes, build) que dividem uma action composta (`.github/actions/preparar`) para construir e ligar o pacote de UI.

A imagem roda o nginx como usuário sem privilégio (`nginx-unprivileged`, porta 8080). O `.github/workflows/seguranca.yml` roda toda semana e a cada push e pull request: `bun audit`, SAST com Semgrep (regras do OWASP Top 10, TypeScript e React), Trivy (dependências, segredos, Dockerfile) e gitleaks sobre o histórico. As ferramentas rodam como imagens de contêiner fixadas por digest e toda action é fixada por SHA de commit; o Dependabot as mantém em dia.

### Deploy

Todo push em `main` que passa no CI roda o job `Publicar`: constrói com `VITE_API_URL` e publica no Cloudflare Workers (arquivos estáticos) com `wrangler deploy`. O `wrangler.jsonc` guarda o nome do Worker (`kane-web`), o domínio e o fallback de SPA, então links como `/leiloes/<id>` abrem depois de recarregar. Configuração única no GitHub (Settings → Environments → `producao`): os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` e a variável `KANE_API_URL` (a origem pública da API). Pull request nunca publica.

### Outra origem para a API

Por padrão o app fala com a mesma origem (o proxy do Vite em desenvolvimento, o nginx na imagem). Com o front no Cloudflare Pages, defina `VITE_API_URL` no build (por exemplo `VITE_API_URL=https://kane-api.miraicode.dev bun run build`; vazio ou ausente é a mesma origem); a API precisa então listar a origem do front em `Cors:AllowedOrigins`. O `/status.json` continua na origem da própria página.

### Quando o demo está desligado

O back-end do demo nem sempre está no ar. Antes de montar o roteador, o app consulta `/health` a cada 15 s: sem resposta, mostra uma página "offline"; se a API cair com uma tela aberta, a tela fica e ganha um aviso de reconexão. Para explicar um desligamento planejado, edite `public/status.json` (`{ "mensagem": "...", "retorno": "2026-12-24T12:00:00-03:00" }`); ele é lido em tempo de execução, sem rebuild. O proxy na frente (nginx, Vite) precisa repassar `/health`; sem isso o fallback da SPA responde `200` e a API pareceria viva.

Feito por [Mirai Code](https://github.com/mirai-code-dev).
