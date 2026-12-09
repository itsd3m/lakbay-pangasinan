import { describe, expect, it } from 'vitest';
import {
  inquiryInputSchema,
  mapsRouteUrl,
  passwordSchema,
  resolveImageUrl,
  siteInputSchema,
  slugify,
} from './index';

describe('slugify', () => {
  it('makes URL-safe slugs', () => {
    expect(slugify('Our Lady of the Rosary of Manaoag!')).toBe('our-lady-of-the-rosary-of-manaoag');
    expect(slugify('  Cape Bolinao  Lighthouse ')).toBe('cape-bolinao-lighthouse');
    expect(slugify('Pañgasinan')).toBe('pangasinan');
  });
});

describe('siteInputSchema', () => {
  const base = {
    name: 'Hundred Islands',
    town: 'Alaminos City',
    category: 'NATURAL',
    summary: 'A group of 124 islands in Lingayen Gulf.',
    story: 'A long enough story about the islands and the gulf.',
  };

  it('accepts a minimal site and fills defaults', () => {
    const parsed = siteInputSchema.parse(base);
    expect(parsed.tags).toEqual([]);
    expect(parsed.isPublished).toBe(true);
    expect(parsed.imageUrl).toBeNull();
  });

  it('rejects an unknown category and a bad image URL', () => {
    expect(siteInputSchema.safeParse({ ...base, category: 'BEACH' }).success).toBe(false);
    expect(siteInputSchema.safeParse({ ...base, imageUrl: 'not a url' }).success).toBe(false);
    expect(siteInputSchema.safeParse({ ...base, imageUrl: '/uploads/a.jpg' }).success).toBe(true);
  });
});

describe('inquiryInputSchema', () => {
  const base = { name: 'Ana', email: 'ANA@Example.com', groupSize: '4', message: 'We would love to visit.' };

  it('normalizes email and coerces group size', () => {
    const parsed = inquiryInputSchema.parse(base);
    expect(parsed.email).toBe('ana@example.com');
    expect(parsed.groupSize).toBe(4);
  });

  it('rejects a filled honeypot', () => {
    expect(inquiryInputSchema.safeParse({ ...base, website: 'spam' }).success).toBe(false);
  });

  it('rejects malformed dates', () => {
    expect(inquiryInputSchema.safeParse({ ...base, visitDate: '12/24/2026' }).success).toBe(false);
    expect(inquiryInputSchema.safeParse({ ...base, visitDate: '2026-12-24' }).success).toBe(true);
  });
});

describe('passwordSchema', () => {
  it('requires length, a letter and a number', () => {
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('onlyletterslong').success).toBe(false);
    expect(passwordSchema.safeParse('heritage2026!').success).toBe(true);
  });
});

describe('maps helpers', () => {
  it('builds a route through every stop', () => {
    const url = mapsRouteUrl([
      { name: 'A', town: 'X', latitude: 16.1, longitude: 119.9 },
      { name: 'B', town: 'Y', latitude: null, longitude: null },
    ]);
    expect(url).toContain('destination=B%2C+Y%2C+Pangasinan');
    expect(url).toContain('waypoints=16.1%2C119.9');
    expect(mapsRouteUrl([])).toBeNull();
  });

  it('resolves uploaded image paths against the API host', () => {
    expect(resolveImageUrl('/uploads/a.jpg', 'http://192.168.1.5:4000/')).toBe('http://192.168.1.5:4000/uploads/a.jpg');
    expect(resolveImageUrl('https://cdn.example/a.jpg', 'http://x')).toBe('https://cdn.example/a.jpg');
    expect(resolveImageUrl(null, 'http://x')).toBeNull();
  });
});
