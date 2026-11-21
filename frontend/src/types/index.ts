export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  status: string;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export interface Worker {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  jobTitle: string;
  specialization?: string | null;
  dateOfBirth?: string | null;
  hireDate: string;
  paymentRate: number;
  overtimeRate: number;
  employmentStatus: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
  siteId?: string | null;
  site?: { id: string; name: string; code: string } | null;
  createdAt: string;
}
