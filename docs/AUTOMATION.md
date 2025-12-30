# Development Automation Guide

**Automated workflows for flawless development**

Last Updated: December 29, 2025

---

## Overview

This project includes comprehensive automation to streamline your development workflow:

1. ✅ **Auto-start Supabase** on Docker startup
2. ✅ **Auto-reset database** after migrations
3. ✅ **Auto-generate TypeScript types** when schema changes
4. ✅ **Auto-open Studio** for debugging
5. ✅ **Automated migration workflow**

All scripts are in the [scripts/](../scripts/) directory.

---

## Quick Reference

```bash
# Start Supabase automatically
./scripts/auto-start-supabase.sh

# Create new migration (guided workflow)
./scripts/new-migration.sh add_feature_name

# Run post-migration automation
./scripts/post-migration.sh

# Open Studio for debugging
./scripts/open-studio.sh

# Install git hooks
./scripts/install-hooks.sh
```

---

## 1. Auto-Start Supabase on Docker Startup

**Script**: `scripts/auto-start-supabase.sh`

### What It Does

- Checks if Docker is running
- Checks if Supabase is already running
- Starts Supabase if not running
- Shows service URLs and status

### Setup for Automatic Startup

#### Option A: macOS (Launch Agent - Recommended)

Create a launch agent that runs when you log in:

```bash
# Create launch agent directory
mkdir -p ~/Library/LaunchAgents

# Create launch agent plist
cat > ~/Library/LaunchAgents/com.westlevy.supabase.plist <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.westlevy.supabase</string>
    <key>ProgramArguments</key>
    <array>
        <string>/Volumes/NHB_Workspace/westlevy-website/scripts/auto-start-supabase.sh</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/tmp/supabase-autostart.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/supabase-autostart-error.log</string>
</dict>
</plist>
EOF

# Load the launch agent
launchctl load ~/Library/LaunchAgents/com.westlevy.supabase.plist
```

Now Supabase will start automatically when you log in!

**To disable**:
```bash
launchctl unload ~/Library/LaunchAgents/com.westlevy.supabase.plist
```

**View logs**:
```bash
tail -f /tmp/supabase-autostart.log
```

#### Option B: Manual Startup

Add to your shell profile (`~/.zshrc` or `~/.bash_profile`):

```bash
# Auto-start Supabase when opening terminal
alias start-supabase="/Volumes/NHB_Workspace/westlevy-website/scripts/auto-start-supabase.sh"

# Uncomment to run automatically:
# /Volumes/NHB_Workspace/westlevy-website/scripts/auto-start-supabase.sh
```

Then run `source ~/.zshrc` to apply.

---

## 2. Post-Migration Automation

**Script**: `scripts/post-migration.sh`

### What It Does

1. **Resets database** (`supabase db reset`)
   - Drops all tables
   - Reruns all migrations from scratch
   - Loads seed data

2. **Lints database** (`supabase db lint`)
   - Checks for common errors
   - Validates RLS policies
   - Ensures best practices

3. **Generates TypeScript types**
   - Extracts schema to TypeScript
   - Saves to `src/integrations/supabase/types.ts`
   - Shows line count

### When to Run

- ✅ After creating a new migration
- ✅ After modifying existing migrations (local only)
- ✅ After pulling new migrations from git
- ✅ When TypeScript types are out of sync

### Usage

```bash
./scripts/post-migration.sh
```

**Output**:
```
╔════════════════════════════════════════════╗
║   Post-Migration Automation                ║
╚════════════════════════════════════════════╝

▶ Step 1: Resetting database to test migrations...
✓ Database reset successful

▶ Step 2: Linting database for errors...
✓ Database lint passed

▶ Step 3: Generating TypeScript types...
✓ TypeScript types generated: src/integrations/supabase/types.ts
✓ Generated 1247 lines of type definitions

╔════════════════════════════════════════════╗
║   Migration Complete! ✓                   ║
╚════════════════════════════════════════════╝
```

---

## 3. Auto-Generate Types (Git Hook)

**Hook**: `.git/hooks/pre-commit`
**Source**: `scripts/git-hooks/pre-commit`

### What It Does

Automatically generates TypeScript types when you commit migration files.

### Workflow

1. You modify a migration file: `supabase/migrations/0009_add_feature.sql`
2. You run: `git add supabase/migrations/`
3. You run: `git commit -m "Add feature"`
4. **Hook automatically runs**:
   - Detects migration files in commit
   - Generates TypeScript types
   - Stages `src/integrations/supabase/types.ts`
   - Includes it in your commit

### Installation

Already installed! To reinstall:

```bash
./scripts/install-hooks.sh
```

### Disable Temporarily

If you need to skip the hook once:

```bash
git commit --no-verify -m "Your message"
```

---

## 4. Studio Auto-Open for Debugging

**Script**: `scripts/open-studio.sh`

### What It Does

- Checks if Supabase is running (starts if not)
- Opens Supabase Studio in your default browser
- Shows useful debugging tips

### Usage

```bash
# Open Studio
./scripts/open-studio.sh

# Open with context message
./scripts/open-studio.sh "Debugging user authentication"
```

### Integration with Error Handling

Add this to your development workflow when you hit errors:

```bash
# Example: When you get a database error
./scripts/open-studio.sh "Investigating RLS policy error"
```

### Create Alias

Add to `~/.zshrc`:

```bash
alias studio="./scripts/open-studio.sh"
```

Then just run:
```bash
studio
```

---

## 5. Automated Migration Workflow

**Script**: `scripts/new-migration.sh`

