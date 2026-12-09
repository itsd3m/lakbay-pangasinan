import { describe, expect, it } from 'vitest';
import { siteInputSchema } from '@ph/shared';
import { seedSites } from '../src/seed/data';

describe('seed data', () => {
  it('every starter destination passes the same validation as the dashboard', () => {
    for (const { image: _image, ...site } of seedSites) {
      const result = siteInputSchema.safeParse(site);
      expect(result.success, `${site.slug}: ${JSON.stringify(result.error?.issues)}`).toBe(true);
    }
  });

  it('has unique slugs and coordinates inside Pangasinan', () => {
    const slugs = seedSites.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of seedSites) {
      if (s.latitude == null) continue;
      expect(s.latitude, s.slug).toBeGreaterThan(15.5);
      expect(s.latitude, s.slug).toBeLessThan(16.6);
      expect(s.longitude!, s.slug).toBeGreaterThan(119.7);
      expect(s.longitude!, s.slug).toBeLessThan(120.95);
    }
  });
});
