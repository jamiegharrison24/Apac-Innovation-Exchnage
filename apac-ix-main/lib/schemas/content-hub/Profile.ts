import { z } from 'zod';

/**
 * Base profile used across authors/speakers.
 * Keep avatar as a generic string so local ("/images/...") or absolute URLs both pass.
 */
export const ProfileSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  title: z.string().optional(),
  organization: z.string().optional(),
  avatar: z.string().optional(),
  bio: z.string().optional(),
});

export type Profile = z.infer<typeof ProfileSchema>;
