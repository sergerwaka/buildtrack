import { z } from 'zod';

export const createPaymentSchema = z.object({
  workerId: z.string().min(1),
  payrollItemId: z.string().optional(),
  amount: z.coerce.number().positive(),
  method: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
  paidAt: z.coerce.date().optional(),
});

export const updatePaymentSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'PARTIAL', 'CANCELLED']).optional(),
  method: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
  paidAt: z.coerce.date().optional().nullable(),
});

export const listPaymentsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  workerId: z.string().optional(),
  status: z.enum(['PENDING', 'PAID', 'PARTIAL', 'CANCELLED']).optional(),
  search: z.string().optional(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;
export type ListPaymentsQuery = z.infer<typeof listPaymentsQuerySchema>;