### What It Does

Combines all automation into one smooth workflow:

1. Creates new migration
2. Opens migration file in your editor
3. Waits for you to finish editing
4. Runs post-migration automation (reset + types)
5. Shows next steps

### Usage

```bash
./scripts/new-migration.sh <migration-name>
```

**Examples**:
```bash
./scripts/new-migration.sh add_blog_posts
./scripts/new-migration.sh fix_rls_policies
./scripts/new-migration.sh update_storage_limits
```

### Full Workflow Example

```bash
# 1. Create migration
./scripts/new-migration.sh add_user_preferences

# Script creates migration and opens editor
# You write your SQL...
# Save and close editor

# Script automatically:
# - Resets database
# - Lints for errors
# - Generates types

# 2. Test in app
npm run dev

# 3. Review in Studio
./scripts/open-studio.sh

# 4. Commit (types auto-generated by git hook)
git add supabase/migrations/
git commit -m "Add user preferences"
```

---

## Automation Summary

| Automation | Trigger | What It Does |
|------------|---------|--------------|
| **Auto-start** | Docker startup / Login | Starts Supabase automatically |
| **Post-migration** | Manual: `./scripts/post-migration.sh` | Resets DB + lints + generates types |
| **Git pre-commit** | `git commit` with migration changes | Auto-generates types |
| **Open Studio** | Manual: `./scripts/open-studio.sh` | Opens Studio in browser |
| **New migration** | Manual: `./scripts/new-migration.sh` | Guided migration workflow |

---

## All Scripts Reference

```bash
scripts/
├── auto-start-supabase.sh    # Auto-start Supabase
├── post-migration.sh         # Post-migration automation
├── open-studio.sh            # Open Studio for debugging
├── new-migration.sh          # Create migration (guided)
├── install-hooks.sh          # Install git hooks
└── git-hooks/
    └── pre-commit            # Auto-generate types on commit
```

---

## Tips & Best Practices

### 1. Use `new-migration.sh` for All Migrations

Instead of:
```bash
supabase migration new my_migration
```

Use:
```bash
./scripts/new-migration.sh my_migration
```

**Benefits**:
- Automated testing
- Types always up-to-date
- Guided workflow

### 2. Run `post-migration.sh` After Pulling

When you pull new migrations from git:

```bash
git pull origin main
./scripts/post-migration.sh
```

This ensures your local database and types match the latest schema.

### 3. Open Studio When Debugging

Instead of manually navigating to `http://127.0.0.1:54323`:

```bash
./scripts/open-studio.sh "Debugging issue with user roles"
```

The context message helps you remember what you were debugging.

### 4. Check Logs for Auto-start

If auto-start isn't working:

```bash
tail -f /tmp/supabase-autostart.log
tail -f /tmp/supabase-autostart-error.log
```

### 5. Customize Scripts

All scripts are in `scripts/` and well-commented. Feel free to modify them for your workflow!

---

## Troubleshooting

### Auto-start not working

**Check Docker**:
```bash
docker ps  # Should show containers
```

**Check launch agent** (macOS):
```bash
launchctl list | grep supabase
```

**View logs**:
```bash
tail -f /tmp/supabase-autostart.log
```

### Git hook not running

**Reinstall hooks**:
```bash
./scripts/install-hooks.sh
```

**Check hook is executable**:
```bash
ls -l .git/hooks/pre-commit
# Should show: -rwxr-xr-x (x = executable)
```

### Types not generating

**Check Supabase is running**:
```bash
supabase status
```

**Generate manually**:
```bash
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

### Post-migration script fails

**Check migration syntax**:
```bash
supabase db lint
```

**Review migration files**:
```bash
ls -l supabase/migrations/
```

**Check logs**:
Script shows detailed error output. Read carefully!

---

## Advanced Configuration

### Customize Auto-start Behavior

Edit `scripts/auto-start-supabase.sh`:

```bash
# Skip if already running (default)
if supabase status > /dev/null 2>&1; then
    exit 0
fi

# OR: Always show status
supabase status
```

### Add More Git Hooks

Create hooks in `scripts/git-hooks/`:

- `post-commit`: Run after each commit
- `pre-push`: Run before pushing to remote
- `post-merge`: Run after pulling/merging

Then install:
```bash
cp scripts/git-hooks/post-commit .git/hooks/post-commit
chmod +x .git/hooks/post-commit
```

### Custom Post-Migration Steps

Edit `scripts/post-migration.sh`:

```bash
# Add after Step 3
log_step "Step 4: Running custom validation..."
# Your custom commands here
```

---

## Uninstalling Automation

### Remove Launch Agent (macOS)

```bash
launchctl unload ~/Library/LaunchAgents/com.westlevy.supabase.plist
rm ~/Library/LaunchAgents/com.westlevy.supabase.plist
```

### Remove Git Hooks

```bash
rm .git/hooks/pre-commit
```

### Keep Scripts

Scripts don't run automatically unless you call them or set up the launch agent. You can safely keep them for manual use.

---

## Next Steps

1. **Set up auto-start** using the launch agent (macOS) or shell profile
2. **Use `new-migration.sh`** for your next migration
3. **Create an alias** for Studio: `alias studio="./scripts/open-studio.sh"`
4. **Customize scripts** to match your preferences

---

**You now have a fully automated, production-grade development workflow! 🚀**

For more help:
- [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md) - Setup guide
- [SUPABASE_WORKFLOW.md](SUPABASE_WORKFLOW.md) - Migration workflows
- [START_HERE.md](../START_HERE.md) - Project overview
