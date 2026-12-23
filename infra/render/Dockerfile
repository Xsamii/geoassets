FROM node:24-bookworm-slim AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# The frontend imports the shared, approved design tokens at build time.
COPY docs/product-design/design-system/ /src/docs/product-design/design-system/
ARG VITE_CLEAN_TILE_URL
ARG VITE_CLEAN_TILE_ATTRIBUTION
ARG VITE_TILE_URL
ARG VITE_TILE_ATTRIBUTION
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend
WORKDIR /src/backend
COPY backend/GeoAssets.Api/GeoAssets.Api.csproj GeoAssets.Api/
RUN dotnet restore GeoAssets.Api/GeoAssets.Api.csproj
COPY backend/ ./
RUN dotnet publish GeoAssets.Api/GeoAssets.Api.csproj -c Release --no-restore -o /out

FROM caddy:2 AS proxy
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=proxy /usr/bin/caddy /usr/bin/caddy
COPY --from=backend /out/ ./
COPY --from=frontend /src/frontend/dist/ /srv/
COPY docs/engineering/evidence/boundary-source/ /reference/
COPY infra/render/Caddyfile /etc/caddy/Caddyfile
COPY infra/render/start.sh /app/start.sh
RUN mkdir -p /app/keys /tmp/caddy && chown -R $APP_UID /app/keys /tmp/caddy \
    && chmod +x /app/start.sh
ENV ASPNETCORE_URLS=http://127.0.0.1:8080 \
    GeoAssets__KeyDirectory=/app/keys \
    XDG_CONFIG_HOME=/tmp/caddy/config \
    XDG_DATA_HOME=/tmp/caddy/data \
    PORT=10000
EXPOSE 10000
USER $APP_UID
ENTRYPOINT ["/bin/sh", "/app/start.sh"]
