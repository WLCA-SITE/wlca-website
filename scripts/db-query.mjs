#!/usr/bin/env node
/**
 * Direct PostgreSQL Database Query Tool
 * Gives Claude Code full access to Supabase database
 */

import pg from 'pg';
import { readFileSync } from 'fs';
import { config } from 'dotenv';

const { Client } = pg;

// Load environment variables
config();

const connectionString = `postgresql://postgres:${process.env.VITE_SUPABASE_DATABASE_PASSWORD}@db.ucvlyxuklujmpgfvqvag.supabase.co:5432/postgres`;

/**
 * Execute a SQL query
 */
async function query(sql, params = []) {
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(sql, params);
    await client.end();
    return { success: true, rows: result.rows, rowCount: result.rowCount };
  } catch (error) {
    await client.end();
    return { success: false, error: error.message, detail: error.detail };
  }
}

/**
 * Execute a migration file
 */
async function migrate(filepath) {
  try {
    const sql = readFileSync(filepath, 'utf-8');
    console.log(`\n📄 Applying migration: ${filepath}`);
    console.log('━'.repeat(70));

    const result = await query(sql);

    if (result.success) {
      console.log('✅ Migration applied successfully');
      if (result.rowCount !== undefined) {
        console.log(`   Rows affected: ${result.rowCount}`);
      }
      return result;
    } else {
      console.error('❌ Migration failed');
      console.error(`   Error: ${result.error}`);
      if (result.detail) console.error(`   Detail: ${result.detail}`);
      return result;
    }
  } catch (error) {
    console.error('❌ Failed to read migration file:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Pretty print query results as a table
 */
function printTable(rows) {
  if (!rows || rows.length === 0) {
    console.log('(No rows returned)');
    return;
  }
  console.table(rows);
}

// CLI interface
const args = process.argv.slice(2);
const command = args[0];

if (command === 'migrate' && args[1]) {
  migrate(args[1]).then(result => {
    process.exit(result.success ? 0 : 1);
  });
} else if (command === 'query') {
  const sql = args.slice(1).join(' ');
  query(sql).then(result => {
    if (result.success) {
      printTable(result.rows);
      console.log(`\n✅ Query executed (${result.rowCount || result.rows.length} rows)`);
      process.exit(0);
    } else {
      console.error('❌ Query failed:', result.error);
      process.exit(1);
    }
  });
} else {
  console.log(`
Direct PostgreSQL Query Tool

Usage:
  node scripts/db-query.mjs migrate <migration-file>
  node scripts/db-query.mjs query <sql-query>

Examples:
  node scripts/db-query.mjs migrate supabase/migrations/20251227003000_fix_duplicate_rls_policies.sql
  node scripts/db-query.mjs query "SELECT policyname, cmd FROM pg_policies WHERE tablename = 'agent_profiles'"
  `);
  process.exit(1);
}

export { query, migrate };
