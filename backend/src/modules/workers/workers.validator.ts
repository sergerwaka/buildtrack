import { z } from 'zod';

export const createWorkerSchema = z.object({
  employeeCode: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  jobTitle: z.string().min(1),
  specialization: z.string().optional(),
  dateOfBirth: z.coerce.date().optional(),
  hireDate: z.coerce.date().optional(),
  paymentRate: z.coerce.number().nonnegative(),
  overtimeRate: z.coerce.number().nonnegative(),
  siteId: z.string().optional(),
  userId: z.string().optional(),
});

export const updateWorkerSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  jobTitle: z.string().min(1).optional(),
  specialization: z.string().optional().nullable(),
  dateOfBirth: z.coerce.date().optional().nullable(),
  paymentRate: z.coerce.number().nonnegative().optional(),
  overtimeRate: z.coerce.number().nonnegative().optional(),
  siteId: z.string().nullable().optional(),
});

export const changeEmploymentStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'TERMINATED']),
});

export const assignWorkerSiteSchema = z.object({
  siteId: z.string().nullable(),
});

export const listWorkersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  siteId: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'TERMINATED']).optional(),
  jobTitle: z.string().optional(),
  sortBy: z.enum(['employeeCode', 'firstName', 'lastName', 'jobTitle', 'employmentStatus', 'createdAt', 'paymentRate']).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateWorkerInput = z.infer<typeof createWorkerSchema>;
export type UpdateWorkerInput = z.infer<typeof updateWorkerSchema>;
export type ListWorkersQuery = z.infer<typeof listWorkersQuerySchema>;
export type ChangeEmploymentStatusInput = z.infer<typeof changeEmploymentStatusSchema>;
export type AssignWorkerSiteInput = z.infer<typeof assignWorkerSiteSchema>;
