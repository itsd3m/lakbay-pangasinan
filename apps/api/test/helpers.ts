import { sql } from 'drizzle-orm';
import request from 'supertest';
import { createApp } from '../src/app';
import { db } from '../src/db/client';
import { sites, users } from '../src/db/schema';
import { hashPassword } from '../src/lib/password';

export const app = createApp();

export async function resetDb() {
  await db.execute(sql`truncate table images, inquiry_sites, inquiries, sessions, sites, users restart identity cascade`);
}

export const PASSWORD = 'heritage-2026';

export async function createStaff(role: 'ADMIN' | 'EDITOR', email = `${role.toLowerCase()}@test.local`) {
  const [row] = await db
    .insert(users)
    .values({ name: `${role} Tester`, email, role, passwordHash: await hashPassword(PASSWORD) })
    .returning();
  return row!;
}

/** Signs in and returns a supertest agent that keeps the session cookie. */
export async function signIn(email: string, password = PASSWORD) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`Sign-in failed: ${res.status} ${JSON.stringify(res.body)}`);
  return agent;
}

export async function insertSite(overrides: Partial<typeof sites.$inferInsert> = {}) {
  const [row] = await db
    .insert(sites)
    .values({
      slug: 'hundred-islands',
      name: 'Hundred Islands',
      town: 'Alaminos City',
      category: 'NATURAL',
      summary: 'Islands in Lingayen Gulf.',
      story: 'A long story about the islands of Lingayen Gulf.',
      ...overrides,
    })
    .returning();
  return row!;
}

export const validSite = {
  name: 'Cape Bolinao Lighthouse',
  town: 'Bolinao',
  category: 'HISTORICAL',
  tags: ['Landmark'],
  summary: 'A historic lighthouse on the coast.',
  story: 'Built in 1905 and first lit in 1906 on the western tip of Pangasinan.',
};
