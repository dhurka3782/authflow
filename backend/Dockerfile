# ---- Build stage ----
FROM node:22-alpine AS build
WORKDIR /app
# Prisma needs OpenSSL to pick the right query-engine binary; the
# alpine base image doesn't ship it.
RUN apk add --no-cache openssl
# corepack provides the pnpm version pinned in package.json.
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm exec prisma generate
RUN pnpm run build

# ---- Runtime stage ----
# We deliberately keep full node_modules (including the prisma CLI,
# normally a devDependency) instead of a --prod install.
# Reason: the "backend" container runs `prisma migrate deploy` on
# every startup (see CMD below), so the prisma CLI must exist here.
# This makes the image a bit bigger but means `docker compose up`
# alone is enough — no separate host-side install or manual
# migration step required.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
# Runtime also runs `prisma migrate deploy`, so OpenSSL is needed here too.
RUN apk add --no-cache openssl
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package.json ./
EXPOSE 4000
# Don't run as root.
USER node

# On container start: apply any pending Prisma migrations against
# DATABASE_URL, then start the compiled server. If there are no new
# migrations, `migrate deploy` is a fast no-op — safe to run every time.
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && node dist/server.js"]
