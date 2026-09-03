# ---- Build stage ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
RUN npm run build

# ---- Runtime stage ----
# We deliberately keep full node_modules (including the prisma CLI,
# normally a devDependency) instead of a slim --omit=dev install.
# Reason: the "backend" container runs `prisma migrate deploy` on
# every startup (see CMD below), so the prisma CLI must exist here.
# This makes the image a bit bigger but means `docker compose up`
# alone is enough — no separate host-side npm install or manual
# migration step required.
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package*.json ./
EXPOSE 4000

# On container start: apply any pending Prisma migrations against
# DATABASE_URL, then start the compiled server. If there are no new
# migrations, `migrate deploy` is a fast no-op — safe to run every time.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
