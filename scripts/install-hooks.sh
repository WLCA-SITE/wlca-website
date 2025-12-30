#!/bin/bash
# Install git hooks for automation

set -e

PROJECT_DIR="/Volumes/NHB_Workspace/westlevy-website"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_step() {
    echo -e "${BLUE}▶${NC} $1"
}

cd "$PROJECT_DIR" || exit 1

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║   Installing Git Hooks                     ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Create .git/hooks directory if it doesn't exist
mkdir -p .git/hooks

# Install pre-commit hook
log_step "Installing pre-commit hook..."
cp scripts/git-hooks/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
log_info "Pre-commit hook installed"

echo ""
log_info "Git hooks installed successfully!"
echo ""
echo "Installed hooks:"
echo "  • pre-commit: Auto-generates TypeScript types when migrations change"
echo ""
