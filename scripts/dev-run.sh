#!/usr/bin/env bash
set -euo pipefail

# Dev runner: starts Supabase (Docker), serves Stripe edge function, and launches Vite.
# Requires:
#   - Docker Desktop running
#   - supabase CLI installed
#   - Stripe keys in .env.local (STRIPE_SECRET_KEY/STRIPE_PUBLISHABLE_KEY)

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ROOT_DIR}/.env.local"

cd "$ROOT_DIR"

# Find supabase binary (avoids PATH issues)
SUPABASE_BIN="$(command -v supabase || true)"
if [ -z "$SUPABASE_BIN" ]; then
  echo "❌ supabase CLI not found in PATH. Install via: brew install supabase/tap/supabase"
  exit 1
fi

echo "🔧 Checking env file: ${ENV_FILE}"
if [ ! -f "$ENV_FILE" ]; then
  echo "❌ .env.local not found. Copy .env.example to .env.local and set Stripe keys."
  exit 1
fi

echo "🐳 Starting Supabase (Docker Desktop)..."
"$SUPABASE_BIN" start >/tmp/wl-supabase.log 2>&1 &
SUPABASE_PID=$!

echo "⏳ Waiting 5s for Supabase to warm up..."
sleep 5

echo "⚡ Serving edge function: create-checkout-session"
"$SUPABASE_BIN" functions serve create-checkout-session --env-file "$ENV_FILE" --no-verify-jwt >/tmp/wl-functions.log 2>&1 &
FUNC_PID=$!

echo "🖥️  Starting Vite dev server..."
npm run dev >/tmp/wl-vite.log 2>&1 &
VITE_PID=$!

echo ""
echo "✅ All services started."
echo "   Vite:           http://localhost:8080/ (logs: /tmp/wl-vite.log)"
echo "   Supabase API:   http://127.0.0.1:54321 (logs: /tmp/wl-supabase.log)"
echo "   Supabase Studio:http://127.0.0.1:54323"
echo "   Functions:      http://127.0.0.1:54321/functions/v1/create-checkout-session (logs: /tmp/wl-functions.log)"
echo ""
echo "To stop everything: kill $SUPABASE_PID $FUNC_PID $VITE_PID"
