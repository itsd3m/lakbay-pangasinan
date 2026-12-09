import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, pool } from './client';

/**
 * Applies pending SQL migrations from apps/api/drizzle. Safe to run repeatedly:
 * already-applied migrations are skipped. Never edits or drops data on its own.
 */
export async function runMigrations() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  // Works from src/db (tsx) and from dist (built): both resolve to apps/api/drizzle.
  const candidates = [path.resolve(here, '../../drizzle'), path.resolve(here, '../drizzle')];
  const { existsSync } = await import('node:fs');
  const migrationsFolder = candidates.find((p) => existsSync(path.join(p, 'meta', '_journal.json')));
  if (!migrationsFolder) throw new Error(`Migrations folder not found (looked in ${candidates.join(', ')})`);
  await migrate(db, { migrationsFolder });
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  runMigrations()
    .then(() => {
      console.log('Database migrations are up to date.');
      return pool.end();
    })
    .catch(async (err) => {
      console.error('Migration failed:', err);
      await pool.end();
      process.exit(1);
    });
}
