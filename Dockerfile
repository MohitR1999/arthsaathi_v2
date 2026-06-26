# Single image for the whole monorepo; each compose service runs a different command.
FROM node:24-slim AS build
WORKDIR /app
RUN corepack enable
# Don't download the mongod binary at install time (only tests use it).
ENV MONGOMS_DISABLE_POSTINSTALL=1
COPY . .
RUN yarn install --immutable
RUN yarn turbo run build

FROM node:24-slim AS runtime
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production
COPY --from=build /app /app
# Overridden per service in docker-compose.
CMD ["node", "--version"]
