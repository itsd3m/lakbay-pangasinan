import crypto from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { siteInputSchema } from '@ph/shared';
import { db, pool } from '../db/client';
import { sites, users } from '../db/schema';
import { env } from '../env';
import { hashPassword } from '../lib/password';
import { seedSites } from './data';
import { resolveImage } from './images';

/**
 * Idempotent seed:
 *  - adds any of the six launch sites that don't exist yet (never overwrites staff edits);
 *  - with --refresh-images, fills in photos for existing sites that still have none;
 *  - creates the first administrator if there are no staff accounts.
 */
async function seed() {
  const refreshImages = process.argv.includes('--refresh-images');
  console.log('Seeding heritage sites…');

  for (const entry of seedSites) {
    const { image, ...input } = entry;
    const [existing] = await db.select().from(sites).where(eq(sites.slug, entry.slug)).limit(1);

    // Fill in map coordinates for sites added before coordinates existed (never overwrites staff edits).
    if (existing && existing.latitude == null && existing.longitude == null && input.latitude != null && input.longitude != null) {
      await db.update(sites).set({ latitude: input.latitude, longitude: input.longitude }).where(eq(sites.id, existing.id));
      console.log(`  • ${entry.name} — map location added`);
    }

    if (existing && !(refreshImages && !existing.imageUrl)) {
      console.log(`  • ${entry.name} — already present, skipped`);
      continue;
    }

    const photo = await resolveImage(image);
    const photoFields = photo
      ? { imageUrl: photo.url, imageCredit: photo.credit, imageCreditUrl: photo.creditUrl }
      : { imageUrl: null, imageCredit: null, imageCreditUrl: null };

    if (existing) {
      if (photo) await db.update(sites).set(photoFields).where(eq(sites.id, existing.id));
      console.log(`  • ${entry.name} — ${photo ? 'photo added' : 'still no photo found'}`);
      continue;
    }

    const data = siteInputSchema.parse({ ...input, ...photoFields });
    await db.insert(sites).values({ ...data, slug: entry.slug });
    console.log(`  • ${entry.name} — added${photo ? ' with photo' : ' (no photo found; placeholder shown)'}`);
  }

  const [{ n } = { n: 0 }] = await db.select({ n: count() }).from(users);
  if (Number(n) === 0) {
    const email = (process.env.SEED_ADMIN_EMAIL || 'admin@pangasinan-heritage.local').toLowerCase();
    const name = process.env.SEED_ADMIN_NAME || 'Site Administrator';
    let password = process.env.SEED_ADMIN_PASSWORD || '';
    let generated = false;
    if (!password) {
      if (env.NODE_ENV === 'production') {
        throw new Error('Set SEED_ADMIN_PASSWORD to create the first administrator in production.');
      }
      password = `${crypto.randomBytes(9).toString('base64url')}7`;
      generated = true;
    }
    await db.insert(users).values({ name, email, role: 'ADMIN', passwordHash: await hashPassword(password) });
    console.log('\nCreated the first administrator:');
    console.log(`  Email:    ${email}`);
    if (generated) {
      console.log(`  Password: ${password}`);
      console.log('  (Generated once — copy it now and change it after signing in.)');
    } else {
      console.log('  Password: the value of SEED_ADMIN_PASSWORD');
    }
  } else {
    console.log('\nStaff accounts already exist; no administrator created.');
  }
}

seed()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error('Seeding failed:', err);
    await pool.end();
    process.exit(1);
  });
