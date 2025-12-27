#!/bin/bash
# Supabase Migration Applier
# Applies SQL migration files using the Supabase REST API

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Load .env file
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo -e "${RED}❌ .env file not found${NC}"
    exit 1
fi

# Check for required env vars
if [ -z "$VITE_SUPABASE_URL" ] || [ -z "$VITE_SUPABASE_SECRET_KEY" ]; then
    echo -e "${RED}❌ Missing required environment variables${NC}"
    echo "Required: VITE_SUPABASE_URL and VITE_SUPABASE_SECRET_KEY"
    exit 1
fi

# Check for migration file argument
if [ -z "$1" ]; then
    echo -e "${YELLOW}Usage: ./scripts/apply-migration.sh <migration-file>${NC}"
    echo "Example: ./scripts/apply-migration.sh supabase/migrations/20251227003000_fix_duplicate_rls_policies.sql"
    exit 1
fi

MIGRATION_FILE="$1"

if [ ! -f "$MIGRATION_FILE" ]; then
    echo -e "${RED}❌ Migration file not found: $MIGRATION_FILE${NC}"
    exit 1
fi

echo -e "${GREEN}📄 Applying migration: $MIGRATION_FILE${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Read SQL file
SQL=$(cat "$MIGRATION_FILE")

# Execute via Supabase REST API
RESPONSE=$(curl -s -X POST \
  "${VITE_SUPABASE_URL}/rest/v1/rpc/exec_sql" \
  -H "apikey: ${VITE_SUPABASE_SECRET_KEY}" \
  -H "Authorization: Bearer ${VITE_SUPABASE_SECRET_KEY}" \
  -H "Content-Type: application/json" \
  -d "{\"query\": $(echo "$SQL" | jq -Rs .)}" \
  2>&1)

# Check for errors
if echo "$RESPONSE" | grep -q "error"; then
    echo -e "${RED}❌ Migration failed${NC}"
    echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
    exit 1
else
    echo -e "${GREEN}✅ Migration applied successfully${NC}"
    echo "$RESPONSE" | jq '.' 2>/dev/null || echo "Success"
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
