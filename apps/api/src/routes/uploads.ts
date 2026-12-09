import fs from 'node:fs';
import path from 'node:path';
import { Router, type RequestHandler } from 'express';
import { eq } from 'drizzle-orm';
import multer from 'multer';
import { ALLOWED_IMAGE_TYPES, LIMITS } from '@ph/shared';
import { db } from '../db/client';
import { images } from '../db/schema';
import { env } from '../env';
import { badRequest } from '../lib/errors';

/**
 * Photos are stored in PostgreSQL, not on disk, so they survive restarts on hosts with
 * temporary disks (Render's free plan, most containers). UPLOAD_DIR is only read for
 * older photos that were saved to disk before this change.
 */
export const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR);

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: LIMITS.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if ((ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.mimetype)) cb(null, true);
    else cb(badRequest('Upload a JPG, PNG or WebP photo.'));
  },
});

/** Reads the file's first bytes so a renamed non-image can't be stored as a photo. */
export function detectImageType(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

export const uploadsRouter = Router();

uploadsRouter.post('/', upload.single('image'), async (req, res) => {
  const file = req.file;
  if (!file) throw badRequest('Choose a photo to upload.');
  const mime = detectImageType(file.buffer);
  if (!mime) throw badRequest('That file is not a valid JPG, PNG or WebP image.');
  const [row] = await db
    .insert(images)
    .values({ mime, bytes: file.size, data: file.buffer, uploadedById: req.user?.id ?? null })
    .returning({ id: images.id });
  // Stored as a path; each client resolves it against the API host it uses.
  res.status(201).json({ data: { url: `/uploads/${row!.id}.${EXT[mime]}` } });
});

const UUID_FILE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(jpg|png|webp)$/i;

/** GET /uploads/<id>.<ext> — serves a stored photo; falls back to the disk folder for older uploads. */
export const serveUpload: RequestHandler = async (req, res, next) => {
  const name = String(req.params.file ?? '');
  const match = UUID_FILE.exec(name);
  if (match) {
    const [img] = await db.select({ mime: images.mime, data: images.data }).from(images).where(eq(images.id, match[1]!)).limit(1);
    if (img) {
      res.set({ 'Content-Type': img.mime, 'Cache-Control': 'public, max-age=2592000, immutable', 'X-Content-Type-Options': 'nosniff' });
      res.send(img.data);
      return;
    }
  }
  const onDisk = path.join(uploadDir, path.basename(name));
  if (name && fs.existsSync(onDisk)) {
    res.sendFile(onDisk, { maxAge: '30d', immutable: true });
    return;
  }
  next();
};
