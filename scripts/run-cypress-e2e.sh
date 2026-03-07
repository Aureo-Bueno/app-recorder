#!/usr/bin/env bash
set -euo pipefail

HOST="${E2E_HOST:-127.0.0.1}"
PORT="${E2E_PORT:-4173}"
BASE_URL="http://${HOST}:${PORT}"
LOG_FILE="/tmp/app-recorder-e2e-dev.log"

SERVER_PID=""
cleanup() {
  if [[ -n "${SERVER_PID}" ]] && kill -0 "${SERVER_PID}" 2>/dev/null; then
    kill "${SERVER_PID}" 2>/dev/null || true
    wait "${SERVER_PID}" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "Starting dev server at ${BASE_URL}..."
yarn dev --host "${HOST}" --port "${PORT}" >"${LOG_FILE}" 2>&1 &
SERVER_PID=$!

echo "Waiting for app to be ready..."
for _ in $(seq 1 60); do
  if curl -fsS "${BASE_URL}" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

if ! curl -fsS "${BASE_URL}" >/dev/null 2>&1; then
  echo "App did not start in time. Last server logs:"
  tail -n 80 "${LOG_FILE}" || true
  exit 1
fi

echo "Running Cypress against ${BASE_URL}..."
yarn cypress run --config "baseUrl=${BASE_URL}" "$@"
