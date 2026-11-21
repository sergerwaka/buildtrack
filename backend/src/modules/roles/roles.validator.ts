import { z } from 'zod';

export const grantPermissionSchema = z.object({
  permissionId: z.string().min(1),
});

export const revokePermissionSchema = z.object({
  permissionId: z.string().min(1),
});

export type GrantPermissionInput = z.infer<typeof grantPermissionSchema>;
