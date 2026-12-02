import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, Clock, SortAsc, SortDesc } from 'lucide-react';
import {
  listWorkers,
  getWorker,
  createWorker,
  updateWorker,
  changeWorkerStatus,
  deleteWorker,
  listSites,
  type WorkerFilters,
  type SiteOption,
} from '../services/workers';
import type { Worker } from '../types';

export default function Workers() {
  // ---- Table state ----
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<WorkerFilters>({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' as const });
  const [sites, setSites] = useState<SiteOption[]>([]);

  // ---- Modal state ----
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  // ---- Form state ----
  const [form, setForm] = useState({
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    jobTitle: '',
    specialization: '',
    dateOfBirth: '',
    hireDate: '',
    paymentRate: '',
    overtimeRate: '',
    siteId: '',
  });

  // ---- Messages ----
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  // Load sites for the site dropdown
  useEffect(() => {
    loadSites();
  }, []);

  async function loadSites() {
    try {
      const data = await listSites();
      setSites(data);
    } catch (err: any) {
      showMessage('Failed to load sites', 'error');
    }
  }

  // Fetch workers list
  async function loadWorkers() {
    setLoading(true);
    try {
      const data = await listWorkers(filters);
      setWorkers(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load workers', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWorkers();
  }, [filters.page, filters.limit, filters.search, filters.siteId, filters.status, filters.sortBy, filters.sortOrder]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  // ---- Handlers ----

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handleSiteChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, siteId: e.target.value || undefined });
  }

  function handleStatusFilterChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: e.target.value as any || undefined });
  }

  function handleSortChange(sortBy: WorkerFilters['sortBy']) {
    if (filters.sortBy === sortBy) {
      setFilters({ ...filters, page: 1, sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' });
    } else {
      setFilters({ ...filters, page: 1, sortBy, sortOrder: 'desc' });
    }
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  // Open modal for adding a new worker
  function handleAdd() {
    setEditMode(false);
    setSelectedWorker(null);
    setForm({
      employeeCode: '', firstName: '', lastName: '', email: '', phone: '',
      jobTitle: '', specialization: '', dateOfBirth: '', hireDate: '',
      paymentRate: '', overtimeRate: '', siteId: '',
    });
    setOpenModal(true);
  }

  // Open modal to edit an existing worker
  async function handleEdit(id: string) {
    setLoading(true);
    try {
      const worker = await getWorker(id);
      setEditMode(true);
      setSelectedWorker(worker);
      setForm({
        employeeCode: worker.employeeCode,
        firstName: worker.firstName,
        lastName: worker.lastName,
        email: worker.email || '',
        phone: worker.phone || '',
        jobTitle: worker.jobTitle,
        specialization: worker.specialization || '',
        dateOfBirth: worker.dateOfBirth || '',
        hireDate: worker.hireDate || '',
        paymentRate: String(worker.paymentRate),
        overtimeRate: String(worker.overtimeRate),
        siteId: worker.siteId || '',
      });
      setOpenModal(true);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load worker', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Save worker (create or update)
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selectedWorker) {
        await updateWorker(selectedWorker.id, {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email || null,
          phone: form.phone || null,
          jobTitle: form.jobTitle,
          specialization: form.specialization || null,
          dateOfBirth: form.dateOfBirth || null,
          paymentRate: Number(form.paymentRate),
          overtimeRate: Number(form.overtimeRate),
          siteId: form.siteId || null,
        });
        showMessage('Worker updated successfully', 'success');
      } else {
        await createWorker({
          employeeCode: form.employeeCode,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email || undefined,
          phone: form.phone || undefined,
          jobTitle: form.jobTitle,
          specialization: form.specialization || undefined,
          dateOfBirth: form.dateOfBirth || undefined,
          hireDate: form.hireDate || new Date().toISOString().split('T')[0],
          paymentRate: Number(form.paymentRate),
          overtimeRate: Number(form.overtimeRate),
          siteId: form.siteId || undefined,
        });
        showMessage('Worker created successfully', 'success');
      }
      setOpenModal(false);
      loadWorkers();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Change status (activate / deactivate / terminate)
  async function handleStatusChange(worker: Worker, newStatus: 'ACTIVE' | 'INACTIVE' | 'TERMINATED') {
    if (!window.confirm(`Are you sure you want to ${newStatus.toLowerCase()} this worker?`)) return;
    try {
      await changeWorkerStatus(worker.id, newStatus);
      showMessage(`Worker ${newStatus.toLowerCase()} successfully`, 'success');
      loadWorkers();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Status change failed', 'error');
    }
  }

  // Delete worker (soft delete on backend)
  async function handleDelete(worker: Worker) {
    if (!window.confirm(`Delete worker ${worker.firstName} ${worker.lastName}?`)) return;
    try {
      await deleteWorker(worker.id);
      showMessage('Worker deleted successfully', 'success');
      loadWorkers();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Delete failed', 'error');
    }
  }

  // Render a sort indicator
  function sortIndicator(sortBy: WorkerFilters['sortBy']) {
    if (filters.sortBy !== sortBy) return <></>;
    return filters.sortOrder === 'asc' ? <SortAsc size={12} style={{ marginLeft: 4 }} /> : <SortDesc size={12} style={{ marginLeft: 4 }} />;
  }

  // Render a sortable header
  function sortHeader(label: string, sortBy: WorkerFilters['sortBy']) {
    return (
      <th
        key={sortBy}
        style={{ cursor: 'pointer', userSelect: 'none', fontWeight: 600 }}
        onClick={() => handleSortChange(sortBy)}
      >
        {label}{sortIndicator(sortBy)}
      </th>
    );
  }

  // Render a status badge
  function statusBadge(status: string) {
    const map: Record<string, string> = {
      ACTIVE: 'badge-success',
      INACTIVE: 'badge-warning',
      TERMINATED: 'badge-danger',
    };
    return <span className={`badge ${map[status] || 'badge-info'}`}>{status}</span>;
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
            <Clock size={20} color="#f59e0b" /> Worker Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> Add Worker
          </button>
        </div>

        {/* Search & Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group">
              <label>Search by name, code or email</label>
              <input className="input" placeholder="Search..." value={filters.search || ''} onChange={handleSearchChange} />
            </div>
            <div className="form-group">
              <label>Construction Site</label>
              <select className="select" value={filters.siteId || ''} onChange={handleSiteChange}>
                <option value="">All sites</option>
                {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Employment Status</label>
              <select className="select" value={filters.status || ''} onChange={handleStatusFilterChange}>
                <option value="">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="TERMINATED">Terminated</option>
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
                  {sortHeader('Employee Code', 'employeeCode')}
                  {sortHeader('Name', 'lastName')}
                  {sortHeader('Job Title', 'jobTitle')}
                  <th>Site</th>
                  {sortHeader('Status', 'employmentStatus')}
                  {sortHeader('Payment Rate', 'paymentRate')}
                  {sortHeader('Created', 'createdAt')}
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>Loading workers...</td></tr>
                ) : workers.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No workers found.</td></tr>
                ) : (
                  workers.map((w) => (
                    <tr key={w.id}>
                      <td style={{ fontWeight: 600 }}>{w.employeeCode}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{w.firstName} {w.lastName}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{w.email || '—'}</div>
                      </td>
                      <td>{w.jobTitle}{w.specialization ? ` · ${w.specialization}` : ''}</td>
                      <td>{w.site?.name || 'Unassigned'}</td>
                      <td>{statusBadge(w.employmentStatus)}</td>
                      <td>${Number(w.paymentRate || 0).toFixed(2)}/day</td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{new Date(w.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleEdit(w.id)} disabled={loading}>
                          <Edit size={14} /> Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleDelete(w)} disabled={loading}>
                          <Trash2 size={14} /> Delete
                        </button>
                        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                          {w.employmentStatus !== 'ACTIVE' && (
                            <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleStatusChange(w, 'ACTIVE')}>
                              Activate
                            </button>
                          )}
                          {w.employmentStatus !== 'INACTIVE' && (
                            <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleStatusChange(w, 'INACTIVE')}>
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.total > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13, color: '#6b7280' }}>
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} workers</span>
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
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Worker' : 'Add Worker'}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setOpenModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label>Employee Code</label>
                  <input className="input" value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>First Name</label>
                  <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Email (optional)</label>
                  <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Job Title</label>
                  <input className="input" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Specialization</label>
                  <input className="input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input className="input" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Hire Date</label>
                  <input className="input" type="date" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Assigned Site</label>
                  <select className="select" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })}>
                    <option value="">Unassigned</option>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Daily Wage (payment rate)</label>
                  <input className="input" type="number" step="0.01" value={form.paymentRate} onChange={(e) => setForm({ ...form, paymentRate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Overtime Rate</label>
                  <input className="input" type="number" step="0.01" value={form.overtimeRate} onChange={(e) => setForm({ ...form, overtimeRate: e.target.value })} required />
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Worker' : 'Create Worker')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
