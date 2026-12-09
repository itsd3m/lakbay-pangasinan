import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, ExternalLink, ImagePlus, Trash2 } from 'lucide-react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router';
import {
  ALLOWED_IMAGE_TYPES,
  CATEGORY_LABELS,
  fieldErrors,
  LIMITS,
  SITE_CATEGORIES,
  siteInputSchema,
  slugify,
  type Site,
  type SiteCategory,
} from '@ph/shared';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { SiteImage } from '../../components/site/SiteParts';
import { Button } from '../../components/ui/Button';
import { Checkbox, Field, Input, Select, Textarea } from '../../components/ui/Field';
import { PageLoader } from '../../components/ui/Spinner';
import { ErrorState } from '../../components/ui/States';
import { ApiError } from '../../lib/api';
import { useAdminSite, useDeleteSite, useSaveSite, useUploadImage } from '../../lib/queries';
import { useToast } from '../../lib/toast';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { focusFirstError } from '../../lib/useZodForm';
import { ConfirmDialog } from './SitesListPage';

interface FormState {
  name: string;
  slug: string;
  town: string;
  category: SiteCategory | '';
  tags: string;
  summary: string;
  story: string;
  imageUrl: string;
  imageAlt: string;
  imageCredit: string;
  imageCreditUrl: string;
  address: string;
  latitude: string;
  longitude: string;
  gettingThere: string;
  openingHours: string;
  entranceFee: string;
  bestTimeToVisit: string;
  tips: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: string;
}

const EMPTY: FormState = {
  name: '',
  slug: '',
  town: '',
  category: '',
  tags: '',
  summary: '',
  story: '',
  imageUrl: '',
  imageAlt: '',
  imageCredit: '',
  imageCreditUrl: '',
  address: '',
  latitude: '',
  longitude: '',
  gettingThere: '',
  openingHours: '',
  entranceFee: '',
  bestTimeToVisit: '',
  tips: '',
  isPublished: true,
  isFeatured: false,
  sortOrder: '0',
};

function fromSite(s: Site): FormState {
  return {
    name: s.name,
    slug: s.slug,
    town: s.town,
    category: s.category,
    tags: s.tags.join(', '),
    summary: s.summary,
    story: s.story,
    imageUrl: s.imageUrl ?? '',
    imageAlt: s.imageAlt ?? '',
    imageCredit: s.imageCredit ?? '',
    imageCreditUrl: s.imageCreditUrl ?? '',
    address: s.address ?? '',
    latitude: s.latitude?.toString() ?? '',
    longitude: s.longitude?.toString() ?? '',
    gettingThere: s.gettingThere ?? '',
    openingHours: s.openingHours ?? '',
    entranceFee: s.entranceFee ?? '',
    bestTimeToVisit: s.bestTimeToVisit ?? '',
    tips: s.tips.join('\n'),
    isPublished: s.isPublished,
    isFeatured: s.isFeatured,
    sortOrder: String(s.sortOrder),
  };
}

const num = (v: string) => (v.trim() === '' ? null : Number(v));

function toPayload(f: FormState) {
  return {
    ...f,
    category: f.category || undefined,
    slug: f.slug.trim() || undefined,
    tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
    tips: f.tips.split('\n').map((t) => t.trim()).filter(Boolean),
    latitude: num(f.latitude),
    longitude: num(f.longitude),
    sortOrder: f.sortOrder.trim() === '' ? 0 : Number(f.sortOrder),
  };
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-b border-line py-8 first:pt-0 last:border-0 lg:grid-cols-[240px_1fr]">
      <div>
        <h2 className="text-base font-extrabold">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      <div className="grid gap-5">{children}</div>
    </section>
  );
}

export function SiteEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const existing = useAdminSite(isNew ? undefined : id);
  useDocumentTitle(isNew ? 'New heritage site' : (existing.data?.name ?? 'Edit site'));

  if (!isNew && existing.isPending) return <PageLoader />;
  if (!isNew && existing.isError) return <ErrorState message={existing.error.message} onRetry={() => existing.refetch()} />;
  return <SiteForm key={existing.data?.updatedAt ?? 'new'} site={isNew ? undefined : existing.data} />;
}

