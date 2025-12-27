#!/bin/bash
# Verify current RLS policies

source .env

echo "Checking agent_profiles RLS policies..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Query pg_policies using Supabase REST API via PostgREST
curl -s "${VITE_SUPABASE_URL}/rest/v1/pg_policies?schemaname=eq.public&tablename=eq.agent_profiles&select=policyname,cmd,permissive&order=cmd.asc,policyname.asc" \
  -H "apikey: ${VITE_SUPABASE_ANON_KEY}" \
  -H "Authorization: Bearer ${VITE_SUPABASE_SECRET_KEY}" \
  | jq '.' || echo "Query failed"
