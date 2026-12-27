#!/usr/bin/env bash
set -euo pipefail
root=$(mktemp -d)
ver=1.20261215.0
file="meko-$ver-linux-x64.tar.gz"
curl --fail --silent --show-error --location --retry 2 "https://github.com/yugabyte/meko/releases/download/meko-v$ver/$file" -o "$root/$file"
echo "fbc0fabc6de2c15aef7924df9595a8d022907346328f4a7d838c8152f9c02a84  $root/$file" | sha256sum -c -
tar -C "$root" -xzf "$root/$file"
export PATH="$root/meko-$ver/bin:$PATH"
export MEKO_HOME="$root/state" MEKO_MCP_URL=http://127.0.0.1:7777/mcp
mkdir -m700 "$MEKO_HOME"
meko serve >"$root/boot.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for n in {1..90}; do
 if curl -fs http://127.0.0.1:7777/healthz >/dev/null; then break; fi
 if ! kill -0 "$pid"; then echo 'Server exited during boot'; exit 1; fi
 sleep 1
done
curl -fsS http://127.0.0.1:7777/healthz
MEKO_LOCAL_TOKEN=$(meko token)
test -n "$MEKO_LOCAL_TOKEN"
export MEKO_LOCAL_TOKEN
"$@"
