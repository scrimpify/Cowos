# Built from the web/ folder: docker build -f apps/renderer/Dockerfile .
# The bundle is plain JavaScript, so it is built on the builder's own processor.
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /web
RUN corepack enable
COPY . .
RUN pnpm install --frozen-lockfile --filter @cowos/renderer... && pnpm --filter @cowos/renderer build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=5180
COPY --from=build /web/apps/renderer/dist/server.js ./server.js
USER node
EXPOSE 5180
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:5180/healthz || exit 1
CMD ["node", "server.js"]
