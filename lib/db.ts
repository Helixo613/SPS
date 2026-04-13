import { neon } from '@neondatabase/serverless';

/**
 * Module-level Neon SQL connection.
 * IMPORTANT: Never move this inside a request handler — it must be
 * initialized once and reused across warm serverless invocations.
 * Uses HTTP transport (not WebSocket) — safe for all Vercel regions.
 */
const sql = neon(process.env.DATABASE_URL!);

export { sql };

/**
 * DATABASE SCHEMA (run once in Neon SQL console):
 *
 * CREATE TABLE IF NOT EXISTS users (
 *   id SERIAL PRIMARY KEY,
 *   email TEXT UNIQUE NOT NULL,
 *   password_hash TEXT NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT NOW()
 * );
 */
