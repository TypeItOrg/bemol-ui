# syntax=docker/dockerfile:1.7

FROM scratch AS nextcache

FROM node:24.22.1-alpine AS base
WORKDIR /app
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=bemol-ui-pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile --store-dir /pnpm/store

FROM deps AS dev
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]

FROM deps AS builder
ARG SKIP_TYPECHECK=false
ENV NEXT_TELEMETRY_DISABLED=1
ENV SKIP_TYPECHECK=${SKIP_TYPECHECK}
COPY . .
RUN --mount=type=bind,from=nextcache,target=/tmp/next-cache-in \
  mkdir -p /app/.next/cache \
  && (cp -a /tmp/next-cache-in/. /app/.next/cache/ 2>/dev/null || true) \
  && pnpm build \
  && rm -rf /app/.next/cache

FROM node:24.22.1-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p .next/cache && chown nextjs:nodejs .next/cache

USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((response) => { if (!response.ok) process.exit(1) }).catch(() => process.exit(1))"]
CMD ["node", "server.js"]
