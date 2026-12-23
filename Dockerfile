# O @mirai-code-dev/ui é privado: entra como contexto extra (mirai-ui), é construído aqui e ligado com `bun link`,
# do mesmo jeito que no desenvolvimento. Nada dele vai para um registro.
FROM oven/bun:1 AS ui
COPY --from=mirai-ui . /ui
WORKDIR /ui
RUN bun install --frozen-lockfile && bun run build && bun link

FROM oven/bun:1 AS build
COPY --from=ui /ui /ui
COPY --from=ui /root/.bun/install/global /root/.bun/install/global
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER nginx
