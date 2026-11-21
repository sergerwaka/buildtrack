import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, XCircle, Package } from 'lucide-react';
import {
  listMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  listTransactions,
  recordTransaction,
  type Material,
  type MaterialFilters,
  type MaterialTransaction,
  type MaterialTransactionType,
} from '../services/materials';
import { listSites, type SiteOption } from '../services/workers';

const TX_TYPES: MaterialTransactionType[] = ['PURCHASE', 'USAGE', 'RETURN', 'ADJUSTMENT'];

function isLowStock(m: Material): boolean {
  return Number(m.quantity) <= Number(m.minStockLevel);
}

export default function Materials() {
  const [items, setItems] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<MaterialFilters>({ page: 1, limit: 10 });
  const [sites, setSites] = useState<SiteOption[]>([]);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState<Material | null>(null);

  const [txModal, setTxModal] = useState<Material | null>(null);
  const [transactions, setTransactions] = useState<MaterialTransaction[]>([]);
  const [txForm, setTxForm] = useState({ type: 'PURCHASE' as MaterialTransactionType, quantity: '', unitCost: '', notes: '' });

  const [form, setForm] = useState({
    name: '',
    code: '',
    unit: '',
    quantity: '',
    minStockLevel: '',
    unitCost: '',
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
      const data = await listMaterials({ ...filters, lowStock: lowStockOnly || undefined });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load materials', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [filters.page, filters.limit, filters.siteId, filters.search, lowStockOnly]);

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

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setEditMode(false);
    setSelected(null);
    setForm({ name: '', code: '', unit: '', quantity: '', minStockLevel: '', unitCost: '', siteId: '' });
    setOpenModal(true);
  }

  async function handleEdit(m: Material) {
    setEditMode(true);
    setSelected(m);
    setForm({
      name: m.name,
      code: m.code,
      unit: m.unit,
      quantity: String(m.quantity),
      minStockLevel: String(m.minStockLevel),
      unitCost: m.unitCost != null ? String(m.unitCost) : '',
      siteId: m.siteId || '',
    });
    setOpenModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selected) {
        await updateMaterial(selected.id, {
          name: form.name,
          unit: form.unit,
          minStockLevel: Number(form.minStockLevel),
          unitCost: form.unitCost ? Number(form.unitCost) : null,
          siteId: form.siteId || null,
        });
        showMessage('Material updated successfully', 'success');
      } else {
        await createMaterial({
          name: form.name,
          code: form.code,
          unit: form.unit,
          quantity: form.quantity ? Number(form.quantity) : 0,
          minStockLevel: form.minStockLevel ? Number(form.minStockLevel) : 0,
          unitCost: form.unitCost ? Number(form.unitCost) : undefined,
          siteId: form.siteId || undefined,
        });
        showMessage('Material created successfully', 'success');
      }
      setOpenModal(false);
      loadItems();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(m: Material) {
    if (!window.confirm(`Delete material "${m.name}"?`)) return;
    try {
      await deleteMaterial(m.id);
      showMessage('Material deleted successfully', 'success');
      loadItems();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Delete failed', 'error');
    }
  }

  async function openTransactions(m: Material) {
    setTxModal(m);
    try {
      const data = await listTransactions(m.id);
      setTransactions(data);
    } catch {
      setTransactions([]);
    }
  }

  async function handleRecordTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!txModal) return;
    try {
      await recordTransaction(txModal.id, {
        type: txForm.type,
        quantity: Number(txForm.quantity),
        unitCost: txForm.unitCost ? Number(txForm.unitCost) : undefined,
        notes: txForm.notes || undefined,
      });
      setTxForm({ type: 'PURCHASE', quantity: '', unitCost: '', notes: '' });
      const data = await listTransactions(txModal.id);
      setTransactions(data);
      loadItems();
      showMessage('Transaction recorded', 'success');
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Transaction failed', 'error');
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
            <Package size={20} color="#f59e0b" /> Materials Management
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`btn ${lowStockOnly ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setLowStockOnly((v) => !v)}>
              Low Stock Only
            </button>
            <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
              <Plus size={16} /> New Material
            </button>
          </div>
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
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Unit</th>
                  <th>Quantity</th>
                  <th>Min Stock</th>
                  <th>Unit Cost</th>
                  <th>Site</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>Loading materials...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No materials found.</td></tr>
                ) : (
                  items.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{m.name}</div>
                        {isLowStock(m) && <div style={{ fontSize: 11, color: '#991b1b', fontWeight: 600 }}>LOW STOCK</div>}
                      </td>
                      <td style={{ fontWeight: 600 }}>{m.code}</td>
                      <td>{m.unit}</td>
                      <td style={{ color: isLowStock(m) ? '#991b1b' : undefined, fontWeight: isLowStock(m) ? 600 : 400 }}>{Number(m.quantity)}</td>
                      <td>{Number(m.minStockLevel)}</td>
                      <td>{m.unitCost != null ? `$${Number(m.unitCost).toFixed(2)}` : '—'}</td>
                      <td>{m.site?.name || 'Unassigned'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleEdit(m)} disabled={loading}>
                          <Edit size={14} /> Edit
                        </button>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => openTransactions(m)}>
                            <Package size={12} /> Transactions
                          </button>
                          <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleDelete(m)} disabled={loading}>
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
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} materials</span>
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
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Material' : 'Create Material'}</h3>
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
                  <label>Unit</label>
                  <input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required placeholder="kg, pcs, bags..." />
                </div>
                <div className="form-group">
                  <label>Site</label>
                  <select className="select" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })}>
                    <option value="">Unassigned</option>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                {!editMode && (
                  <div className="form-group">
                    <label>Initial Quantity</label>
                    <input className="input" type="number" step="0.01" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                  </div>
                )}
                <div className="form-group">
                  <label>Min Stock Level</label>
                  <input className="input" type="number" step="0.01" value={form.minStockLevel} onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Unit Cost</label>
                  <input className="input" type="number" step="0.01" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Material' : 'Create Material')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transactions Modal */}
      {txModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 720, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Transactions — {txModal.name}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setTxModal(null)}>×</button>
            </div>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>
              Current stock: <strong>{Number(txModal.quantity)} {txModal.unit}</strong>
            </p>

            <form onSubmit={handleRecordTransaction} style={{ marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Type</label>
                  <select className="select" value={txForm.type} onChange={(e) => setTxForm({ ...txForm, type: e.target.value as MaterialTransactionType })}>
                    {TX_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Quantity</label>
                  <input className="input" type="number" step="0.01" value={txForm.quantity} onChange={(e) => setTxForm({ ...txForm, quantity: e.target.value })} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Unit Cost</label>
                  <input className="input" type="number" step="0.01" value={txForm.unitCost} onChange={(e) => setTxForm({ ...txForm, unitCost: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 3', marginBottom: 0 }}>
                  <label>Notes</label>
                  <input className="input" value={txForm.notes} onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                <button className="btn btn-primary" type="submit">Record Transaction</button>
              </div>
            </form>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Unit Cost</th>
                    <th>Notes</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: 16, color: '#6b7280' }}>No transactions yet.</td></tr>
                  ) : (
                    transactions.map((t) => (
                      <tr key={t.id}>
                        <td><span className="badge badge-info">{t.type}</span></td>
                        <td>{Number(t.quantity)}</td>
                        <td>{t.unitCost != null ? `$${Number(t.unitCost).toFixed(2)}` : '—'}</td>
                        <td style={{ fontSize: 12 }}>{t.notes || '—'}</td>
                        <td style={{ fontSize: 12, color: '#6b7280' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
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
