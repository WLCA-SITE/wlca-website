#!/bin/bash
# Auto-start Supabase on Docker startup
# This script checks if Supabase is running and starts it if not

set -e

PROJECT_DIR="/Volumes/NHB_Workspace/westlevy-website"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[Supabase Auto-Start]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[Supabase Auto-Start]${NC} $1"
}

log_error() {
    echo -e "${RED}[Supabase Auto-Start]${NC} $1"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    log_error "Docker is not running. Please start Docker Desktop first."
    exit 1
fi

# Change to project directory
cd "$PROJECT_DIR" || {
    log_error "Project directory not found: $PROJECT_DIR"
    exit 1
}

# Check if Supabase is already running
if supabase status > /dev/null 2>&1; then
    log_info "Supabase is already running ✓"
    supabase status
    exit 0
fi

# Start Supabase
log_info "Starting Supabase..."
if supabase start; then
    log_info "Supabase started successfully! ✓"
    echo ""
    supabase status
    echo ""
    log_info "Studio: http://127.0.0.1:54323"
    log_info "API: http://127.0.0.1:54321"
else
    log_error "Failed to start Supabase"
    exit 1
fi
