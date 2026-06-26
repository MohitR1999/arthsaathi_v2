# syntax=docker/dockerfile:1
# Single image for the whole monorepo; each compose service runs a different command.
FROM node:24-slim AS build
WORKDIR /app
RUN corepack enable
# Don't download the mongod binary at install time (only tests use it).
ENV MONGOMS_DISABLE_POSTINSTALL=1

# 1) Copy only what affects dependency resolution, so `yarn install` is a cached
#    layer that re-runs ONLY when a package.json / lockfile changes — not on
#    every source edit. The BuildKit cache mount reuses downloads across builds.
COPY .yarnrc.yml yarn.lock package.json ./
COPY packages/contracts/package.json packages/contracts/
COPY packages/shared/package.json packages/shared/
COPY packages/llm-client/package.json packages/llm-client/
COPY packages/test-utils/package.json packages/test-utils/
COPY packages/tsconfig/package.json packages/tsconfig/
COPY packages/eslint-config/package.json packages/eslint-config/
COPY apps/bff/package.json apps/bff/
COPY apps/identity/package.json apps/identity/
COPY apps/payroll/package.json apps/payroll/
COPY apps/advisor/package.json apps/advisor/
COPY apps/web/package.json apps/web/
COPY tools/mock-llm/package.json tools/mock-llm/
RUN --mount=type=cache,target=/root/.yarn/berry/cache yarn install --immutable

# 2) Copy the rest and build. Source changes invalidate only from here on.
COPY . .
RUN yarn turbo run build

FROM node:24-slim AS runtime
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production
COPY --from=build /app /app
# Overridden per service in docker-compose.
CMD ["node", "--version"]
