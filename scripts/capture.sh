#!/bin/bash
# start the dev server, take the requested shots, stop the server
set -u
cd /workspace/maison-zaya
npx vite --port 5199 --strictPort --bypass-lock > /tmp/vite.log 2>&1 &
VITE_PID=$!
trap 'kill $VITE_PID 2>/dev/null' EXIT
for i in $(seq 1 40); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5199/ || true)
  [ "$code" = "200" ] && break
  sleep 0.5
done
node scripts/shots.mjs
