import { z } from 'zod';

const urlOrUploadPath = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || v.startsWith('/uploads/') || /^https?:\/\/.+/.test(v),
    { message: 'Must be a valid http(s) URL or uploaded image path' },
  );

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
  bio: z.string().trim().max(500).optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
  affiliation: z.string().trim().max(120).optional().nullable(),
  department: z.string().trim().max(80).optional().nullable(),
  avatarUrl: urlOrUploadPath.optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

