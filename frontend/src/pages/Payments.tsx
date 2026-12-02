import { useState, useEffect } from 'react';
import { Plus, Edit, DollarSign, CheckCircle, XCircle } from 'lucide-react';
import {
  listPayments,
  createPayment,
  updatePayment,
  getPaymentSummary,
  type Payment,
  type PaymentFilters,
  type PaymentStatus,
  type PaymentSummary as PaymentSummaryType,
} from '../services/payments';
import { listWorkers } from '../services/workers';
import type { Worker } from '../types';

const STATUS_OPTIONS: PaymentStatus[] = ['PENDING', 'PAID', 'PARTIAL', 'CANCELLED'];

function statusBadgeClass(status: PaymentStatus): string {
  const map: Record<PaymentStatus, string> = {
    PENDING: 'badge-warning',
    PAID: 'badge-success',
    PARTIAL: 'badge-info',
    CANCELLED: 'badge-danger',
  };
  return map[status];
}

export default function Payments() {
  // ---- Table state ----
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<PaymentFilters>({ page: 1, limit: 10, search: '' });
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [summary, setSummary] = useState<PaymentSummaryType | null>(null);

  // ---- Modal state ----
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // ---- Form state ----
  const [form, setForm] = useState({
    workerId: '',
    amount: '',
    method: '',
    reference: '',
    notes: '',
    paidAt: '',
    status: 'PENDING' as PaymentStatus,
  });

  // ---- Messages ----
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    loadLookups();
  }, []);

  async function loadLookups() {
    try {
      const workerData = await listWorkers({ limit: 100 });
      setWorkers(workerData.items);
      const s = await getPaymentSummary();
      setSummary(s);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load data', 'error');
    }
  }

  async function loadPayments() {
    setLoading(true);
    try {
      const data = await listPayments(filters);
      setPayments(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load payments', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, [filters.page, filters.limit, filters.search, filters.workerId, filters.status]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  // ---- Handlers ----

  function handleWorkerFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, workerId: e.target.value || undefined });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as PaymentStatus | undefined });
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  async function refreshSummary() {
    try {
      const s = await getPaymentSummary();
      setSummary(s);
    } catch {
      // ignore
    }
  }

  function handleAdd() {
    setEditMode(false);
    setSelectedPayment(null);
    setForm({
      workerId: '',
      amount: '',
      method: '',
      reference: '',
      notes: '',
      paidAt: '',
      status: 'PENDING',
    });
    setOpenModal(true);
  }

  async function handleEdit(payment: Payment) {
    setEditMode(true);
    setSelectedPayment(payment);
    setForm({
      workerId: payment.workerId,
      amount: String(payment.amount),
      method: payment.method || '',
      reference: payment.reference || '',
      notes: payment.notes || '',
      paidAt: payment.paidAt ? payment.paidAt.slice(0, 10) : '',
      status: payment.status,
    });
    setOpenModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selectedPayment) {
        await updatePayment(selectedPayment.id, {
          status: form.status,
          method: form.method || undefined,
          reference: form.reference || undefined,
          notes: form.notes || undefined,
          paidAt: form.paidAt || null,
        });
        showMessage('Payment updated successfully', 'success');
      } else {
        await createPayment({
          workerId: form.workerId,
          amount: Number(form.amount),
          method: form.method || undefined,
          reference: form.reference || undefined,
          notes: form.notes || undefined,
          paidAt: form.paidAt || undefined,
        });
        showMessage('Payment recorded successfully', 'success');
      }
      setOpenModal(false);
      loadPayments();
      refreshSummary();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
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

        {/* Summary cards */}
        {summary && (
          <div className="card-grid">
            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#d97706' }}>
                <DollarSign size={22} />
              </div>
              <div>
                <div className="stat-value">{summary.pending.count}</div>
                <div className="stat-label">Pending Payments</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>${Number(summary.pending.amount).toFixed(2)}</div>
              </div>
            </div>
            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                <DollarSign size={22} />
              </div>
              <div>
                <div className="stat-value">{summary.paid.count}</div>
                <div className="stat-label">Paid Payments</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>${Number(summary.paid.amount).toFixed(2)}</div>
              </div>
            </div>
            <div className="card stat-card">
              <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#2563eb' }}>
                <DollarSign size={22} />
              </div>
              <div>
                <div className="stat-value">{summary.total.count}</div>
                <div className="stat-label">Total Payments</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>${Number(summary.total.amount).toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <DollarSign size={20} color="#f59e0b" /> Payment Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> Record Payment
          </button>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Worker</label>
              <select className="select" value={filters.workerId || ''} onChange={handleWorkerFilter}>
                <option value="">All workers</option>
                {workers.map((w) => <option key={w.id} value={w.id}>{w.firstName} {w.lastName} ({w.employeeCode})</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Status</label>
              <select className="select" value={filters.status || ''} onChange={handleStatusFilter}>
                <option value="">All statuses</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
              <label>Search worker name or code</label>
              <input className="input" value={filters.search || ''} onChange={handleSearchChange} />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Worker</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th>Paid At</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30 }}>Loading payments...</td></tr>
                ) : payments.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No payments found.</td></tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontSize: 12 }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{p.worker?.firstName} {p.worker?.lastName}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{p.worker?.employeeCode}</div>
                      </td>
                      <td style={{ fontWeight: 600 }}>${Number(p.amount).toFixed(2)}</td>
                      <td><span className={`badge ${statusBadgeClass(p.status)}`}>{p.status}</span></td>
                      <td>{p.method || '—'}</td>
                      <td style={{ fontSize: 12 }}>{p.reference || '—'}</td>
                      <td style={{ fontSize: 12 }}>{p.paidAt ? new Date(p.paidAt).toLocaleDateString() : '—'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleEdit(p)} disabled={loading}>
                          <Edit size={14} /> Edit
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
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} payments</span>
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
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Payment' : 'Record Payment'}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setOpenModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Worker</label>
                  <select className="select" value={form.workerId} onChange={(e) => setForm({ ...form, workerId: e.target.value })} required disabled={editMode}>
                    <option value="">Select worker</option>
                    {workers.map((w) => <option key={w.id} value={w.id}>{w.firstName} {w.lastName} ({w.employeeCode})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input className="input" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required disabled={editMode} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Method</label>
                  <input className="input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} placeholder="Cash, Bank transfer..." />
                </div>
                <div className="form-group">
                  <label>Paid At</label>
                  <input className="input" type="date" value={form.paidAt} onChange={(e) => setForm({ ...form, paidAt: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Reference</label>
                  <input className="input" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Notes</label>
                  <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Payment' : 'Record Payment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
