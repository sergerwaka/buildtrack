import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, Building2, AlertTriangle } from 'lucide-react';
import {
  listSites,
  createSite,
  updateSite,
  deleteSite,
  listSiteIssues,
  reportSiteIssue,
  updateSiteIssue,
  type Site,
  type SiteFilters,
  type SiteStatus,
  type SiteIssue,
  type SiteIssueSeverity,
  type SiteIssueStatus,
} from '../services/sites';
import { listProjects } from '../services/projects';
import type { Project } from '../services/projects';

const STATUS_OPTIONS: SiteStatus[] = ['ACTIVE', 'INACTIVE', 'COMPLETED'];
const SEVERITY_OPTIONS: SiteIssueSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const ISSUE_STATUS_OPTIONS: SiteIssueStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

function statusBadgeClass(status: SiteStatus): string {
  const map: Record<SiteStatus, string> = {
    ACTIVE: 'badge-success',
    INACTIVE: 'badge-warning',
    COMPLETED: 'badge-info',
  };
  return map[status];
}

function severityBadgeClass(severity: SiteIssueSeverity): string {
  const map: Record<SiteIssueSeverity, string> = {
    LOW: 'badge-info',
    MEDIUM: 'badge-warning',
    HIGH: 'badge-danger',
    CRITICAL: 'badge-danger',
  };
  return map[severity];
}

