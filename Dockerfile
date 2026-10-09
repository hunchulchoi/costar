FROM node:24-alpine AS build
WORKDIR /app
COPY public ./public
COPY scripts/build.mjs ./scripts/build.mjs
RUN node ./scripts/build.mjs

FROM nginx:alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O - http://127.0.0.1/ | grep -q 'COSTAR'
