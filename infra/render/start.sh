#!/bin/sh
set -eu
api_pid=
proxy_pid=
stop() {
    trap - TERM INT EXIT
    [ -z "$proxy_pid" ] || kill -TERM "$proxy_pid" 2>/dev/null || true
    [ -z "$api_pid" ] || kill -TERM "$api_pid" 2>/dev/null || true
    wait 2>/dev/null || true
}
trap stop TERM INT EXIT
dotnet /app/GeoAssets.Api.dll &
api_pid=$!
caddy run --config /etc/caddy/Caddyfile --adapter caddyfile &
proxy_pid=$!
# Fail the container when either child exits; propagate platform shutdown to both.
while kill -0 "$api_pid" 2>/dev/null && kill -0 "$proxy_pid" 2>/dev/null; do
    sleep 1
done
exit 1
