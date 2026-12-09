import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app, createStaff, insertSite, resetDb, signIn, validSite } from './helpers';

beforeEach(resetDb);

describe('authorization', () => {
  it('requires sign-in for every admin endpoint', async () => {
    for (const [method, url] of [
      ['get', '/api/admin/stats'],
      ['get', '/api/admin/sites'],
      ['post', '/api/admin/sites'],
      ['get', '/api/admin/inquiries'],
      ['get', '/api/admin/staff'],
      ['post', '/api/admin/uploads'],
    ] as const) {
      const res = await request(app)[method](url);
      expect(res.status, `${method} ${url}`).toBe(401);
    }
  });

  it('lets editors manage content but not staff or inquiry deletion', async () => {
    await createStaff('EDITOR');
    const editor = await signIn('editor@test.local');
    expect((await editor.get('/api/admin/sites')).status).toBe(200);
    expect((await editor.get('/api/admin/staff')).status).toBe(403);
    expect((await editor.post('/api/admin/staff').send({})).status).toBe(403);
    expect((await editor.delete('/api/admin/inquiries/00000000-0000-4000-8000-000000000000')).status).toBe(403);
  });
});

describe('heritage site management', () => {
  it('creates, reads, updates and deletes a site', async () => {
    await createStaff('EDITOR');
    const editor = await signIn('editor@test.local');

    const created = await editor.post('/api/admin/sites').send(validSite);
    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe('cape-bolinao-lighthouse');
    const id = created.body.data.id;

    // Visible to the public API (published by default).
    expect((await request(app).get('/api/sites/cape-bolinao-lighthouse')).status).toBe(200);

    const updated = await editor.patch(`/api/admin/sites/${id}`).send({ isPublished: false, tips: ['Bring a jacket'] });
    expect(updated.status).toBe(200);
    expect(updated.body.data.isPublished).toBe(false);
    expect(updated.body.data.tips).toEqual(['Bring a jacket']);
    // A partial update must not reset other fields to their defaults.
    expect(updated.body.data.tags).toEqual(['Landmark']);
    expect((await request(app).get('/api/sites/cape-bolinao-lighthouse')).status).toBe(404);

    const featureOnly = await editor.patch(`/api/admin/sites/${id}`).send({ isFeatured: true });
    expect(featureOnly.body.data.isPublished).toBe(false);

    expect((await editor.delete(`/api/admin/sites/${id}`)).status).toBe(204);
    expect((await editor.get(`/api/admin/sites/${id}`)).status).toBe(404);
  });

  it('rejects duplicate slugs and invalid data', async () => {
    await createStaff('ADMIN');
    const admin = await signIn('admin@test.local');
    await insertSite({ slug: 'cape-bolinao-lighthouse' });

    const dup = await admin.post('/api/admin/sites').send(validSite);
    expect(dup.status).toBe(409);
    expect(dup.body.error.fields.slug).toBeDefined();

    const bad = await admin.post('/api/admin/sites').send({ ...validSite, slug: 'ok-slug', category: 'BEACH', latitude: 200 });
    expect(bad.status).toBe(422);
    expect(bad.body.error.fields).toHaveProperty('category');
    expect(bad.body.error.fields).toHaveProperty('latitude');

    expect((await admin.get('/api/admin/sites/not-a-uuid')).status).toBe(404);
  });

  it('lists drafts for staff and filters by status', async () => {
    await createStaff('EDITOR');
    const editor = await signIn('editor@test.local');
    await insertSite();
    await insertSite({ slug: 'draft', name: 'Draft', isPublished: false });
    expect((await editor.get('/api/admin/sites')).body.data).toHaveLength(2);
    expect((await editor.get('/api/admin/sites?status=draft')).body.data.map((s: { slug: string }) => s.slug)).toEqual(['draft']);
  });
});

describe('inquiry management', () => {
  it('lets staff update status and notes, and admins delete', async () => {
    await createStaff('ADMIN');
    await createStaff('EDITOR');
    await insertSite();
    const sent = await request(app).post('/api/inquiries').send({
      name: 'Ana Reyes',
      email: 'ana@example.com',
      groupSize: 2,
      message: 'Is the island tour available on Sunday?',
      siteSlugs: ['hundred-islands'],
    });
    const id = sent.body.data.id;

    const editor = await signIn('editor@test.local');
    const list = await editor.get('/api/admin/inquiries?status=NEW');
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].sites[0].slug).toBe('hundred-islands');

    const upd = await editor.patch(`/api/admin/inquiries/${id}`).send({ status: 'RESOLVED', adminNotes: 'Replied by email.' });
    expect(upd.status).toBe(200);
    expect(upd.body.data).toMatchObject({ status: 'RESOLVED', adminNotes: 'Replied by email.', handledBy: { name: 'EDITOR Tester' } });

    const stats = await editor.get('/api/admin/stats');
    expect(stats.body.data.inquiries).toMatchObject({ new: 0, resolved: 1, total: 1 });
    expect(stats.body.data.sites.published).toBe(1);

    const admin = await signIn('admin@test.local');
    expect((await admin.delete(`/api/admin/inquiries/${id}`)).status).toBe(204);
    expect((await admin.get(`/api/admin/inquiries/${id}`)).status).toBe(404);
  });
});

describe('staff management', () => {
  it('creates accounts and protects the last administrator', async () => {
    const admin = await createStaff('ADMIN');
    const agent = await signIn(admin.email);

    const created = await agent
      .post('/api/admin/staff')
      .send({ name: 'New Editor', email: 'New@Test.local', role: 'EDITOR', password: 'welcome-2026' });
    expect(created.status).toBe(201);
    expect(created.body.data.email).toBe('new@test.local');
    expect(created.body.data).not.toHaveProperty('passwordHash');

    const dup = await agent
      .post('/api/admin/staff')
      .send({ name: 'Again', email: 'new@test.local', role: 'EDITOR', password: 'welcome-2026' });
    expect(dup.status).toBe(409);

    // Cannot demote or deactivate yourself.
    expect((await agent.patch(`/api/admin/staff/${admin.id}`).send({ role: 'EDITOR' })).status).toBe(400);
    expect((await agent.patch(`/api/admin/staff/${admin.id}`).send({ isActive: false })).status).toBe(400);

    // The new account can sign in with the password the admin set.
    const login = await request(app).post('/api/auth/login').send({ email: 'new@test.local', password: 'welcome-2026' });
    expect(login.status).toBe(200);
  });
});

describe('photo uploads', () => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );

  it('stores a real image and serves it', async () => {
    await createStaff('EDITOR');
    const editor = await signIn('editor@test.local');
    const res = await editor.post('/api/admin/uploads').attach('image', png, { filename: 'tiny.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/^\/uploads\/[0-9a-f-]+\.png$/);
    const served = await request(app).get(res.body.data.url);
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/png');
    expect(Buffer.compare(served.body as Buffer, png)).toBe(0);
    // Unknown photos are a JSON 404, not a crash.
    expect((await request(app).get('/uploads/00000000-0000-4000-8000-000000000000.png')).status).toBe(404);
  });

  it('rejects files that only pretend to be images', async () => {
    await createStaff('EDITOR');
    const editor = await signIn('editor@test.local');
    const res = await editor
      .post('/api/admin/uploads')
      .attach('image', Buffer.from('<script>alert(1)</script>'), { filename: 'x.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(400);
    const pdf = await editor
      .post('/api/admin/uploads')
      .attach('image', Buffer.from('%PDF-1.4'), { filename: 'x.pdf', contentType: 'application/pdf' });
    expect(pdf.status).toBe(400);
  });
});
