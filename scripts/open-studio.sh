#!/bin/bash
# Open Supabase Studio for debugging
# Can be called automatically when errors are detected

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[Studio]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[Studio]${NC} $1"
}

log_error() {
    echo -e "${RED}[Studio]${NC} $1"
}

# Check if Supabase is running
if ! supabase status > /dev/null 2>&1; then
    log_error "Supabase is not running"
    log_info "Starting Supabase..."

    if supabase start; then
        log_info "Supabase started successfully"
    else
        log_error "Failed to start Supabase"
        exit 1
    fi
fi

# Get Studio URL
STUDIO_URL="http://127.0.0.1:54323"

log_info "Opening Supabase Studio..."
log_info "URL: $STUDIO_URL"

# Open in default browser
if command -v open > /dev/null 2>&1; then
    # macOS
    open "$STUDIO_URL"
elif command -v xdg-open > /dev/null 2>&1; then
    # Linux
    xdg-open "$STUDIO_URL"
elif command -v start > /dev/null 2>&1; then
    # Windows
    start "$STUDIO_URL"
else
    log_warn "Could not detect browser command"
    log_info "Please open: $STUDIO_URL"
fi

# Show useful tabs
echo ""
log_info "Useful Studio sections:"
echo "  • Table Editor: View and edit data"
echo "  • SQL Editor: Run custom queries"
echo "  • Authentication: Manage users"
echo "  • Storage: Browse uploaded files"
echo "  • Database: View schema and relationships"
echo ""

# If argument provided, show it
if [ -n "$1" ]; then
    log_info "Debug context: $1"
fi
