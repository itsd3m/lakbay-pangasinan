import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { InquiryInput, Site, SiteCategory } from '@ph/shared';
import { api } from './api';
import { useFavorites } from './favorites';

export function useSites(filters: { q?: string; category?: SiteCategory } = {}) {
  const { sync } = useFavorites();
  const query = useQuery<Site[]>({
    queryKey: ['sites', filters],
    queryFn: ({ signal }) => api.sites(filters, signal),
    placeholderData: (prev) => prev,
  });
  // Keep saved favorites up to date with renamed sites or new photos.
  useEffect(() => {
    if (query.data) sync(query.data);
  }, [query.data, sync]);
  return query;
}

export function useSite(slug: string | undefined) {
  return useQuery<Site>({
    queryKey: ['site', slug],
    queryFn: ({ signal }) => api.site(slug!, signal),
    enabled: !!slug,
  });
}

export function useSendInquiry() {
  return useMutation({ mutationFn: (input: InquiryInput) => api.sendInquiry(input) });
}
