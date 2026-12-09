# Build from the repository root:  docker build -f apps/api/Dockerfile -t pangasinan-api .
FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
RUN npm ci --workspace @ph/api --include-workspace-root=false --ignore-scripts
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @ph/api

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /repo/package.json /repo/package-lock.json ./
COPY --from=build /repo/packages/shared/package.json packages/shared/
COPY --from=build /repo/apps/api/package.json apps/api/
RUN npm ci --workspace @ph/api --include-workspace-root=false --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build /repo/apps/api/dist apps/api/dist
COPY --from=build /repo/apps/api/drizzle apps/api/drizzle
WORKDIR /app/apps/api
RUN mkdir -p uploads && chown -R node:node uploads
USER node
EXPOSE 4000
# Apply pending migrations, then start the server.
CMD ["sh", "-c", "node dist/migrate.js && node dist/server.js"]