export default function Sites() {
  // ---- Table state ----
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<SiteFilters>({ page: 1, limit: 10 });
  const [projects, setProjects] = useState<Project[]>([]);

  // ---- Modal state ----
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);

  // ---- Issues modal state ----
  const [issuesSite, setIssuesSite] = useState<Site | null>(null);
  const [issues, setIssues] = useState<SiteIssue[]>([]);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [issueForm, setIssueForm] = useState({ title: '', description: '', severity: 'MEDIUM' as SiteIssueSeverity });

  // ---- Form state ----
  const [form, setForm] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    state: '',
    country: '',
    projectId: '',
    status: 'ACTIVE' as SiteStatus,
    startDate: '',
    endDate: '',
  });

  // ---- Messages ----
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    loadLookups();
  }, []);

  async function loadLookups() {
    try {
      const projectData = await listProjects({ limit: 100 });
      setProjects(projectData.items);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load projects', 'error');
    }
  }

  async function loadSites() {
    setLoading(true);
    try {
      const data = await listSites(filters);
      setSites(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load sites', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSites();
  }, [filters.page, filters.limit, filters.projectId, filters.status, filters.search]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  // ---- Handlers ----

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handleProjectFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, projectId: e.target.value || undefined });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as SiteStatus | undefined });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setEditMode(false);
    setSelectedSite(null);
    setForm({ name: '', code: '', address: '', city: '', state: '', country: '', projectId: '', status: 'ACTIVE', startDate: '', endDate: '' });
    setOpenModal(true);
  }

  async function handleEdit(site: Site) {
    setEditMode(true);
    setSelectedSite(site);
    setForm({
      name: site.name,
      code: site.code,
      address: site.address,
      city: site.city || '',
      state: site.state || '',
      country: site.country || '',
      projectId: site.projectId,
      status: site.status,
      startDate: site.startDate ? site.startDate.slice(0, 10) : '',
      endDate: site.endDate ? site.endDate.slice(0, 10) : '',
    });
    setOpenModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selectedSite) {
        await updateSite(selectedSite.id, {
          name: form.name,
          address: form.address,
          city: form.city || undefined,
          state: form.state || undefined,
          country: form.country || undefined,
          status: form.status,
          startDate: form.startDate || null,
          endDate: form.endDate || null,
        });
        showMessage('Site updated successfully', 'success');
      } else {
        await createSite({
          name: form.name,
          code: form.code,
          address: form.address,
          city: form.city || undefined,
          state: form.state || undefined,
          country: form.country || undefined,
          projectId: form.projectId,
          startDate: form.startDate || undefined,
          endDate: form.endDate || undefined,
        });
        showMessage('Site created successfully', 'success');
      }
      setOpenModal(false);
      loadSites();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(site: Site) {
    if (!window.confirm(`Delete site "${site.name}"?`)) return;
    try {
      await deleteSite(site.id);
      showMessage('Site deleted successfully', 'success');
      loadSites();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Delete failed', 'error');
    }
  }

  // ---- Issues ----
  async function openIssues(site: Site) {
    setIssuesSite(site);
    setIssuesLoading(true);
    try {
      const data = await listSiteIssues(site.id);
      setIssues(data);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load issues', 'error');
    } finally {
      setIssuesLoading(false);
    }
  }

  async function handleReportIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!issuesSite) return;
    try {
      await reportSiteIssue(issuesSite.id, {
        title: issueForm.title,
        description: issueForm.description,
        severity: issueForm.severity,
      });
      setIssueForm({ title: '', description: '', severity: 'MEDIUM' });
      const data = await listSiteIssues(issuesSite.id);
      setIssues(data);
      showMessage('Issue reported', 'success');
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Report failed', 'error');
    }
  }

  async function handleIssueStatus(issue: SiteIssue, status: SiteIssueStatus) {
    if (!issuesSite) return;
    try {
      await updateSiteIssue(issuesSite.id, issue.id, { status });
      const data = await listSiteIssues(issuesSite.id);
      setIssues(data);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Update failed', 'error');
    }
  }

  return (
    <>
      <div className="content">
        {message.text && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', marginBottom: 16,
            background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
            color: message.type === 'success' ? '#065f46' : '#991b1b',
            fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            {message.type === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
            {message.text}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={20} color="#f59e0b" /> Construction Sites
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> New Site
          </button>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Search</label>
              <input className="input" placeholder="Search..." value={filters.search || ''} onChange={handleSearchChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Project</label>
              <select className="select" value={filters.projectId || ''} onChange={handleProjectFilter}>
                <option value="">All projects</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Status</label>
              <select className="select" value={filters.status || ''} onChange={handleStatusFilter}>
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Workers</th>
                  <th>Tasks</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>Loading sites...</td></tr>
                ) : sites.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No sites found.</td></tr>
                ) : (
                  sites.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{s.name}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{s.address}</div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{s.code}</td>
                      <td>{s.project?.name || '—'}</td>
                      <td><span className={`badge ${statusBadgeClass(s.status)}`}>{s.status}</span></td>
                      <td>{s._count?.workers ?? 0}</td>
                      <td>{s._count?.tasks ?? 0}</td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{new Date(s.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleEdit(s)} disabled={loading}>
                          <Edit size={14} /> Edit
                        </button>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => openIssues(s)}>
                            <AlertTriangle size={12} /> Issues
                          </button>
                          <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleDelete(s)} disabled={loading}>
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.total > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13, color: '#6b7280', flexWrap: 'wrap', gap: 8 }}>
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} sites</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary" disabled={pagination.page === 1 || loading} onClick={() => handlePageChange(pagination.page - 1)}>Prev</button>
                <span style={{ fontWeight: 600 }}>Page {pagination.page} of {pagination.pages}</span>
                <button className="btn btn-secondary" disabled={pagination.page >= pagination.pages || loading} onClick={() => handlePageChange(pagination.page + 1)}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {openModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Site' : 'Create Site'}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setOpenModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label>Name</label>
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Code</label>
                  <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required disabled={editMode} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Address</label>
                  <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input className="input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Project</label>
                  {editMode ? (
                    <input className="input" value={selectedSite?.project?.name || ''} disabled />
                  ) : (
                    <select className="select" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} required>
                      <option value="">Select project</option>
                      {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                    </select>
                  )}
                </div>
                {editMode && (
                  <div className="form-group">
                    <label>Status</label>
                    <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as SiteStatus })}>
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                )}
                <div className="form-group">
                  <label>Start Date</label>
                  <input className="input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input className="input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Site' : 'Create Site')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issues Modal */}
      {issuesSite && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 720, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Issues — {issuesSite.name}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setIssuesSite(null)}>×</button>
            </div>

            {issuesLoading ? (
              <div className="card">Loading issues...</div>
            ) : (
              <>
                <form onSubmit={handleReportIssue} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                      <label>Title</label>
                      <input className="input" value={issueForm.title} onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })} required />
                    </div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                      <label>Description</label>
                      <textarea className="input" rows={2} value={issueForm.description} onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label>Severity</label>
                      <select className="select" value={issueForm.severity} onChange={(e) => setIssueForm({ ...issueForm, severity: e.target.value as SiteIssueSeverity })}>
                        {SEVERITY_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'end' }}>
                      <button className="btn btn-primary" type="submit">Report Issue</button>
                    </div>
                  </div>
                </form>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Severity</th>
                        <th>Status</th>
                        <th>Reported</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issues.length === 0 ? (
                        <tr><td colSpan={5} style={{ textAlign: 'center', padding: 20, color: '#6b7280' }}>No issues reported.</td></tr>
                      ) : (
                        issues.map((issue) => (
                          <tr key={issue.id}>
                            <td>
                              <div style={{ fontWeight: 500 }}>{issue.title}</div>
                              <div style={{ fontSize: 12, color: '#6b7280' }}>{issue.description.slice(0, 60)}</div>
                            </td>
                            <td><span className={`badge ${severityBadgeClass(issue.severity)}`}>{issue.severity}</span></td>
                            <td><span className="badge badge-info">{issue.status.replace('_', ' ')}</span></td>
                            <td style={{ fontSize: 12, color: '#6b7280' }}>{new Date(issue.createdAt).toLocaleDateString()}</td>
                            <td>
                              <select className="select" style={{ width: 'auto', fontSize: 12 }} value={issue.status} onChange={(e) => handleIssueStatus(issue, e.target.value as SiteIssueStatus)}>
                                {ISSUE_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
