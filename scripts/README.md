# Database Management Scripts

Utility scripts for working with the Supabase database.

## Available Scripts

### `apply-migration.sh`

Apply a SQL migration file to your Supabase database.

**Usage:**
```bash
./scripts/apply-migration.sh path/to/migration.sql
```

**Example:**
```bash
./scripts/apply-migration.sh supabase/migrations/20251227002400_add_is_admin_helper.sql
```

**Requirements:**
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in environment or `.env`
- Migration file must be valid SQL

---

### `db-query.mjs`

Execute SQL queries against the Supabase database from the command line.

**Usage:**
```bash
node scripts/db-query.mjs "SELECT * FROM profiles LIMIT 5"
```

**Requirements:**
- Node.js 18+
- Supabase credentials in `.env`

**Common queries:**
```bash
# List all tables
node scripts/db-query.mjs "SELECT tablename FROM pg_tables WHERE schemaname = 'public'"

# Check RLS policies
node scripts/db-query.mjs "SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public'"

# Count agents
node scripts/db-query.mjs "SELECT COUNT(*) FROM agent_profiles"
```

---

### `supabase-query.js`

Alternative query script with formatted output.

**Usage:**
```bash
node scripts/supabase-query.js
```

Edit the file to change the query being executed.

---

### `verify-policies.sh`

Verify that all RLS policies are correctly configured.

**Usage:**
```bash
./scripts/verify-policies.sh
```

**Checks:**
- All tables have RLS enabled
- Required policies exist
- No duplicate permissive policies
- Performance optimizations applied

**Example output:**
```
✓ All tables have RLS enabled
✓ All required policies present
✓ No duplicate policies found
✓ All policies use optimized auth.uid() pattern
```

## Setup

1. **Make scripts executable:**
   ```bash
   chmod +x scripts/*.sh
   ```

2. **Configure environment:**

   Create a `.env` file with:
   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

3. **Test connection:**
   ```bash
   node scripts/db-query.mjs "SELECT 1"
   ```

## Security Notes

- **Service role key required**: These scripts bypass RLS for admin operations
- **Never commit real keys**: Keep `.env` in `.gitignore`
- **Local use only**: Not for production deployments
- **Audit all changes**: Review SQL before executing

## Common Tasks

### Apply all migrations in order

```bash
for f in supabase/migrations/*.sql; do
  echo "Applying: $f"
  ./scripts/apply-migration.sh "$f"
done
```

### Check database health

```bash
# Tables
node scripts/db-query.mjs "SELECT schemaname, tablename FROM pg_tables WHERE schemaname = 'public'"

# Indexes
node scripts/db-query.mjs "SELECT tablename, indexname FROM pg_indexes WHERE schemaname = 'public'"

# RLS status
node scripts/db-query.mjs "SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public'"
```

### Export policy definitions

```bash
node scripts/db-query.mjs "SELECT tablename, policyname, cmd, qual, with_check FROM pg_policies WHERE schemaname = 'public'" > policies-backup.json
```

## Troubleshooting

**Error: "ECONNREFUSED"**
- Check `VITE_SUPABASE_URL` is correct
- Verify internet connection

**Error: "permission denied"**
- Ensure using `SERVICE_ROLE_KEY`, not `ANON_KEY`
- Check key has not expired

**Error: "syntax error at or near"**
- SQL syntax invalid
- Check for missing semicolons or quotes

For more help, see [../docs/supabase-setup.md](../docs/supabase-setup.md)
