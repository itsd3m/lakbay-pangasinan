import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { loginSchema } from '@ph/shared';
import { DisplayHeading, Logo } from '../../components/brand/Brand';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useAuth } from '../../lib/auth';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useZodForm } from '../../lib/useZodForm';

export function LoginPage() {
  useDocumentTitle('Staff sign in');
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/admin';
  const form = useZodForm(loginSchema, { email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const data = form.validate();
    if (!data) return;
    setPending(true);
    try {
      await signIn(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page-wash flex min-h-dvh flex-col">
      <div className="container-page flex h-[68px] items-center justify-between">
        <Logo />
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-body hover:text-brand">
          <ArrowLeft className="size-4" aria-hidden /> Public site
        </Link>
      </div>
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <p className="eyebrow">Staff dashboard</p>
          <DisplayHeading lead="Welcome" accent="back." className="mt-3 text-5xl" />
          <p className="mt-3 text-body">Sign in to manage heritage sites, photos and visitor inquiries.</p>
          <form onSubmit={submit} noValidate className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            <Field label="Email" error={form.errors.email}>
              {(p) => (
                <Input
                  {...p}
                  name="email"
                  type="email"
                  autoComplete="username"
                  autoFocus
                  value={form.values.email}
                  onChange={(e) => form.set('email', e.target.value)}
                />
              )}
            </Field>
            <Field label="Password" error={form.errors.password}>
              {(p) => (
                <Input
                  {...p}
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={form.values.password}
                  onChange={(e) => form.set('password', e.target.value)}
                />
              )}
            </Field>
            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" loading={pending}>
              Sign in
            </Button>
          </form>
          <p className="mt-5 text-center text-xs text-muted">
            Staff accounts are created by an administrator. Forgot your password? Ask an administrator to reset it.
          </p>
        </div>
      </main>
    </div>
  );
}