function SiteForm({ site }: { site?: Site }) {
  const navigate = useNavigate();
  const toast = useToast();
  const save = useSaveSite(site?.id);
  const upload = useUploadImage();
  const del = useDeleteSite();
  const [values, setValues] = useState<FormState>(site ? fromSite(site) : EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!site);
  const fileInput = useRef<HTMLInputElement>(null);

  // Warn before leaving with unsaved changes (in-app navigation and tab close).
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [dirty]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setDirty(true);
    setValues((v) => {
      const next = { ...v, [key]: value };
      if (key === 'name' && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _r, ...rest } = e;
      return rest;
    });
  };

  const text = (key: keyof FormState) => ({
    name: key,
    value: values[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value as never),
  });

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setErrors((e) => ({ ...e, imageUrl: 'Choose a JPG, PNG or WebP photo.' }));
      return;
    }
    if (file.size > LIMITS.maxUploadBytes) {
      setErrors((e) => ({ ...e, imageUrl: 'That photo is larger than 5 MB.' }));
      return;
    }
    try {
      const url = await upload.mutateAsync(file);
      set('imageUrl', url);
      if (!values.imageCredit) set('imageCredit', 'Photo: Lakbay Pangasinan');
      toast('Photo uploaded. Save to apply it.');
    } catch (err) {
      setErrors((e) => ({ ...e, imageUrl: (err as Error).message }));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = siteInputSchema.safeParse(toPayload(values));
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      focusFirstError(errs);
      toast('Please fix the highlighted fields.', 'error');
      return;
    }
    try {
      const saved = await save.mutateAsync(parsed.data);
      setDirty(false);
      toast(site ? 'Changes saved.' : `${saved.name} was added.`);
      if (!site) {
        // Let the blocker see the cleared dirty flag before navigating.
        setTimeout(() => navigate(`/admin/sites/${saved.id}`, { replace: true }), 0);
      }
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors(err.fields);
        focusFirstError(err.fields);
      }
      toast((err as Error).message, 'error');
    }
  };

  const preview = {
    name: values.name || 'New site',
    category: (values.category || 'HISTORICAL') as SiteCategory,
    imageUrl: values.imageUrl || null,
    imageAlt: values.imageAlt || null,
  };

  return (
    <form onSubmit={submit} noValidate>
      <Link to="/admin/sites" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-body hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden /> All heritage sites
      </Link>
      <AdminHeader
        title={site ? site.name : 'New heritage site'}
        description={site ? `Last updated ${new Date(site.updatedAt).toLocaleString()}` : 'Fill in the details visitors will see.'}
        actions={
          <>
            {site?.isPublished && (
              <a
                href={`/sites/${site.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-[10px] px-4 text-sm font-bold text-body hover:bg-brand-tint hover:text-brand"
              >
                <ExternalLink className="size-4" aria-hidden /> View live
              </a>
            )}
            <Button type="submit" loading={save.isPending}>
              {site ? 'Save changes' : 'Create site'}
            </Button>
          </>
        }
      />

      <div className="rounded-2xl border border-line bg-white px-5 py-8 shadow-card sm:px-8">
        <Section title="Basics" description="Name, location and how the site is grouped.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" error={errors.name}>
              {(p) => <Input {...p} {...text('name')} />}
            </Field>
            <Field label="Town or city" error={errors.town} hint="e.g. Alaminos City or Patar, Bolinao">
              {(p) => <Input {...p} {...text('town')} />}
            </Field>
            <Field label="Category" error={errors.category} hint="Used by the category filters on web and mobile.">
              {(p) => (
                <Select {...p} name="category" value={values.category} onChange={(e) => set('category', e.target.value as SiteCategory)}>
                  <option value="">Choose a category…</option>
                  {SITE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Tags" optional error={errors.tags} hint={`Comma-separated, up to ${LIMITS.maxTags}. Shown on photo badges, e.g. Nature, Heritage`}>
              {(p) => <Input {...p} {...text('tags')} />}
            </Field>
            <Field label="Web address" error={errors.slug} hint={`/sites/${values.slug || 'your-site-name'}`} className="sm:col-span-2">
              {(p) => (
                <Input
                  {...p}
                  name="slug"
                  value={values.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug', e.target.value.toLowerCase());
                  }}
                />
              )}
            </Field>
          </div>
        </Section>

        <Section title="Story" description="The summary shows on cards; the story opens in “View Story” and the visitor guide.">
          <Field label="Summary" error={errors.summary} hint={`${values.summary.length}/240 characters`}>
            {(p) => <Textarea {...p} {...text('summary')} rows={3} maxLength={240} className="min-h-0" />}
          </Field>
          <Field label="Story" error={errors.story} hint="Separate paragraphs with a blank line.">
            {(p) => <Textarea {...p} {...text('story')} rows={9} />}
          </Field>
        </Section>

        <Section title="Photo" description="Use a landscape photo at least 1200 px wide. Always credit the photographer.">
          <div className="grid gap-5 sm:grid-cols-[220px_1fr] sm:items-start">
            <div>
              <SiteImage site={preview} className="aspect-[4/3] w-full rounded-xl border border-line" />
              <div className="mt-3 flex gap-2">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() => fileInput.current?.click()}
                  loading={upload.isPending}
                  icon={<ImagePlus className="size-4" aria-hidden />}
                >
                  Upload
                </Button>
                {values.imageUrl && (
                  <Button variant="ghost" size="sm" onClick={() => set('imageUrl', '')} aria-label="Remove photo">
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                )}
              </div>
              <input
                ref={fileInput}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(',')}
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  void onFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <div className="grid gap-5">
              <Field label="Photo URL" optional error={errors.imageUrl} hint="Filled in automatically when you upload. You can also paste an https:// link.">
                {(p) => <Input {...p} {...text('imageUrl')} />}
              </Field>
              <Field label="Photo description (alt text)" optional error={errors.imageAlt} hint="Describe the photo for people using screen readers.">
                {(p) => <Input {...p} {...text('imageAlt')} />}
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Photo credit" optional error={errors.imageCredit}>
                  {(p) => <Input {...p} {...text('imageCredit')} />}
                </Field>
                <Field label="Credit link" optional error={errors.imageCreditUrl}>
                  {(p) => <Input {...p} {...text('imageCreditUrl')} />}
                </Field>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Visitor guide" description="Practical details for the “Getting there” guide. Leave blank anything you haven't confirmed.">
          <Field label="Getting there" optional error={errors.gettingThere}>
            {(p) => <Textarea {...p} {...text('gettingThere')} rows={4} />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Opening hours" optional error={errors.openingHours}>
              {(p) => <Input {...p} {...text('openingHours')} />}
            </Field>
            <Field label="Fees" optional error={errors.entranceFee}>
              {(p) => <Input {...p} {...text('entranceFee')} />}
            </Field>
            <Field label="Best time to visit" optional error={errors.bestTimeToVisit}>
              {(p) => <Input {...p} {...text('bestTimeToVisit')} />}
            </Field>
          </div>
          <Field label="Visitor tips" optional error={errors.tips} hint={`One tip per line, up to ${LIMITS.maxTips}.`}>
            {(p) => <Textarea {...p} {...text('tips')} rows={4} />}
          </Field>
        </Section>

        <Section title="Location" description="Coordinates make map links exact. Leave empty to search Maps by name.">
          <Field label="Address" optional error={errors.address}>
            {(p) => <Input {...p} {...text('address')} />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Latitude" optional error={errors.latitude} hint="e.g. 16.3072">
              {(p) => <Input {...p} {...text('latitude')} inputMode="decimal" />}
            </Field>
            <Field label="Longitude" optional error={errors.longitude} hint="e.g. 119.7856">
              {(p) => <Input {...p} {...text('longitude')} inputMode="decimal" />}
            </Field>
          </div>
        </Section>

        <Section title="Publishing">
          <Checkbox
            label="Published"
            description="Visible on the website and mobile app. Turn off to keep it as a draft."
            checked={values.isPublished}
            onChange={(e) => set('isPublished', e.target.checked)}
          />
          <Checkbox
            label="Featured on the home page"
            description="Featured sites appear first, in the home page highlights."
            checked={values.isFeatured}
            onChange={(e) => set('isFeatured', e.target.checked)}
          />
          <Field label="Display order" error={errors.sortOrder} hint="Lower numbers appear first." className="max-w-40">
            {(p) => <Input {...p} {...text('sortOrder')} inputMode="numeric" />}
          </Field>
        </Section>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {site ? (
          <Button variant="ghost" className="text-danger hover:bg-danger-soft hover:text-danger" onClick={() => setConfirmDelete(true)} icon={<Trash2 className="size-4" />}>
            Delete site
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" size="lg" loading={save.isPending}>
          {site ? 'Save changes' : 'Create site'}
        </Button>
      </div>

      {site && (
        <ConfirmDialog
          open={confirmDelete}
          title={`Delete ${site.name}?`}
          confirmLabel="Delete site"
          loading={del.isPending}
          onClose={() => setConfirmDelete(false)}
          onConfirm={async () => {
            try {
              await del.mutateAsync(site.id);
              setDirty(false);
              toast(`${site.name} was deleted.`);
              setTimeout(() => navigate('/admin/sites', { replace: true }), 0);
            } catch (err) {
              toast((err as Error).message, 'error');
            }
          }}
        >
          It will disappear from the website and mobile app right away. To hide it temporarily, uncheck Published instead.
        </ConfirmDialog>
      )}

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        confirmLabel="Discard changes"
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
      >
        You have unsaved changes on this site.
      </ConfirmDialog>
    </form>
  );
}
