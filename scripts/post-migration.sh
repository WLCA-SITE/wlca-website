#!/bin/bash
# Post-migration automation script
# Runs after creating a new migration:
# 1. Resets database to test migration from scratch
# 2. Generates TypeScript types
# 3. Runs linter

set -e

PROJECT_DIR="/Volumes/NHB_Workspace/westlevy-website"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_step() {
    echo -e "${BLUE}▶${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

# Change to project directory
cd "$PROJECT_DIR" || {
    log_error "Project directory not found: $PROJECT_DIR"
    exit 1
}

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║   Post-Migration Automation                ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Step 1: Reset database
log_step "Step 1: Resetting database to test migrations..."
if supabase db reset; then
    log_info "Database reset successful"
else
    log_error "Database reset failed"
    exit 1
fi

echo ""

# Step 2: Lint database
log_step "Step 2: Linting database for errors..."
if supabase db lint; then
    log_info "Database lint passed"
else
    log_warn "Database lint found warnings (check output above)"
fi

echo ""

# Step 3: Generate TypeScript types
log_step "Step 3: Generating TypeScript types..."
TYPES_FILE="src/integrations/supabase/types.ts"
if supabase gen types typescript --local > "$TYPES_FILE"; then
    log_info "TypeScript types generated: $TYPES_FILE"

    # Count lines to show it worked
    LINES=$(wc -l < "$TYPES_FILE")
    log_info "Generated $LINES lines of type definitions"
else
    log_error "Failed to generate TypeScript types"
    exit 1
fi

echo ""

# Step 4: Show summary
echo "╔════════════════════════════════════════════╗"
echo "║   Migration Complete! ✓                   ║"
echo "╚════════════════════════════════════════════╝"
echo ""
log_info "Database reset and verified"
log_info "Types generated and up-to-date"
log_info "Ready for development!"
echo ""
log_step "Next steps:"
echo "  1. Review changes in Studio: http://127.0.0.1:54323"
echo "  2. Test in your app: npm run dev"
echo "  3. Commit when ready: git add supabase/ src/integrations/supabase/types.ts"
echo ""
