import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app, createStaff, PASSWORD, resetDb, signIn } from './helpers';

beforeEach(resetDb);

describe('staff sign-in', () => {
  it('rejects a wrong password and an unknown email with the same message', async () => {
    await createStaff('EDITOR');
    const wrong = await request(app).post('/api/auth/login').send({ email: 'editor@test.local', password: 'nope-nope-1' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'ghost@test.local', password: PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  it('sets an httpOnly session cookie and never returns the password hash', async () => {
    await createStaff('ADMIN');
    const res = await request(app).post('/api/auth/login').send({ email: 'ADMIN@test.local', password: PASSWORD });
    expect(res.status).toBe(200);
    const cookie = String(res.headers['set-cookie']);
    expect(cookie).toMatch(/ph_session=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|\$2[aby]\$/);
    expect(res.body.data.user.role).toBe('ADMIN');
  });

  it('accepts the token as a Bearer header too', async () => {
    await createStaff('ADMIN');
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.local', password: PASSWORD });
    const token = /ph_session=([^;]+)/.exec(String(res.headers['set-cookie']))![1];
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
  });

  it('ends the session on logout', async () => {
    await createStaff('EDITOR');
    const agent = await signIn('editor@test.local');
    expect((await agent.get('/api/auth/me')).status).toBe(200);
    expect((await agent.post('/api/auth/logout')).status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('blocks deactivated accounts', async () => {
    const admin = await createStaff('ADMIN');
    const editor = await createStaff('EDITOR');
    const editorAgent = await signIn(editor.email);
    const adminAgent = await signIn(admin.email);

    expect((await adminAgent.patch(`/api/admin/staff/${editor.id}`).send({ isActive: false })).status).toBe(200);
    // Existing session is revoked, and new sign-ins are refused.
    expect((await editorAgent.get('/api/auth/me')).status).toBe(401);
    const again = await request(app).post('/api/auth/login').send({ email: editor.email, password: PASSWORD });
    expect(again.status).toBe(401);
  });
});

describe('change password', () => {
  it('requires the current password and signs out other devices', async () => {
    await createStaff('EDITOR');
    const laptop = await signIn('editor@test.local');
    const phone = await signIn('editor@test.local');

    const bad = await laptop.post('/api/auth/change-password').send({ currentPassword: 'wrong', newPassword: 'new-password-42' });
    expect(bad.status).toBe(400);

    const weak = await laptop.post('/api/auth/change-password').send({ currentPassword: PASSWORD, newPassword: 'short' });
    expect(weak.status).toBe(422);

    const ok = await laptop.post('/api/auth/change-password').send({ currentPassword: PASSWORD, newPassword: 'new-password-42' });
    expect(ok.status).toBe(204);
    expect((await laptop.get('/api/auth/me')).status).toBe(200);
    expect((await phone.get('/api/auth/me')).status).toBe(401);

    const login = await request(app).post('/api/auth/login').send({ email: 'editor@test.local', password: 'new-password-42' });
    expect(login.status).toBe(200);
  });
});
