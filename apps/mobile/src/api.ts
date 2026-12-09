import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { resolveImageUrl, type ApiErrorBody, type ApiItem, type ApiList, type InquiryInput, type Site, type SiteCategory } from '@ph/shared';

/**
 * Where the API lives:
 * 1. EXPO_PUBLIC_API_URL when set (always set for production builds).
 * 2. In development, the computer running Metro: Expo Go already knows its LAN address,
 *    so a phone on the same Wi-Fi reaches the API at http://<that-ip>:4000 with no setup.
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `${window.location.protocol}//${window.location.hostname}:4000`;
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (__DEV__ && host) return `http://${host}:4000`;
  // Android emulator reaches the host computer at 10.0.2.2.
  return Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';
}

export const API_URL = resolveApiUrl();

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  if (init.signal) init.signal.addEventListener('abort', () => controller.abort());
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      ...init,
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
    });
  } catch {
    throw new ApiError(0, 'NETWORK', "You're offline or the server can't be reached. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
  }
  const text = await res.text();
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    json = undefined;
  }
  if (!res.ok) {
    const err = (json as ApiErrorBody | undefined)?.error;
    throw new ApiError(res.status, err?.code ?? 'HTTP_ERROR', err?.message ?? 'Something went wrong. Please try again.', err?.fields ?? {});
  }
  return json as T;
}

export const api = {
  sites: (params: { q?: string; category?: SiteCategory; slugs?: string[] } = {}, signal?: AbortSignal) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.category) sp.set('category', params.category);
    if (params.slugs) sp.set('slugs', params.slugs.join(','));
    const qs = sp.toString();
    return request<ApiList<Site>>(`/sites${qs ? `?${qs}` : ''}`, { signal }).then((r) => r.data);
  },
  site: (slug: string, signal?: AbortSignal) => request<ApiItem<Site>>(`/sites/${encodeURIComponent(slug)}`, { signal }).then((r) => r.data),
  sendInquiry: (input: InquiryInput) =>
    request<ApiItem<{ id: string }>>('/inquiries', { method: 'POST', body: JSON.stringify(input) }).then((r) => r.data),
};

export const imageUri = (url: string | null | undefined) => resolveImageUrl(url, API_URL);
