#!/usr/bin/env node
/**
 * Supabase Query Runner
 * Allows Claude Code to execute SQL queries against Supabase
 * Uses service_role key for full access (bypasses RLS)
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Load environment variables
config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  console.error('Required: VITE_SUPABASE_URL and VITE_SUPABASE_SECRET_KEY');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

/**
 * Execute a SQL query
 * @param {string} query - SQL query to execute
 * @returns {Promise<Object>} Query result
 */
async function executeQuery(query) {
  try {
    const { data, error } = await supabase.rpc('exec_sql', { query });

    if (error) {
      console.error('❌ Query Error:', error.message);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error('❌ Execution Error:', err.message);
    return { success: false, error: err };
  }
}

/**
 * Run a migration file
 * @param {string} filepath - Path to migration SQL file
 * @returns {Promise<Object>} Result
 */
async function runMigration(filepath) {
  try {
    const sql = readFileSync(resolve(filepath), 'utf-8');
    console.log(`📄 Running migration: ${filepath}`);
    console.log('─'.repeat(60));

    const result = await executeQuery(sql);

    if (result.success) {
      console.log('✅ Migration completed successfully');
      return result;
    } else {
      console.error('❌ Migration failed');
      return result;
    }
  } catch (err) {
    console.error('❌ Failed to read migration file:', err.message);
    return { success: false, error: err };
  }
}

/**
 * Query using Supabase client (for non-SQL operations)
 */
async function query(table, options = {}) {
  try {
    let builder = supabase.from(table);

    if (options.select) builder = builder.select(options.select);
    if (options.eq) builder = builder.eq(...options.eq);
    if (options.order) builder = builder.order(...options.order);
    if (options.limit) builder = builder.limit(options.limit);

    const { data, error } = await builder;

    if (error) {
      console.error('❌ Query Error:', error.message);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error('❌ Query Error:', err.message);
    return { success: false, error: err };
  }
}

// CLI interface
const args = process.argv.slice(2);
const command = args[0];

if (command === 'migrate' && args[1]) {
  runMigration(args[1]).then(result => {
    process.exit(result.success ? 0 : 1);
  });
} else if (command === 'query' && args[1]) {
  executeQuery(args[1]).then(result => {
    if (result.success) {
      console.log(JSON.stringify(result.data, null, 2));
      process.exit(0);
    } else {
      process.exit(1);
    }
  });
} else {
  console.log(`
Supabase Query Runner

Usage:
  node scripts/supabase-query.js migrate <migration-file>
  node scripts/supabase-query.js query "<sql-query>"

Examples:
  node scripts/supabase-query.js migrate supabase/migrations/20251227003000_fix_duplicate_rls_policies.sql
  node scripts/supabase-query.js query "SELECT * FROM pg_policies WHERE tablename = 'agent_profiles'"
  `);
  process.exit(1);
}

export { executeQuery, runMigration, query, supabase };
