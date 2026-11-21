import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, HardHat } from 'lucide-react';
import {
  listEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  assignEquipment,
  listEquipmentAssignments,
  type Equipment,
  type EquipmentFilters,
  type EquipmentStatus,
  type EquipmentAssignment,
} from '../services/equipment';
import { listSites, type SiteOption } from '../services/workers';

const STATUS_OPTIONS: EquipmentStatus[] = ['AVAILABLE', 'IN_USE', 'MAINTENANCE', 'RETIRED'];

function statusBadgeClass(status: EquipmentStatus): string {
  const map: Record<EquipmentStatus, string> = {
    AVAILABLE: 'badge-success',
    IN_USE: 'badge-info',
    MAINTENANCE: 'badge-warning',
    RETIRED: 'badge-danger',
  };
  return map[status];
}

export default function Equipment() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<EquipmentFilters>({ page: 1, limit: 10 });
  const [sites, setSites] = useState<SiteOption[]>([]);

  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState<Equipment | null>(null);

  const [assignModal, setAssignModal] = useState<Equipment | null>(null);
  const [assignments, setAssignments] = useState<EquipmentAssignment[]>([]);
  const [assignForm, setAssignForm] = useState({ siteId: '', assignedTo: '', notes: '' });

  const [form, setForm] = useState({
    name: '',
    code: '',
    type: '',
    description: '',
    status: 'AVAILABLE' as EquipmentStatus,
    purchaseDate: '',
    purchaseCost: '',
    siteId: '',
  });

  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    loadLookups();
  }, []);

  async function loadLookups() {
    try {
      const siteData = await listSites();
      setSites(siteData);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load sites', 'error');
    }
  }

  async function loadItems() {
    setLoading(true);
    try {
      const data = await listEquipment(filters);
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load equipment', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [filters.page, filters.limit, filters.siteId, filters.status, filters.search]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handleSiteFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, siteId: e.target.value || undefined });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as EquipmentStatus | undefined });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setEditMode(false);
    setSelected(null);
    setForm({ name: '', code: '', type: '', description: '', status: 'AVAILABLE', purchaseDate: '', purchaseCost: '', siteId: '' });
    setOpenModal(true);
  }

  async function handleEdit(eq: Equipment) {
    setEditMode(true);
    setSelected(eq);
    setForm({
      name: eq.name,
      code: eq.code,
      type: eq.type,
      description: eq.description || '',
      status: eq.status,
      purchaseDate: eq.purchaseDate ? eq.purchaseDate.slice(0, 10) : '',
      purchaseCost: eq.purchaseCost != null ? String(eq.purchaseCost) : '',
      siteId: eq.siteId || '',
    });
    setOpenModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selected) {
        await updateEquipment(selected.id, {
          name: form.name,
          type: form.type,
          description: form.description || null,
          status: form.status,
          siteId: form.siteId || null,
          purchaseCost: form.purchaseCost ? Number(form.purchaseCost) : undefined,
        });
        showMessage('Equipment updated successfully', 'success');
      } else {
        await createEquipment({
          name: form.name,
          code: form.code,
          type: form.type,
          description: form.description || undefined,
          status: form.status,
          purchaseDate: form.purchaseDate || undefined,
          purchaseCost: form.purchaseCost ? Number(form.purchaseCost) : undefined,
          siteId: form.siteId || undefined,
        });
        showMessage('Equipment created successfully', 'success');
      }
      setOpenModal(false);
      loadItems();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(eq: Equipment) {
    if (!window.confirm(`Delete equipment "${eq.name}"?`)) return;
    try {
      await deleteEquipment(eq.id);
      showMessage('Equipment deleted successfully', 'success');
      loadItems();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Delete failed', 'error');
    }
  }

  async function openAssign(eq: Equipment) {
    setAssignModal(eq);
    setAssignForm({ siteId: eq.siteId || '', assignedTo: '', notes: '' });
    try {
      const data = await listEquipmentAssignments(eq.id);
      setAssignments(data);
    } catch {
      setAssignments([]);
    }
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!assignModal) return;
    try {
      await assignEquipment(assignModal.id, {
        siteId: assignForm.siteId || null,
        assignedTo: assignForm.assignedTo || null,
        notes: assignForm.notes || undefined,
      });
      showMessage('Equipment assigned', 'success');
      const data = await listEquipmentAssignments(assignModal.id);
      setAssignments(data);
      loadItems();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Assign failed', 'error');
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
            <HardHat size={20} color="#f59e0b" /> Equipment Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> New Equipment
          </button>
        </div>

        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Search</label>
              <input className="input" placeholder="Search..." value={filters.search || ''} onChange={handleSearchChange} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Site</label>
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
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Site</th>
                  <th>Purchase Cost</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}>Loading equipment...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No equipment found.</td></tr>
                ) : (
                  items.map((eq) => (
                    <tr key={eq.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{eq.name}</div>
                        {eq.description && <div style={{ fontSize: 12, color: '#6b7280' }}>{eq.description.slice(0, 50)}</div>}
                      </td>
                      <td style={{ fontWeight: 600 }}>{eq.code}</td>
                      <td>{eq.type}</td>
                      <td><span className={`badge ${statusBadgeClass(eq.status)}`}>{eq.status.replace('_', ' ')}</span></td>
                      <td>{eq.site?.name || 'Unassigned'}</td>
                      <td>{eq.purchaseCost != null ? `$${Number(eq.purchaseCost).toFixed(2)}` : '—'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleEdit(eq)} disabled={loading}>
                          <Edit size={14} /> Edit
                        </button>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => openAssign(eq)}>
                            Assign
                          </button>
                          <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleDelete(eq)} disabled={loading}>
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
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} items</span>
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
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Equipment' : 'Create Equipment'}</h3>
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
                <div className="form-group">
                  <label>Type</label>
                  <input className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EquipmentStatus })}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Description</label>
                  <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Assigned Site</label>
                  <select className="select" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })}>
                    <option value="">Unassigned</option>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Purchase Cost</label>
                  <input className="input" type="number" step="0.01" value={form.purchaseCost} onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Purchase Date</label>
                  <input className="input" type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Equipment' : 'Create Equipment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Assign — {assignModal.name}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setAssignModal(null)}>×</button>
            </div>
            <form onSubmit={handleAssign} style={{ marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Site</label>
                  <select className="select" value={assignForm.siteId} onChange={(e) => setAssignForm({ ...assignForm, siteId: e.target.value })}>
                    <option value="">Unassign from site</option>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Assigned To</label>
                  <input className="input" value={assignForm.assignedTo} onChange={(e) => setAssignForm({ ...assignForm, assignedTo: e.target.value })} placeholder="Person or team" />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Notes</label>
                  <input className="input" value={assignForm.notes} onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" type="submit">Save Assignment</button>
              </div>
            </form>

            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Assignment History</h4>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Site</th>
                    <th>Assigned To</th>
                    <th>Assigned At</th>
                    <th>Returned At</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: 16, color: '#6b7280' }}>No assignments yet.</td></tr>
                  ) : (
                    assignments.map((a) => (
                      <tr key={a.id}>
                        <td style={{ fontSize: 12 }}>{a.siteId || '—'}</td>
                        <td>{a.assignedTo || '—'}</td>
                        <td style={{ fontSize: 12 }}>{new Date(a.assignedAt).toLocaleDateString()}</td>
                        <td style={{ fontSize: 12 }}>{a.returnedAt ? new Date(a.returnedAt).toLocaleDateString() : '—'}</td>
                        <td style={{ fontSize: 12 }}>{a.notes || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
