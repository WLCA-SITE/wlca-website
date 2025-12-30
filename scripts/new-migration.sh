#!/bin/bash
# Migration helper script
# Creates a new migration and runs post-migration automation

set -e

PROJECT_DIR="/Volumes/NHB_Workspace/westlevy-website"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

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

# Check if migration name provided
if [ -z "$1" ]; then
    log_error "Usage: ./scripts/new-migration.sh <migration-name>"
    echo ""
    echo "Examples:"
    echo "  ./scripts/new-migration.sh add_user_preferences"
    echo "  ./scripts/new-migration.sh fix_rls_policies"
    echo "  ./scripts/new-migration.sh create_blog_posts_table"
    exit 1
fi

MIGRATION_NAME="$1"

# Change to project directory
cd "$PROJECT_DIR" || {
    log_error "Project directory not found: $PROJECT_DIR"
    exit 1
}

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║   Creating New Migration                   ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Check if Supabase is running
if ! supabase status > /dev/null 2>&1; then
    log_warn "Supabase not running. Starting..."
    if ! supabase start; then
        log_error "Failed to start Supabase"
        exit 1
    fi
    log_info "Supabase started"
    echo ""
fi

# Step 1: Create migration
log_step "Step 1: Creating migration '$MIGRATION_NAME'..."
if supabase migration new "$MIGRATION_NAME"; then
    # Find the newly created migration file
    MIGRATION_FILE=$(ls -t supabase/migrations/*.sql | head -1)
    log_info "Migration created: $MIGRATION_FILE"
else
    log_error "Failed to create migration"
    exit 1
fi

echo ""

# Step 2: Open migration file in editor
log_step "Step 2: Opening migration file in editor..."
if [ -n "$EDITOR" ]; then
    $EDITOR "$MIGRATION_FILE"
elif command -v code > /dev/null 2>&1; then
    code "$MIGRATION_FILE"
elif command -v vim > /dev/null 2>&1; then
    vim "$MIGRATION_FILE"
else
    log_warn "No editor found. Please edit: $MIGRATION_FILE"
fi

echo ""
log_info "After editing your migration, run:"
echo "  ./scripts/post-migration.sh"
echo ""
log_info "Or press Enter to run post-migration automation now..."
read -r

# Step 3: Run post-migration automation
log_step "Step 3: Running post-migration automation..."
echo ""

if ./scripts/post-migration.sh; then
    echo ""
    log_info "Migration workflow complete!"
else
    log_error "Post-migration automation failed"
    exit 1
fi

echo ""
log_step "Final steps:"
echo "  1. Review changes in Studio: ./scripts/open-studio.sh"
echo "  2. Test in app: npm run dev"
echo "  3. Commit: git add supabase/ src/integrations/supabase/types.ts && git commit -m 'Add $MIGRATION_NAME migration'"
echo ""
