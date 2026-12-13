import { z } from 'zod';

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters').max(120),
  orgCode: z
    .string({ required_error: 'Organization custom code is required' })
    .trim()
    .min(3, 'Organization code must be at least 3 characters')
    .max(40)
    .regex(
      /^[A-Za-z0-9_-]+$/,
      'Organization code may only contain letters, numbers, hyphens, and underscores',
    )
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().max(1000).optional().nullable(),
});

export const followOrganizationSchema = z.object({
  department: z.string().trim().max(80).optional().nullable(),
});

export const assignCoAdminSchema = z.object({
  email: z.string().trim().email('Valid user email is required').transform((v) => v.toLowerCase()),
});

export const addMemberSchema = z.object({
  email: z.string().trim().email('Valid user email is required').transform((v) => v.toLowerCase()),
  department: z.string().trim().max(80).optional().nullable(),
  memberRole: z.enum(['FOLLOWER', 'CO_ADMIN']).optional(),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type FollowOrganizationInput = z.infer<typeof followOrganizationSchema>;
export type AssignCoAdminInput = z.infer<typeof assignCoAdminSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
