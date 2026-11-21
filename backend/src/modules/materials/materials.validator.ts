import { z } from 'zod';

export const createMaterialSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  unit: z.string().min(1),
  quantity: z.coerce.number().nonnegative().default(0),
  minStockLevel: z.coerce.number().nonnegative().default(0),
  unitCost: z.coerce.number().nonnegative().optional(),
  siteId: z.string().optional(),
});

export const updateMaterialSchema = z.object({
  name: z.string().min(1).optional(),
  unit: z.string().min(1).optional(),
  minStockLevel: z.coerce.number().nonnegative().optional(),
  unitCost: z.coerce.number().nonnegative().optional().nullable(),
  siteId: z.string().nullable().optional(),
});

export const createTransactionSchema = z.object({
  type: z.enum(['PURCHASE', 'USAGE', 'RETURN', 'ADJUSTMENT']),
  quantity: z.coerce.number().positive(),
  unitCost: z.coerce.number().nonnegative().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export const listMaterialsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  siteId: z.string().optional(),
  search: z.string().optional(),
  lowStock: z.coerce.boolean().optional(),
});

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialInput = z.infer<typeof updateMaterialSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type ListMaterialsQuery = z.infer<typeof listMaterialsQuerySchema>;
