import { useState, useEffect } from 'react';
import { BarChart3, FileText, CheckCircle, XCircle } from 'lucide-react';
import {
  getDashboardReport,
  getWorkersReport,
  getProjectsReport,
  getAttendanceReport,
  getPayrollReport,
  getEquipmentReport,
  getMaterialsReport,
  exportReport,
  type ReportType,
  type ReportQuery,
} from '../services/reports';
import { listSites, type SiteOption } from '../services/workers';

const REPORT_OPTIONS: { value: ReportType; label: string }[] = [
  { value: 'dashboard', label: 'Dashboard Summary' },
  { value: 'workers', label: 'Workers' },
  { value: 'projects', label: 'Projects' },
  { value: 'attendance', label: 'Attendance' },
  { value: 'payroll', label: 'Payroll' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'materials', label: 'Materials' },
];

export default function Reports() {
  const [reportType, setReportType] = useState<ReportType>('dashboard');
  const [sites, setSites] = useState<SiteOption[]>([]);
  const [query, setQuery] = useState<ReportQuery>({});
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    (async () => {
      try {
        const siteData = await listSites();
        setSites(siteData);
      } catch {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  async function loadReport() {
    setLoading(true);
    setData(null);
    try {
      let result: any;
      switch (reportType) {
        case 'dashboard': result = await getDashboardReport(); break;
        case 'workers': result = await getWorkersReport(); break;
        case 'projects': result = await getProjectsReport(query); break;
        case 'attendance': result = await getAttendanceReport(query); break;
        case 'payroll': result = await getPayrollReport(query); break;
        case 'equipment': result = await getEquipmentReport(); break;
        case 'materials': result = await getMaterialsReport(); break;
      }
      setData(result);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load report', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleExport(format: 'csv' | 'pdf') {
    setExporting(true);
    try {
      await exportReport(format, reportType, query);
      showMessage(`Exported ${format.toUpperCase()} successfully`, 'success');
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Export failed', 'error');
    } finally {
      setExporting(false);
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
            <BarChart3 size={20} color="#f59e0b" /> Reports
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={() => handleExport('csv')} disabled={exporting}>
              <FileText size={14} /> Export CSV
            </button>
            <button className="btn btn-secondary" onClick={() => handleExport('pdf')} disabled={exporting}>
              <FileText size={14} /> Export PDF
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Report Type</label>
              <select className="select" value={reportType} onChange={(e) => setReportType(e.target.value as ReportType)}>
                {REPORT_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            {(reportType === 'projects' || reportType === 'attendance' || reportType === 'payroll') && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Site</label>
                <select className="select" value={query.siteId || ''} onChange={(e) => setQuery({ ...query, siteId: e.target.value || undefined })}>
                  <option value="">All sites</option>
                  {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
            {(reportType === 'attendance' || reportType === 'payroll') && (
              <>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>From</label>
                  <input className="input" type="date" value={query.from || ''} onChange={(e) => setQuery({ ...query, from: e.target.value || undefined })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>To</label>
                  <input className="input" type="date" value={query.to || ''} onChange={(e) => setQuery({ ...query, to: e.target.value || undefined })} />
                </div>
              </>
            )}
            <div>
              <button className="btn btn-primary" onClick={loadReport} disabled={loading}>
                {loading ? 'Loading...' : 'Load Report'}
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard report */}
        {reportType === 'dashboard' && data && (
          <div className="card-grid">
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.workers?.total}</div><div className="stat-label">Total Workers</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.workers?.active}</div><div className="stat-label">Active Workers</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.projects?.total}</div><div className="stat-label">Total Projects</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.projects?.active}</div><div className="stat-label">Active Projects</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.sites?.total}</div><div className="stat-label">Total Sites</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.payments?.pendingCount}</div><div className="stat-label">Pending Payments</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">${Number(data.payments?.pendingAmount || 0).toFixed(2)}</div><div className="stat-label">Pending Amount</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.materials?.total}</div><div className="stat-label">Materials</div></div></div>
            <div className="card stat-card"><div className="stat-icon"><BarChart3 size={22} /></div><div><div className="stat-value">{data.attendanceToday}</div><div className="stat-label">Attendance Today</div></div></div>
          </div>
        )}

        {/* Workers report */}
        {reportType === 'workers' && data && (
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Workers Report — Total: {data.total}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>By Site</h4>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Site</th><th>Count</th></tr></thead>
                    <tbody>
                      {data.bySite?.map((b: any, i: number) => (
                        <tr key={i}><td>{b.site?.name || 'Unassigned'}</td><td>{b.count}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>By Status</h4>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Status</th><th>Count</th></tr></thead>
                    <tbody>
                      {data.byStatus?.map((b: any, i: number) => (
                        <tr key={i}><td>{b.status}</td><td>{b.count}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Projects report */}
        {reportType === 'projects' && data && (
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Projects Report — Total: {data.total}</h3>
            <div style={{ marginBottom: 12 }}>
              {data.byStatus?.map((b: any, i: number) => (
                <span key={i} className="badge badge-info" style={{ marginRight: 8 }}>{b.status}: {b.count}</span>
              ))}
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Code</th><th>Name</th><th>Status</th><th>Budget</th><th>Spent</th><th>Progress</th></tr></thead>
                <tbody>
                  {data.projects?.map((p: any) => (
                    <tr key={p.id}><td>{p.code}</td><td>{p.name}</td><td>{p.status}</td><td>${Number(p.budget).toFixed(2)}</td><td>${Number(p.spentAmount).toFixed(2)}</td><td>{p.progressPercent}%</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Attendance report */}
        {reportType === 'attendance' && data && (
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Attendance Report — Records: {data.totalRecords}</h3>
            <div style={{ marginBottom: 12, fontSize: 14 }}>
              {Object.entries(data.byStatus || {}).map(([k, v]) => (
                <span key={k} className="badge badge-info" style={{ marginRight: 8 }}>{k}: {String(v)}</span>
              ))}
              <span style={{ marginLeft: 8 }}>Hours: {Number(data.totalWorkingHours).toFixed(2)} | Overtime: {Number(data.totalOvertimeHours).toFixed(2)}</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Worker</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>OT</th></tr></thead>
                <tbody>
                  {data.records?.map((r: any) => (
                    <tr key={r.id}>
                      <td style={{ fontSize: 12 }}>{new Date(r.date).toLocaleDateString()}</td>
                      <td>{r.workerId}</td>
                      <td>{r.status}</td>
                      <td style={{ fontSize: 12 }}>{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                      <td style={{ fontSize: 12 }}>{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                      <td>{r.workingHours ?? '—'}</td>
                      <td>{r.overtimeHours ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payroll report */}
        {reportType === 'payroll' && data && (
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Payroll Report — Count: {data.count} | Total: ${Number(data.totalAmount).toFixed(2)}</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Period Start</th><th>Period End</th><th>Status</th><th>Workers</th><th>Total Amount</th></tr></thead>
                <tbody>
                  {data.payrolls?.map((p: any) => (
                    <tr key={p.id}>
                      <td style={{ fontSize: 12 }}>{new Date(p.periodStart).toLocaleDateString()}</td>
                      <td style={{ fontSize: 12 }}>{new Date(p.periodEnd).toLocaleDateString()}</td>
                      <td>{p.status}</td>
                      <td>{p._count?.items ?? 0}</td>
                      <td style={{ fontWeight: 600 }}>${Number(p.totalAmount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Equipment report */}
        {reportType === 'equipment' && data && (
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Equipment Report — Total: {data.total}</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Status</th><th>Count</th></tr></thead>
                <tbody>
                  {data.byStatus?.map((b: any, i: number) => (
                    <tr key={i}><td>{b.status}</td><td>{b.count}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Materials report */}
        {reportType === 'materials' && data && (
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Materials Report — Total: {data.total} | Low Stock: {data.lowStockCount}</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Code</th><th>Name</th><th>Unit</th><th>Quantity</th><th>Min Stock</th></tr></thead>
                <tbody>
                  {data.materials?.map((m: any) => (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 600 }}>{m.code}</td>
                      <td>{m.name}</td>
                      <td>{m.unit}</td>
                      <td style={{ color: Number(m.quantity) <= Number(m.minStockLevel) ? '#991b1b' : undefined }}>{Number(m.quantity)}</td>
                      <td>{Number(m.minStockLevel)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loading && <div className="card">Loading report...</div>}
      </div>
    </>
  );
}
