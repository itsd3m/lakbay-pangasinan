import { describe, expect, it } from 'vitest';
import { toResolved } from '../src/seed/images';

describe('Wikimedia photo credit parsing', () => {
  it('builds a credit line from Commons metadata', () => {
    const resolved = toResolved({
      title: 'File:Cape Bolinao Lighthouse.jpg',
      imageinfo: [
        {
          url: 'https://upload.wikimedia.org/a.jpg',
          thumburl: 'https://upload.wikimedia.org/thumb/a.jpg/1280px-a.jpg',
          descriptionurl: 'https://commons.wikimedia.org/wiki/File:Cape_Bolinao_Lighthouse.jpg',
          mime: 'image/jpeg',
          extmetadata: {
            LicenseShortName: { value: 'CC BY-SA 4.0' },
            Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:Someone">Some&amp;One</a>' },
          },
        },
      ],
    });
    expect(resolved).toEqual({
      url: 'https://upload.wikimedia.org/thumb/a.jpg/1280px-a.jpg',
      credit: 'Photo: Some&One / Wikimedia Commons / CC BY-SA 4.0',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Cape_Bolinao_Lighthouse.jpg',
    });
  });

  it('skips missing, non-free, unlicensed and non-photo files', () => {
    const base = { url: 'u', descriptionurl: 'd', mime: 'image/jpeg' };
    expect(toResolved({ title: 'x', missing: true })).toBeNull();
    expect(toResolved({ title: 'x', imageinfo: [{ ...base, extmetadata: { NonFree: { value: 'true' }, LicenseShortName: { value: 'Fair use' } } }] })).toBeNull();
    expect(toResolved({ title: 'x', imageinfo: [{ ...base, extmetadata: {} }] })).toBeNull();
    expect(toResolved({ title: 'x', imageinfo: [{ ...base, mime: 'image/svg+xml', extmetadata: { LicenseShortName: { value: 'CC0' } } }] })).toBeNull();
  });
});
