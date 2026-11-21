import api from './api';
import type { Paginated } from '../types';

export type SiteStatus = 'ACTIVE' | 'INACTIVE' | 'COMPLETED';
export type SiteIssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type SiteIssueSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Site {
  id: string;
  name: string;
  code: string;
  address: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: SiteStatus;
  projectId: string;
  project?: { id: string; name: string; code: string } | null;
  startDate?: string | null;
  endDate?: string | null;
  _count?: { workers: number; tasks: number; equipment?: number; materials?: number };
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface SiteFilters {
  page?: number;
  limit?: number;
  projectId?: string;
  status?: SiteStatus;
  search?: string;
}

export interface SiteIssue {
  id: string;
  siteId: string;
  title: string;
  description: string;
  severity: SiteIssueSeverity;
  status: SiteIssueStatus;
  reportedById?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
}

export async function listSites(filters: SiteFilters = {}): Promise<Paginated<Site>> {
  const res = await api.get('/sites', { params: filters });
  return res.data.data;
}

export async function getSite(id: string): Promise<Site> {
  const res = await api.get(`/sites/${id}`);
  return res.data.data;
}

export async function createSite(data: {
  name: string;
  code: string;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  projectId: string;
  startDate?: string;
  endDate?: string;
}): Promise<Site> {
  const res = await api.post('/sites', data);
  return res.data.data;
}

export async function updateSite(id: string, data: {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  status?: SiteStatus;
  startDate?: string | null;
  endDate?: string | null;
}): Promise<Site> {
  const res = await api.patch(`/sites/${id}`, data);
  return res.data.data;
}

export async function deleteSite(id: string): Promise<void> {
  await api.delete(`/sites/${id}`);
}

export async function listSiteIssues(siteId: string): Promise<SiteIssue[]> {
  const res = await api.get(`/sites/${siteId}/issues`);
  return res.data.data;
}

export async function reportSiteIssue(siteId: string, data: {
  title: string;
  description: string;
  severity: SiteIssueSeverity;
}): Promise<SiteIssue> {
  const res = await api.post(`/sites/${siteId}/issues`, data);
  return res.data.data;
}

export async function updateSiteIssue(siteId: string, issueId: string, data: {
  status?: SiteIssueStatus;
  severity?: SiteIssueSeverity;
  title?: string;
  description?: string;
}): Promise<SiteIssue> {
  const res = await api.patch(`/sites/${siteId}/issues/${issueId}`, data);
  return res.data.data;
}
