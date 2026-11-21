import { z } from 'zod';

export const reportQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  siteId: z.string().optional(),
  status: z.string().optional(),
});

export const exportQuerySchema = z.object({
  format: z.enum(['pdf', 'xlsx', 'csv']),
  report: z.enum(['dashboard', 'workers', 'projects', 'attendance', 'payroll', 'equipment', 'materials']),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  siteId: z.string().optional(),
});

export type ReportQuery = z.infer<typeof reportQuerySchema>;
export type ExportQuery = z.infer<typeof exportQuerySchema>;
