#!/usr/bin/env bash
set -euo pipefail


ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/user-authentication-backend"
BACKEND_PORT="${BACKEND_PORT:-8080}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"
SEED_TOTAL_USERS="${SEED_TOTAL_USERS:-1000}"
SEED_TOTAL_POSTS="${SEED_TOTAL_POSTS:-100}"
SEED_BATCH_SIZE="${SEED_BATCH_SIZE:-10}"
RESET_DATA=false

usage() {
  cat <<'EOF'
Usage: ./run.sh [command] [options]
       ./run.sh [options] (defaults to up)

commands:
  up      Build backend JAR and start all services with docker compose (default)
  down    Stop and remove all Compose services
  status  Show services status
  logs  Follow logs for all services

Options for up/restart:
  --users <number>        seed total users (default: 1000)
  --posts <number>        seed total posts (default: 100)
  --batch <number>        seed batch size (default: 10)
  --reset-data            Remove MySQL/Redis volumes before starting (refresh seed)

Environment variables:
  BACKEND_PORT      Host port for backend (default: 8080)
  FRONTEND_PORT     Host port for frontend (default: 3000)
  SEED_TOTAL_USERS  Seed total users
  SEED_TOTAL_POSTS  Seed total posts
  SEED_BATCH_SIZE   Seed batch size
EOF
}

parse_seed_args() {
  while [[ $# -gt 0 ]]; do
      case "$1" in
      --users)
        if [[ $# -lt 2 ]]; then
          echo "[ERROR] Missing value for --users"
          usage
          exit 1
        fi
        SEED_TOTAL_USERS="$2"
        shift 2
        ;;
      --posts)
        if [[ $# -lt 2 ]]; then
          echo "[ERROR] Missing value for --posts"
          usage
          exit 1
        fi
        SEED_TOTAL_POSTS="$2"
        shift 2
        ;;
      --batch)
        if [[ $# -lt 2 ]]; then
          echo "[ERROR] Missing value for --batch"
          usage
          exit 1
        fi
        SEED_BATCH_SIZE="$2"
        shift 2
        ;;
      --reset-data)
        RESET_DATA=true
        shift
        ;;
      *)
        echo "[ERROR] Unknown option: $1"
        usage
        exit 1
        ;;
      esac
  done
}

port_in_use() {
  local port="$1"
  if command -v lsof >/dev/null 2>&1; then
    lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1
  else
    nc -z localhost "$port" >/dev/null 2>&1
  fi
}

pick_available_port() {
  local candidate="$1"
  while port_in_use "$candidate"; do
      candidate=$((candidate + 1))
  done
  echo "$candidate"
}

resolve_ports() {
  local requested_backend="$BACKEND_PORT"
  local requested_frontend="$FRONTEND_PORT"

  BACKEND_PORT="$(pick_available_port "$BACKEND_PORT")"
  FRONTEND_PORT="$(pick_available_port "$FRONTEND_PORT")"

  if [[ "$requested_backend" != "$BACKEND_PORT" ]]; then
      echo "[WARN] Port ${requested_backend} is in use. Using BACKEND_PORT=${BACKEND_PORT}"
  fi

  if [[ "$requested_frontend" != "$FRONTEND_PORT" ]]; then
        echo "[WARN] Port ${requested_frontend} is in use. Using FRONTEND_PORT=${FRONTEND_PORT}"
    fi
}

build_backend_jar() {
  echo "[INFO] Building backend JAR with Maven ..."
  if command -v mvn >/dev/null 2>&1; then
      mvn -q -DskipTests package -f "$BACKEND_DIR/pom.xml"
  else
      chmod +x "$BACKEND_DIR/mvnw"
      "$BACKEND_DIR/mvnw" -q -DskipTests package -f "$BACKEND_DIR/pom.xml"
  fi
}

compose() {
  cd "$ROOT_DIR"
  BACKEND_PORT="$BACKEND_PORT" \
  FRONTEND_PORT="$FRONTEND_PORT" \
  SEED_TOTAL_USERS="$SEED_TOTAL_USERS" \
  SEED_TOTAL_POSTS="$SEED_TOTAL_POSTS" \
  SEED_BATCH_SIZE="$SEED_BATCH_SIZE" \
  docker compose "$@"
}

up() {
  if [[ "$RESET_DATA" == true ]]; then
      echo "[WARN] --reset-data specified. Removing existing Compose volumes..."
      compose down -v --remove-orphans || true
  fi

  resolve_ports
  build_backend_jar
  echo "[INFO] Starting Docker Compose stack..."
  compose up -d --build
  echo "[OK] Stack is starting."
  echo "       Frontend : http://localhost:${FRONTEND_PORT}"
  echo "       Backend  : http://localhost:${BACKEND_PORT}"
  echo "       Swagger  : http://localhost:${BACKEND_PORT}/swagger-ui.html"
  echo "       Seed     : users=${SEED_TOTAL_USERS}, posts=${SEED_TOTAL_POSTS}, batch=${SEED_BATCH_SIZE}"
  if [[ "$RESET_DATA" != "true" ]]; then
      echo "    Note    : Existing DB volume is preserved. Use --reset-data to reseed from scratch."
  fi
}

cmd="${1:-up}"
case "$cmd" in
  -h|--help|help)
    usage
    exit 0
    ;;
  up|down|restart|status|logs)
    if [[ $# -gt 0 ]]; then
      shift
    fi
    ;;
  --*)
    cmd="up"
    ;;
  *)
    echo "[ERROR] Unknown command: $cmd"
    usage
    exit 1
    ;;
esac

case "$cmd" in
  up)
    parse_seed_args "$@"
    up
    ;;
  down)
    compose down
    ;;
  restart)
    parse_seed_args "$@"
    compose down
    up
    ;;
  status)
    compose ps
    ;;
  logs)
    compose logs -f
    ;;
  *)
    echo "[ERROR] Unknown command: $cmd"
    usage
    exit 1
    ;;
esac






























