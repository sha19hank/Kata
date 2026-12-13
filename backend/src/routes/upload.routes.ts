import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth';
import { ValidationError } from '../utils/errors';
import { sendSuccess } from '../utils/response';

const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const uploadsRoot = path.resolve(__dirname, '../../uploads');

function createImageUploader(subdir: 'banners' | 'avatars') {
  const destDir = path.join(uploadsRoot, subdir);
  fs.mkdirSync(destDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(destDir, { recursive: true });
      cb(null, destDir);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME[file.mimetype] || '.png';
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME[file.mimetype]) {
        cb(new ValidationError('Only JPG, PNG, and WEBP images are allowed'));
        return;
      }
      cb(null, true);
    },
  }).single('file');
}

function handleUpload(subdir: 'banners' | 'avatars') {
  const uploader = createImageUploader(subdir);
  return (req: Request, res: Response, next: NextFunction): void => {
    uploader(req, res, (err: unknown) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          next(new ValidationError(err.message));
          return;
        }
        next(err);
        return;
      }
      if (!req.file) {
        next(new ValidationError('Image file is required'));
        return;
      }
      sendSuccess(res, { url: `/uploads/${subdir}/${req.file.filename}` }, 201);
    });
  };
}

export const uploadRouter = Router();

uploadRouter.use(authenticate);
uploadRouter.post('/banner', handleUpload('banners'));
uploadRouter.post('/avatar', handleUpload('avatars'));

