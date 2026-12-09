import pg from 'pg';
import { loadEnv } from 'vite';

/**
 * Prepares the test database once per run: creates it if missing, then applies migrations.
 * Uses TEST_DATABASE_URL — never the development database, because tests wipe tables.
 */
export default async function setup() {
  Object.assign(process.env, loadEnv('test', process.cwd(), ''), { NODE_ENV: 'test' });
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error('Set TEST_DATABASE_URL in apps/api/.env (see .env.example). Tests wipe that database.');
  }
  if (url === process.env.DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must point to a different database than DATABASE_URL.');
  }

  const target = new URL(url);
  const dbName = decodeURIComponent(target.pathname.slice(1));
  const admin = new URL(url);
  admin.pathname = '/postgres';
  const client = new pg.Client({ connectionString: admin.toString() });
  await client.connect();
  const exists = await client.query('select 1 from pg_database where datname = $1', [dbName]);
  if (exists.rowCount === 0) await client.query(`create database "${dbName.replace(/"/g, '""')}"`);
  await client.end();

  const { runMigrations } = await import('../src/db/migrate');
  const { pool } = await import('../src/db/client');
  await runMigrations();
  await pool.end();
}
