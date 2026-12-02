import { z } from 'zod';

export const createPayrollSchema = z.object({
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date(),
  siteId: z.string().optional(),
});

export const updatePayrollSchema = z.object({
  status: z.enum(['DRAFT', 'FINALIZED', 'PAID', 'CANCELLED']).optional(),
});

export const listPayrollQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  siteId: z.string().optional(),
  status: z.enum(['DRAFT', 'FINALIZED', 'PAID', 'CANCELLED']).optional(),
  search: z.string().optional(),
});

export const generatePayrollSchema = z.object({
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date(),
  siteId: z.string().optional(),
});

export type CreatePayrollInput = z.infer<typeof createPayrollSchema>;
export type UpdatePayrollInput = z.infer<typeof updatePayrollSchema>;
export type ListPayrollQuery = z.infer<typeof listPayrollQuerySchema>;
export type GeneratePayrollInput = z.infer<typeof generatePayrollSchema>;
