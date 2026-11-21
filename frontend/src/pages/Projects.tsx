import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, FolderKanban } from 'lucide-react';
import {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  type Project,
  type ProjectFilters,
  type ProjectStatus,
} from '../services/projects';

const STATUS_OPTIONS: ProjectStatus[] = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

function statusBadgeClass(status: ProjectStatus): string {
  const map: Record<ProjectStatus, string> = {
    PLANNING: 'badge-info',
    IN_PROGRESS: 'badge-warning',
    ON_HOLD: 'badge-warning',
    COMPLETED: 'badge-success',
    CANCELLED: 'badge-danger',
  };
  return map[status];
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<ProjectFilters>({ page: 1, limit: 10 });
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    description: '',
    budget: '',
    startDate: '',
    endDate: '',
    status: 'PLANNING' as ProjectStatus,
    progressPercent: '0',
  });
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  async function loadProjects() {
    setLoading(true);
    try {
      const data = await listProjects(filters);
      setProjects(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, [filters.page, filters.limit, filters.status, filters.search]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as ProjectStatus | undefined });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setEditMode(false);
    setSelectedProject(null);
    setForm({ name: '', code: '', description: '', budget: '', startDate: '', endDate: '', status: 'PLANNING', progressPercent: '0' });
    setOpenModal(true);
  }

  async function handleEdit(project: Project) {
    setEditMode(true);
    setSelectedProject(project);
    setForm({
      name: project.name,
      code: project.code,
      description: project.description || '',
      budget: String(project.budget ?? ''),
      startDate: project.startDate ? project.startDate.slice(0, 10) : '',
      endDate: project.endDate ? project.endDate.slice(0, 10) : '',
      status: project.status,
      progressPercent: String(project.progressPercent ?? 0),
    });
    setOpenModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selectedProject) {
        await updateProject(selectedProject.id, {
          name: form.name,
          description: form.description || undefined,
          status: form.status,
          budget: form.budget ? Number(form.budget) : undefined,
          startDate: form.startDate || null,
          endDate: form.endDate || null,
          progressPercent: Number(form.progressPercent),
        });
        showMessage('Project updated successfully', 'success');
      } else {
        await createProject({
          name: form.name,
          code: form.code,
          description: form.description || undefined,
          budget: form.budget ? Number(form.budget) : undefined,
          startDate: form.startDate || undefined,
          endDate: form.endDate || undefined,
        });
        showMessage('Project created successfully', 'success');
      }
      setOpenModal(false);
      loadProjects();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete project "${project.name}"?`)) return;
    try {
      await deleteProject(project.id);
      showMessage('Project deleted successfully', 'success');
      loadProjects();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Delete failed', 'error');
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
            <FolderKanban size={20} color="#f59e0b" /> Project Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> New Project
          </button>
        </div>

        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Search</label>
              <input className="input" placeholder="Search..." value={filters.search || ''} onChange={handleSearchChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Status</label>
              <select className="select" value={filters.status || ''} onChange={handleStatusFilter}>
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Status</th>
                  <th>Budget</th>
                  <th>Spent</th>
                  <th>Sites</th>
                  <th>Progress</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>Loading projects...</td></tr>
                ) : projects.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No projects found.</td></tr>
                ) : (
                  projects.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{p.name}</div>
                        {p.description && <div style={{ fontSize: 12, color: '#6b7280' }}>{p.description.slice(0, 60)}</div>}
                      </td>
                      <td style={{ fontWeight: 600 }}>{p.code}</td>
                      <td><span className={`badge ${statusBadgeClass(p.status)}`}>{p.status.replace('_', ' ')}</span></td>
                      <td>${Number(p.budget || 0).toFixed(2)}</td>
                      <td>${Number(p.spentAmount || 0).toFixed(2)}</td>
                      <td>{p._count?.sites ?? 0}</td>
                      <td>{p.progressPercent ?? 0}%</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleEdit(p)} disabled={loading}>
                          <Edit size={14} /> Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleDelete(p)} disabled={loading}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.total > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13, color: '#6b7280', flexWrap: 'wrap', gap: 8 }}>
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} projects</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary" disabled={pagination.page === 1 || loading} onClick={() => handlePageChange(pagination.page - 1)}>Prev</button>
                <span style={{ fontWeight: 600 }}>Page {pagination.page} of {pagination.pages}</span>
                <button className="btn btn-secondary" disabled={pagination.page >= pagination.pages || loading} onClick={() => handlePageChange(pagination.page + 1)}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {openModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Project' : 'Create Project'}</h3>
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
                  <label>Description</label>
                  <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Budget</label>
                  <input className="input" type="number" step="0.01" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Progress (%)</label>
                  <input className="input" type="number" min={0} max={100} value={form.progressPercent} onChange={(e) => setForm({ ...form, progressPercent: e.target.value })} disabled={!editMode} />
                </div>
                {editMode && (
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Status</label>
                    <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}>
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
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
                  {loading ? 'Saving...' : (editMode ? 'Update Project' : 'Create Project')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
