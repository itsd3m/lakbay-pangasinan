import { useState, type FormEvent } from 'react';
import { KeyRound, UserPlus, Users } from 'lucide-react';
import { Navigate } from 'react-router';
import {
  formatDateTime,
  passwordSchema,
  ROLE_LABELS,
  STAFF_ROLES,
  staffCreateSchema,
  type StaffRole,
  type StaffUser,
} from '@ph/shared';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Button } from '../../components/ui/Button';
import { Field, Input, Select } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { useAuth } from '../../lib/auth';
import { cn } from '../../lib/cn';
import { useCreateStaff, useStaff, useUpdateStaff } from '../../lib/queries';
import { useToast } from '../../lib/toast';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useZodForm } from '../../lib/useZodForm';

function AddStaffDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateStaff();
  const toast = useToast();
  const form = useZodForm(staffCreateSchema, { name: '', email: '', role: 'EDITOR' as StaffRole, password: '' });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const data = form.validate();
    if (!data) return;
    try {
      const user = await create.mutateAsync(data);
      toast(`Account created for ${user.name}. Share the password with them privately.`);
      form.setValues({ name: '', email: '', role: 'EDITOR', password: '' });
      onClose();
    } catch (err) {
      form.applyServerError(err);
      toast((err as Error).message, 'error');
    }
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="add-staff-title">
      <form onSubmit={submit} noValidate className="p-6">
        <h2 id="add-staff-title" className="text-xl font-extrabold">
          Add a staff member
        </h2>
        <p className="mt-1 text-sm text-body">They can change this password after signing in.</p>
        <div className="mt-6 grid gap-4">
          <Field label="Full name" error={form.errors.name}>
            {(p) => <Input {...p} name="name" value={form.values.name} onChange={(e) => form.set('name', e.target.value)} />}
          </Field>
          <Field label="Email" error={form.errors.email}>
            {(p) => <Input {...p} name="email" type="email" value={form.values.email} onChange={(e) => form.set('email', e.target.value)} />}
          </Field>
          <Field label="Role" error={form.errors.role} hint="Editors manage sites and inquiries. Administrators can also manage staff.">
            {(p) => (
              <Select {...p} name="role" value={form.values.role} onChange={(e) => form.set('role', e.target.value as StaffRole)}>
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Temporary password" error={form.errors.password} hint="At least 10 characters with a letter and a number.">
            {(p) => (
              <Input {...p} name="password" type="text" autoComplete="new-password" value={form.values.password} onChange={(e) => form.set('password', e.target.value)} />
            )}
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Create account
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPasswordDialog({ user, onClose }: { user: StaffUser | null; onClose: () => void }) {
  const update = useUpdateStaff();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  return (
    <Modal open={!!user} onClose={onClose} labelledBy="reset-title" className="sm:max-w-md">
      {user && (
        <form
          noValidate
          className="p-6"
          onSubmit={async (e) => {
            e.preventDefault();
            const check = passwordSchema.safeParse(password);
            if (!check.success) return setError(check.error.issues[0]?.message);
            try {
              await update.mutateAsync({ id: user.id, password });
              toast(`Password reset for ${user.name}. They were signed out everywhere.`);
              setPassword('');
              onClose();
            } catch (err) {
              setError((err as Error).message);
            }
          }}
        >
          <h2 id="reset-title" className="text-xl font-extrabold">
            Reset password
          </h2>
          <p className="mt-1 text-sm text-body">Set a new temporary password for {user.name}.</p>
          <Field label="New password" error={error} className="mt-5">
            {(p) => (
              <Input
                {...p}
                type="text"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(undefined);
                }}
              />
            )}
          </Field>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={update.isPending}>
              Reset password
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export function StaffPage() {
  useDocumentTitle('Staff');
  const { user: me } = useAuth();
  const { data, isPending, isError, error, refetch } = useStaff();
  const update = useUpdateStaff();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState<StaffUser | null>(null);

  if (me && me.role !== 'ADMIN') return <Navigate to="/admin" replace />;

  const patch = async (u: StaffUser, body: { role?: StaffRole; isActive?: boolean }, message: string) => {
    try {
      await update.mutateAsync({ id: u.id, ...body });
      toast(message);
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  };

  return (
    <>
      <AdminHeader
        title="Staff"
        description="People who can sign in to this dashboard."
        actions={
          <Button onClick={() => setAdding(true)} icon={<UserPlus className="size-4" aria-hidden />}>
            Add staff member
          </Button>
        }
      />
      {isPending && <Skeleton className="h-60 rounded-2xl" />}
      {isError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && data.length === 0 && <EmptyState icon={<Users className="size-6" />} title="No staff yet" />}
      {data && data.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3">Name</th>
                  <th scope="col" className="px-3 py-3">Role</th>
                  <th scope="col" className="px-3 py-3">Status</th>
                  <th scope="col" className="px-3 py-3">Last sign-in</th>
                  <th scope="col" className="px-5 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.map((u) => {
                  const self = u.id === me?.id;
                  return (
                    <tr key={u.id} className={cn(!u.isActive && 'opacity-60')}>
                      <td className="px-5 py-3">
                        <p className="font-bold text-ink">
                          {u.name} {self && <span className="ml-1 rounded-full bg-brand-tint px-2 py-0.5 text-[11px] text-brand">You</span>}
                        </p>
                        <p className="text-xs text-muted">{u.email}</p>
                      </td>
                      <td className="px-3 py-3">
                        <Select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          disabled={self}
                          className="h-9 w-40 text-sm"
                          onChange={(e) => patch(u, { role: e.target.value as StaffRole }, `${u.name} is now ${ROLE_LABELS[e.target.value as StaffRole]}.`)}
                        >
                          {STAFF_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-bold', u.isActive ? 'bg-success-soft text-success' : 'bg-line text-body')}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-body">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never'}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setResetting(u)} icon={<KeyRound className="size-4" aria-hidden />}>
                            Reset password
                          </Button>
                          {!self && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                patch(u, { isActive: !u.isActive }, u.isActive ? `${u.name} was deactivated and signed out.` : `${u.name} can sign in again.`)
                              }
                            >
                              {u.isActive ? 'Deactivate' : 'Reactivate'}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <AddStaffDialog open={adding} onClose={() => setAdding(false)} />
      <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />
    </>
  );
}
