import type { FormEvent } from 'react';
import { changePasswordSchema, ROLE_LABELS } from '@ph/shared';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useZodForm } from '../../lib/useZodForm';
import { useState } from 'react';

export function AccountPage() {
  useDocumentTitle('My account');
  const { user } = useAuth();
  const toast = useToast();
  const form = useZodForm(changePasswordSchema, { currentPassword: '', newPassword: '' });
  const [pending, setPending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const data = form.validate();
    if (!data) return;
    setPending(true);
    try {
      await api('/auth/change-password', { method: 'POST', body: data });
      form.setValues({ currentPassword: '', newPassword: '' });
      toast('Password changed. Other devices were signed out.');
    } catch (err) {
      form.applyServerError(err);
      toast((err as Error).message, 'error');
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <AdminHeader title="My account" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <h2 className="text-base font-extrabold">Profile</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-bold text-muted">Name</dt>
              <dd className="font-semibold text-ink">{user?.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-muted">Email</dt>
              <dd className="font-semibold text-ink">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-muted">Role</dt>
              <dd className="font-semibold text-ink">{user ? ROLE_LABELS[user.role] : ''}</dd>
            </div>
          </dl>
          <p className="mt-5 text-xs text-muted">To change your name, email or role, ask an administrator.</p>
        </section>
        <form onSubmit={submit} noValidate className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <h2 className="text-base font-extrabold">Change password</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Current password" error={form.errors.currentPassword}>
              {(p) => (
                <Input
                  {...p}
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={form.values.currentPassword}
                  onChange={(e) => form.set('currentPassword', e.target.value)}
                />
              )}
            </Field>
            <Field label="New password" error={form.errors.newPassword} hint="At least 10 characters with a letter and a number.">
              {(p) => (
                <Input
                  {...p}
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={form.values.newPassword}
                  onChange={(e) => form.set('newPassword', e.target.value)}
                />
              )}
            </Field>
          </div>
          <Button type="submit" className="mt-5" loading={pending}>
            Update password
          </Button>
        </form>
      </div>
    </>
  );
}
