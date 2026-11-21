import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, CheckSquare, UserCheck } from 'lucide-react';
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  assignWorker,
  unassignWorker,
  type Task,
  type TaskFilters,
  type TaskStatus,
  type TaskPriority,
} from '../services/tasks';
import { listSites, listWorkers, type SiteOption } from '../services/workers';
import type { Worker } from '../types';

const STATUS_OPTIONS: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'ON_HOLD'];
const PRIORITY_OPTIONS: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

function statusBadgeClass(status: TaskStatus): string {
  const map: Record<TaskStatus, string> = {
    PENDING: 'badge-warning',
    IN_PROGRESS: 'badge-info',
    COMPLETED: 'badge-success',
    CANCELLED: 'badge-danger',
    ON_HOLD: 'badge-warning',
  };
  return map[status];
}

function priorityBadgeClass(priority: TaskPriority): string {
  const map: Record<TaskPriority, string> = {
    LOW: 'badge-info',
    MEDIUM: 'badge-warning',
    HIGH: 'badge-danger',
    URGENT: 'badge-danger',
  };
  return map[priority];
}

export default function Tasks() {
  // ---- Table state ----
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<TaskFilters>({ page: 1, limit: 10 });
  const [sites, setSites] = useState<SiteOption[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);

  // ---- Modal state ----
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [assignWorkerId, setAssignWorkerId] = useState('');

  // ---- Form state ----
  const [form, setForm] = useState({
    title: '',
    description: '',
    siteId: '',
    priority: 'MEDIUM' as TaskPriority,
    dueDate: '',
    status: 'PENDING' as TaskStatus,
    progress: '0',
    assigneeIds: [] as string[],
  });

  // ---- Messages ----
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    loadLookups();
  }, []);

  async function loadLookups() {
    try {
      const siteData = await listSites();
      setSites(siteData);
      const workerData = await listWorkers({ limit: 100, status: 'ACTIVE' });
      setWorkers(workerData.items);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load sites and workers', 'error');
    }
  }

  async function loadTasks() {
    setLoading(true);
    try {
      const data = await listTasks(filters);
      setTasks(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, [filters.page, filters.limit, filters.siteId, filters.status, filters.priority, filters.search]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  // ---- Handlers ----

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handleSiteFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, siteId: e.target.value || undefined });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as TaskStatus | undefined });
  }

  function handlePriorityFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, priority: (e.target.value || undefined) as TaskPriority | undefined });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setEditMode(false);
    setSelectedTask(null);
    setAssignWorkerId('');
    setForm({
      title: '',
      description: '',
      siteId: '',
      priority: 'MEDIUM',
      dueDate: '',
      status: 'PENDING',
      progress: '0',
      assigneeIds: [],
    });
    setOpenModal(true);
  }

  async function handleEdit(task: Task) {
    setEditMode(true);
    setSelectedTask(task);
    setAssignWorkerId('');
    setForm({
      title: task.title,
      description: task.description || '',
      siteId: task.siteId,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      status: task.status,
      progress: String(task.progress),
      assigneeIds: [],
    });
    setOpenModal(true);
  }

  function toggleAssignee(id: string) {
    setForm((current) => ({
      ...current,
      assigneeIds: current.assigneeIds.includes(id)
        ? current.assigneeIds.filter((x) => x !== id)
        : [...current.assigneeIds, id],
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selectedTask) {
        await updateTask(selectedTask.id, {
          title: form.title,
          description: form.description || null,
          priority: form.priority,
          dueDate: form.dueDate || null,
          status: form.status,
          progress: Number(form.progress),
        });
        showMessage('Task updated successfully', 'success');
      } else {
        await createTask({
          title: form.title,
          description: form.description || undefined,
          priority: form.priority,
          dueDate: form.dueDate || undefined,
          siteId: form.siteId,
          assigneeIds: form.assigneeIds.length ? form.assigneeIds : undefined,
        });
        showMessage('Task created successfully', 'success');
      }
      setOpenModal(false);
      loadTasks();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      showMessage('Task deleted successfully', 'success');
      loadTasks();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Delete failed', 'error');
    }
  }

  async function handleAssign() {
    if (!selectedTask || !assignWorkerId) return;
    setLoading(true);
    try {
      await assignWorker(selectedTask.id, assignWorkerId);
      setAssignWorkerId('');
      const fresh = await getTask(selectedTask.id);
      setSelectedTask(fresh);
      showMessage('Worker assigned to task', 'success');
      loadTasks();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Assign failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleUnassign(workerId: string) {
    if (!selectedTask) return;
    try {
      await unassignWorker(selectedTask.id, workerId);
      const fresh = await getTask(selectedTask.id);
      setSelectedTask(fresh);
      showMessage('Worker unassigned from task', 'success');
      loadTasks();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Unassign failed', 'error');
    }
  }

  function isOverdue(task: Task): boolean {
    if (!task.dueDate || task.status === 'COMPLETED' || task.status === 'CANCELLED') return false;
    return new Date(task.dueDate).getTime() < Date.now();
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
            <CheckSquare size={20} color="#f59e0b" /> Task Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> New Task
          </button>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Search by title or description</label>
              <input className="input" placeholder="Search..." value={filters.search || ''} onChange={handleSearchChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Construction Site</label>
              <select className="select" value={filters.siteId || ''} onChange={handleSiteFilter}>
                <option value="">All sites</option>
                {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Status</label>
              <select className="select" value={filters.status || ''} onChange={handleStatusFilter}>
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Priority</label>
              <select className="select" value={filters.priority || ''} onChange={handlePriorityFilter}>
                <option value="">All priorities</option>
                {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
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
                  <th>Task</th>
                  <th>Site</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Due Date</th>
                  <th>Assigned To</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>Loading tasks...</td></tr>
                ) : tasks.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No tasks found.</td></tr>
                ) : (
                  tasks.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{t.title}</div>
                        {t.description && (
                          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                            {t.description.length > 60 ? `${t.description.slice(0, 60)}…` : t.description}
                          </div>
                        )}
                      </td>
                      <td>{t.site?.name || '—'}</td>
                      <td>
                        <span className={`badge ${priorityBadgeClass(t.priority)}`}>{t.priority}</span>
                      </td>
                      <td>
                        <span className={`badge ${statusBadgeClass(t.status)}`}>{t.status.replace('_', ' ')}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 100 }}>
                          <div style={{ flex: 1, height: 6, background: '#e5e7eb', borderRadius: 999 }}>
                            <div style={{
                              width: `${Math.min(100, Math.max(0, t.progress))}%`,
                              height: '100%',
                              background: t.progress >= 100 ? '#10b981' : '#f59e0b',
                              borderRadius: 999,
                            }} />
                          </div>
                          <span style={{ fontSize: 12, color: '#6b7280' }}>{t.progress}%</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: isOverdue(t) ? '#991b1b' : '#6b7280', fontWeight: isOverdue(t) ? 600 : 400 }}>
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}
                        {isOverdue(t) && ' (overdue)'}
                      </td>
                      <td style={{ fontSize: 12 }}>
                        {t.assignments.length === 0 ? (
                          <span style={{ color: '#6b7280' }}>Unassigned</span>
                        ) : t.assignments.length <= 2 ? (
                          t.assignments.map((a) => `${a.worker.firstName} ${a.worker.lastName}`).join(', ')
                        ) : (
                          `${t.assignments.slice(0, 2).map((a) => `${a.worker.firstName} ${a.worker.lastName}`).join(', ')} +${t.assignments.length - 2}`
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleEdit(t)} disabled={loading}>
                          <Edit size={14} /> Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleDelete(t)} disabled={loading}>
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
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} tasks</span>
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
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Task' : 'Create Task'}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setOpenModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Title</label>
                  <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Description</label>
                  <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Construction Site</label>
                  {editMode ? (
                    <input className="input" value={selectedTask?.site?.name || ''} disabled />
                  ) : (
                    <select className="select" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })} required>
                      <option value="">Select site</option>
                      {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                    </select>
                  )}
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
                    {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>

                {editMode && (
                  <>
                    <div className="form-group">
                      <label>Status</label>
                      <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}>
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Progress (%)</label>
                      <input className="input" type="number" min={0} max={100} value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} />
                    </div>
                  </>
                )}

                {!editMode && (
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Assign Workers (optional)</label>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 8, maxHeight: 160, overflowY: 'auto' }}>
                      {workers.length === 0 ? (
                        <div style={{ color: '#6b7280', fontSize: 13 }}>No active workers available.</div>
                      ) : (
                        workers.map((w) => (
                          <label key={w.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px', fontSize: 14 }}>
                            <input
                              type="checkbox"
                              checked={form.assigneeIds.includes(w.id)}
                              onChange={() => toggleAssignee(w.id)}
                            />
                            {w.firstName} {w.lastName} ({w.employeeCode})
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {editMode && selectedTask && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e5e7eb' }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <UserCheck size={16} color="#f59e0b" /> Assigned Workers
                  </h4>
                  {selectedTask.assignments.length === 0 ? (
                    <div style={{ color: '#6b7280', fontSize: 13, marginBottom: 10 }}>No workers assigned yet.</div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                      {selectedTask.assignments.map((a) => (
                        <span key={a.id} className="badge badge-info" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {a.worker.firstName} {a.worker.lastName}
                          <button
                            type="button"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#1e40af', fontWeight: 700 }}
                            onClick={() => handleUnassign(a.workerId)}
                            title="Unassign"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select className="select" style={{ flex: 1 }} value={assignWorkerId} onChange={(e) => setAssignWorkerId(e.target.value)}>
                      <option value="">Select worker to assign</option>
                      {workers
                        .filter((w) => !selectedTask.assignments.some((a) => a.workerId === w.id))
                        .map((w) => <option key={w.id} value={w.id}>{w.firstName} {w.lastName} ({w.employeeCode})</option>)}
                    </select>
                    <button type="button" className="btn btn-secondary" onClick={handleAssign} disabled={loading || !assignWorkerId}>
                      <UserCheck size={14} /> Assign
                    </button>
                  </div>
                </div>
              )}

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Task' : 'Create Task')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
