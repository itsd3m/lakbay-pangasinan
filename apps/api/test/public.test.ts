import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/db/client';
import { inquirySites } from '../src/db/schema';
import { app, insertSite, resetDb } from './helpers';

beforeEach(resetDb);

describe('GET /api/health', () => {
  it('reports the database as reachable', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'ok' });
  });
});

describe('GET /api/sites', () => {
  beforeEach(async () => {
    await insertSite({ isFeatured: true, sortOrder: 1 });
    await insertSite({ slug: 'manaoag', name: 'Manaoag Church', town: 'Manaoag', category: 'RELIGIOUS', sortOrder: 2 });
    await insertSite({ slug: 'draft-site', name: 'Draft Place', isPublished: false });
  });

  it('lists only published sites, in display order', async () => {
    const res = await request(app).get('/api/sites');
    expect(res.status).toBe(200);
    expect(res.body.data.map((s: { slug: string }) => s.slug)).toEqual(['hundred-islands', 'manaoag']);
  });

  it('filters by category, featured, search text and slugs', async () => {
    const byCat = await request(app).get('/api/sites?category=RELIGIOUS');
    expect(byCat.body.data).toHaveLength(1);
    expect(byCat.body.data[0].slug).toBe('manaoag');

    const featured = await request(app).get('/api/sites?featured=true');
    expect(featured.body.data.map((s: { slug: string }) => s.slug)).toEqual(['hundred-islands']);

    const search = await request(app).get('/api/sites?q=alaminos');
    expect(search.body.data.map((s: { slug: string }) => s.slug)).toEqual(['hundred-islands']);

    const bySlugs = await request(app).get('/api/sites?slugs=manaoag,draft-site');
    expect(bySlugs.body.data.map((s: { slug: string }) => s.slug)).toEqual(['manaoag']);
  });

  it('treats % and _ in searches literally', async () => {
    const res = await request(app).get('/api/sites?q=%25');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });

  it('rejects an unknown category with 400', async () => {
    const res = await request(app).get('/api/sites?category=BEACH');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});

describe('GET /api/sites/:slug', () => {
  it('returns a published site and hides drafts', async () => {
    await insertSite();
    await insertSite({ slug: 'secret', name: 'Secret', isPublished: false });
    expect((await request(app).get('/api/sites/hundred-islands')).body.data.name).toBe('Hundred Islands');
    expect((await request(app).get('/api/sites/secret')).status).toBe(404);
    expect((await request(app).get('/api/sites/NOT_A_SLUG')).status).toBe(404);
  });
});

describe('POST /api/inquiries', () => {
  const valid = {
    name: 'Ana Reyes',
    email: 'Ana@Example.com',
    groupSize: 4,
    visitDate: '2026-12-27',
    message: 'Hello! We would like to visit the islands with our family.',
  };

  it('stores an inquiry and links the chosen published sites', async () => {
    const site = await insertSite();
    await insertSite({ slug: 'draft', name: 'Draft', isPublished: false });
    const res = await request(app)
      .post('/api/inquiries')
      .send({ ...valid, siteSlugs: ['hundred-islands', 'draft', 'does-not-exist'] });
    expect(res.status).toBe(201);
    const links = await db.select().from(inquirySites);
    expect(links).toEqual([{ inquiryId: res.body.data.id, siteId: site.id }]);
  });

  it('returns field errors for invalid input', async () => {
    const res = await request(app).post('/api/inquiries').send({ name: 'A', email: 'nope', groupSize: 0, message: 'hi' });
    expect(res.status).toBe(422);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['email', 'groupSize', 'message', 'name']);
  });

  it('rejects bots that fill the honeypot field', async () => {
    const res = await request(app).post('/api/inquiries').send({ ...valid, website: 'http://spam.example' });
    expect(res.status).toBe(422);
  });

  it('rejects malformed JSON with a clear error', async () => {
    const res = await request(app).post('/api/inquiries').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_JSON');
  });
});

describe('unknown routes', () => {
  it('return a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('origin check', () => {
  it('blocks writes from websites that are not allowed', async () => {
    const res = await request(app).post('/api/inquiries').set('Origin', 'https://evil.example').send({});
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('BAD_ORIGIN');
    const ok = await request(app).post('/api/inquiries').set('Origin', 'http://localhost:5173').send({});
    expect(ok.status).toBe(422);
  });
});
