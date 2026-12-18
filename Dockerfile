# syntax=docker/dockerfile:1

# WHY: it runs on the build machine's architecture so multi-architecture builds do not emulate Node.
FROM --platform=$BUILDPLATFORM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY scripts ./scripts
COPY assets ./assets
COPY src ./src
RUN npm run compile:production && npm run copy

RUN sed -i '/debug\/live-reload\.js/d' dist/index.html \
    && rm -rf dist/debug \
    && ! grep -rq "live-reload" dist

FROM nginx:stable-alpine-slim
RUN apk upgrade --no-cache
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html

USER nginx
EXPOSE 8080
