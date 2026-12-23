FROM ghcr.io/pnpm/pnpm:12 AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build && cp "$(pnpm exec node -p process.execPath)" /usr/local/bin/node-runtime

FROM docker.io/library/debian:stable-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates libatomic1 tzdata \
  && rm -rf /var/lib/apt/lists/*
COPY --from=build /usr/local/bin/node-runtime /usr/local/bin/node
WORKDIR /app
COPY --from=build /app/.output ./
COPY drizzle ./drizzle
COPY scripts/backup.mjs ./
RUN useradd --uid 1000 app && mkdir /data && chown app:app /data
USER app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DATABASE_PATH=/data/hermes.db
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=60s --timeout=5s --start-period=10s \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/api/health`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server/index.mjs"]
