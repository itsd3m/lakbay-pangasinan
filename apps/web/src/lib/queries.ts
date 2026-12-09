import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ApiItem,
  ApiList,
  DashboardStats,
  Inquiry,
  InquiryInput,
  InquiryStatus,
  Site,
  SiteCategory,
  SiteInput,
  SiteUpdate,
  StaffCreateInput,
  StaffUpdateInput,
  StaffUser,
} from '@ph/shared';
import { api } from './api';

function qs(params: Record<string, string | number | boolean | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') sp.set(k, String(v));
  const s = sp.toString();
  return s ? `?${s}` : '';
}

// ---------- Public ----------
export function useSites(filters: { q?: string; category?: SiteCategory; featured?: boolean } = {}) {
  return useQuery<Site[]>({
    queryKey: ['sites', filters],
    queryFn: ({ signal }) => api<ApiList<Site>>(`/sites${qs(filters)}`, { signal }).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
}

export function useSite(slug: string | undefined) {
  return useQuery({
    queryKey: ['site', slug],
    queryFn: ({ signal }) => api<ApiItem<Site>>(`/sites/${slug}`, { signal }).then((r) => r.data),
    enabled: !!slug,
  });
}

export function useSendInquiry() {
  return useMutation({
    mutationFn: (input: InquiryInput) => api<ApiItem<{ id: string }>>('/inquiries', { method: 'POST', body: input }),
  });
}

// ---------- Admin ----------
export function useStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api<ApiItem<DashboardStats>>('/admin/stats').then((r) => r.data),
  });
}

export function useAdminSites(filters: { q?: string; category?: SiteCategory; status?: 'published' | 'draft' }) {
  return useQuery<Site[]>({
    queryKey: ['admin', 'sites', filters],
    queryFn: () => api<ApiList<Site>>(`/admin/sites${qs(filters)}`).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
}

export function useAdminSite(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'site', id],
    queryFn: () => api<ApiItem<Site>>(`/admin/sites/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

/** Any site change invalidates both the staff and the public lists so every screen shows fresh data. */
function useInvalidateSites() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ['admin'] });
    void qc.invalidateQueries({ queryKey: ['sites'] });
    void qc.invalidateQueries({ queryKey: ['site'] });
  };
}

export function useSaveSite(id?: string) {
  const invalidate = useInvalidateSites();
  return useMutation({
    mutationFn: (input: SiteInput | SiteUpdate) =>
      id
        ? api<ApiItem<Site>>(`/admin/sites/${id}`, { method: 'PATCH', body: input }).then((r) => r.data)
        : api<ApiItem<Site>>('/admin/sites', { method: 'POST', body: input }).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useDeleteSite() {
  const invalidate = useInvalidateSites();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/admin/sites/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('image', file);
      return api<ApiItem<{ url: string }>>('/admin/uploads', { method: 'POST', body: form }).then((r) => r.data.url);
    },
  });
}

export function useInquiries(filters: { status?: InquiryStatus; q?: string }) {
  return useQuery<Inquiry[]>({
    queryKey: ['admin', 'inquiries', filters],
    queryFn: () => api<ApiList<Inquiry>>(`/admin/inquiries${qs(filters)}`).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
}

export function useUpdateInquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; status?: InquiryStatus; adminNotes?: string | null }) =>
      api<ApiItem<Inquiry>>(`/admin/inquiries/${id}`, { method: 'PATCH', body }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useDeleteInquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/admin/inquiries/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useStaff() {
  return useQuery({
    queryKey: ['admin', 'staff'],
    queryFn: () => api<ApiList<StaffUser>>('/admin/staff').then((r) => r.data),
  });
}

export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: StaffCreateInput) =>
      api<ApiItem<StaffUser>>('/admin/staff', { method: 'POST', body: input }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'staff'] }),
  });
}

export function useUpdateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: StaffUpdateInput & { id: string }) =>
      api<ApiItem<StaffUser>>(`/admin/staff/${id}`, { method: 'PATCH', body }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'staff'] }),
  });
}
