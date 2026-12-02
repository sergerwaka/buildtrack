import { useState, useEffect } from 'react';
import { Plus, FileText, CheckCircle, XCircle } from 'lucide-react';
import {
  listPayrolls,
  generatePayroll,
  updatePayroll,
  getPayrollReport,
  type Payroll,
  type PayrollFilters,
  type PayrollStatus,
  type PayrollReport,
} from '../services/payroll';
import { listSites, type SiteOption } from '../services/workers';

const STATUS_OPTIONS: PayrollStatus[] = ['DRAFT', 'FINALIZED', 'PAID', 'CANCELLED'];

function statusBadgeClass(status: PayrollStatus): string {
  const map: Record<PayrollStatus, string> = {
    DRAFT: 'badge-warning',
    FINALIZED: 'badge-info',
    PAID: 'badge-success',
    CANCELLED: 'badge-danger',
  };
  return map[status];
}

export default function Payroll() {
  // ---- Table state ----
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<PayrollFilters>({ page: 1, limit: 10, search: '' });
  const [sites, setSites] = useState<SiteOption[]>([]);

  // ---- Modal state ----
  const [openModal, setOpenModal] = useState(false);
  const [detailReport, setDetailReport] = useState<PayrollReport | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ---- Form state ----
  const [form, setForm] = useState({
    periodStart: '',
    periodEnd: '',
    siteId: '',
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
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load sites', 'error');
    }
  }

  async function loadPayrolls() {
    setLoading(true);
    try {
      const data = await listPayrolls(filters);
      setPayrolls(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load payrolls', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayrolls();
  }, [filters.page, filters.limit, filters.search, filters.siteId, filters.status]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  // ---- Handlers ----

  function handleSiteFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, siteId: e.target.value || undefined });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as PayrollStatus | undefined });
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setForm({
      periodStart: '',
      periodEnd: '',
      siteId: '',
    });
    setOpenModal(true);
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await generatePayroll({
        periodStart: form.periodStart,
        periodEnd: form.periodEnd,
        siteId: form.siteId || undefined,
      });
      showMessage('Payroll generated successfully', 'success');
      setOpenModal(false);
      loadPayrolls();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Generate failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(payroll: Payroll, newStatus: PayrollStatus) {
    if (!window.confirm(`Change payroll status to ${newStatus}?`)) return;
    try {
      await updatePayroll(payroll.id, newStatus);
      showMessage(`Payroll marked as ${newStatus}`, 'success');
      loadPayrolls();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Status change failed', 'error');
    }
  }

  async function handleView(payroll: Payroll) {
    setDetailLoading(true);
    setDetailReport(null);
    try {
      const report = await getPayrollReport(payroll.id);
      setDetailReport(report);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load payroll report', 'error');
    } finally {
      setDetailLoading(false);
    }
  }

  function siteName(siteId?: string | null): string {
    if (!siteId) return 'All sites';
    const site = sites.find((s) => s.id === siteId);
    return site ? `${site.name} (${site.code})` : siteId;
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
            <FileText size={20} color="#f59e0b" /> Payroll Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> Generate Payroll
          </button>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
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
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
              <label>Search site name</label>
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
                  <th>Period</th>
                  <th>Site</th>
                  <th>Status</th>
                  <th>Workers</th>
                  <th>Total Amount</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}>Loading payrolls...</td></tr>
                ) : payrolls.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No payrolls found.</td></tr>
                ) : (
                  payrolls.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontSize: 12 }}>
                        {new Date(p.periodStart).toLocaleDateString()} – {new Date(p.periodEnd).toLocaleDateString()}
                      </td>
                      <td>{siteName(p.siteId)}</td>
                      <td><span className={`badge ${statusBadgeClass(p.status)}`}>{p.status}</span></td>
                      <td>{p._count?.items ?? p.items?.length ?? 0}</td>
                      <td style={{ fontWeight: 600 }}>${Number(p.totalAmount).toFixed(2)}</td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13, marginBottom: 6 }} onClick={() => handleView(p)} disabled={detailLoading}>
                          View
                        </button>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                          {p.status === 'DRAFT' && (
                            <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleStatusChange(p, 'FINALIZED')}>
                              Finalize
                            </button>
                          )}
                          {p.status === 'FINALIZED' && (
                            <button className="btn btn-primary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleStatusChange(p, 'PAID')}>
                              Mark Paid
                            </button>
                          )}
                          {(p.status === 'DRAFT' || p.status === 'FINALIZED') && (
                            <button className="btn btn-danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleStatusChange(p, 'CANCELLED')}>
                              Cancel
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

          {pagination.total > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13, color: '#6b7280', flexWrap: 'wrap', gap: 8 }}>
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} payrolls</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary" disabled={pagination.page === 1 || loading} onClick={() => handlePageChange(pagination.page - 1)}>Prev</button>
                <span style={{ fontWeight: 600 }}>Page {pagination.page} of {pagination.pages}</span>
                <button className="btn btn-secondary" disabled={pagination.page >= pagination.pages || loading} onClick={() => handlePageChange(pagination.page + 1)}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Generate Payroll Modal */}
      {openModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Generate Payroll</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setOpenModal(false)}>×</button>
            </div>
            <form onSubmit={handleGenerate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label>Period Start</label>
                  <input className="input" type="date" value={form.periodStart} onChange={(e) => setForm({ ...form, periodStart: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Period End</label>
                  <input className="input" type="date" value={form.periodEnd} onChange={(e) => setForm({ ...form, periodEnd: e.target.value })} required />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Construction Site (optional)</label>
                  <select className="select" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })}>
                    <option value="">All sites</option>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
              </div>
              <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>
                Payroll is generated from attendance records in the selected period. Each active worker's regular and overtime hours are multiplied by their rates.
              </p>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Payroll'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {(detailReport || detailLoading) && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: '100%', maxWidth: 900, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Payroll Report</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setDetailReport(null)}>×</button>
            </div>
            {detailLoading ? (
              <div className="card">Loading report...</div>
            ) : detailReport && (
              <>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16, fontSize: 14 }}>
                  <div><strong>Period:</strong> {new Date(detailReport.payroll.periodStart).toLocaleDateString()} – {new Date(detailReport.payroll.periodEnd).toLocaleDateString()}</div>
                  <div><strong>Status:</strong> <span className={`badge ${statusBadgeClass(detailReport.payroll.status)}`}>{detailReport.payroll.status}</span></div>
                  <div><strong>Workers:</strong> {detailReport.summary.workers}</div>
                </div>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16, fontSize: 14 }}>
                  <div><strong>Regular Pay:</strong> ${Number(detailReport.summary.totalRegularPay).toFixed(2)}</div>
                  <div><strong>Overtime Pay:</strong> ${Number(detailReport.summary.totalOvertimePay).toFixed(2)}</div>
                  <div><strong>Deductions:</strong> ${Number(detailReport.summary.totalDeductions).toFixed(2)}</div>
                  <div><strong>Net Pay:</strong> ${Number(detailReport.summary.totalNetPay).toFixed(2)}</div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Worker</th>
                        <th>Regular Hours</th>
                        <th>Overtime Hours</th>
                        <th>Regular Pay</th>
                        <th>Overtime Pay</th>
                        <th>Deductions</th>
                        <th>Net Pay</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailReport.items.length === 0 ? (
                        <tr><td colSpan={7} style={{ textAlign: 'center', padding: 20, color: '#6b7280' }}>No payroll items.</td></tr>
                      ) : (
                        detailReport.items.map((it) => (
                          <tr key={it.id}>
                            <td>
                              <div style={{ fontWeight: 500 }}>{it.worker?.firstName} {it.worker?.lastName}</div>
                              <div style={{ fontSize: 12, color: '#6b7280' }}>{it.worker?.employeeCode}</div>
                            </td>
                            <td>{Number(it.regularHours).toFixed(2)}</td>
                            <td>{Number(it.overtimeHours).toFixed(2)}</td>
                            <td>${Number(it.regularPay).toFixed(2)}</td>
                            <td>${Number(it.overtimePay).toFixed(2)}</td>
                            <td>${Number(it.deductions).toFixed(2)}</td>
                            <td style={{ fontWeight: 600 }}>${Number(it.netPay).toFixed(2)}</td>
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
