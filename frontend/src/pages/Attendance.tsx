import { useState, useEffect } from 'react';
import { Plus, Edit, Calendar, CheckCircle, XCircle } from 'lucide-react';
import {
  recordAttendance,
  listAttendance,
  getAttendance,
  updateAttendance,
  getDailyReport,
  listWorkersForAttendance,
  type AttendanceFilters,
  type AttendanceRecord,
  type DailyReport,
  type WorkerOption,
} from '../services/attendance';
import { listSites, type SiteOption } from '../services/workers';

export default function Attendance() {
  // ---- Table state ----
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState<AttendanceFilters>({ page: 1, limit: 10, search: '' });
  const [workers, setWorkers] = useState<WorkerOption[]>([]);
  const [sites, setSites] = useState<SiteOption[]>([]);

  // ---- Modal state ----
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  // ---- Form state ----
  const [form, setForm] = useState({
    workerId: '',
    siteId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'PRESENT',
    checkInTime: '',
    checkOutTime: '',
    notes: '',
  });

  // ---- Messages ----
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  // Load sites and active workers for the dropdowns
  useEffect(() => {
    loadLookups();
  }, []);

  async function loadLookups() {
    try {
      const siteData = await listSites();
      setSites(siteData);
      const workerData = await listWorkersForAttendance();
      setWorkers(workerData);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load workers and sites', 'error');
    }
  }

  // Fetch attendance list
  async function loadAttendance() {
    setLoading(true);
    try {
      const data = await listAttendance(filters);
      setRecords(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load attendance', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendance();
  }, [filters.page, filters.limit, filters.search, filters.siteId, filters.workerId, filters.date, filters.status, filters.from, filters.to]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  // Convert an ISO timestamp to a local HH:mm value for <input type="time">
  function timeInputValue(iso?: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // Combine a date and time input into an ISO timestamp the API accepts
  function combineDateTime(date: string, time: string): string | undefined {
    if (!time) return undefined;
    return new Date(`${date}T${time}:00`).toISOString();
  }

  // ---- Handlers ----

  function handleSiteFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, siteId: e.target.value || undefined });
  }

  function handleWorkerFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, workerId: e.target.value || undefined });
  }

  function handleStatusFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as AttendanceFilters['status'] });
  }

  function handleDateFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, date: e.target.value || undefined });
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, search: e.target.value });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
  }

  function handleAdd() {
    setEditMode(false);
    setSelectedRecord(null);
    setForm({
      workerId: '',
      siteId: '',
      date: new Date().toISOString().split('T')[0],
      status: 'PRESENT',
      checkInTime: '',
      checkOutTime: '',
      notes: '',
    });
    setOpenModal(true);
  }

  async function handleEdit(id: string) {
    setLoading(true);
    try {
      const record = await getAttendance(id);
      setEditMode(true);
      setSelectedRecord(record);
      setForm({
        workerId: record.workerId,
        siteId: record.siteId,
        date: record.date.slice(0, 10),
        status: record.status,
        checkInTime: timeInputValue(record.checkInTime),
        checkOutTime: timeInputValue(record.checkOutTime),
        notes: record.notes || '',
      });
      setOpenModal(true);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load attendance record', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Selecting a worker auto-fills their assigned site
  function handleWorkerChange(workerId: string) {
    const worker = workers.find((w) => w.id === workerId);
    setForm((current) => ({ ...current, workerId, siteId: worker?.siteId || current.siteId }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode && selectedRecord) {
        await updateAttendance(selectedRecord.id, {
          status: form.status as AttendanceRecord['status'],
          checkInTime: combineDateTime(form.date, form.checkInTime) ?? null,
          checkOutTime: combineDateTime(form.date, form.checkOutTime) ?? null,
          notes: form.notes || null,
        });
        showMessage('Attendance updated successfully', 'success');
      } else {
        await recordAttendance({
          workerId: form.workerId,
          siteId: form.siteId,
          date: form.date,
          status: form.status as AttendanceRecord['status'],
          checkInTime: combineDateTime(form.date, form.checkInTime),
          checkOutTime: combineDateTime(form.date, form.checkOutTime),
          notes: form.notes || undefined,
        });
        showMessage('Attendance recorded successfully', 'success');
      }
      setOpenModal(false);
      loadAttendance();
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  // ---- Daily report ----
  const [report, setReport] = useState<DailyReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportSiteId, setReportSiteId] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);

  async function loadReport() {
    if (!reportSiteId) {
      showMessage('Select a site to view the daily report', 'error');
      return;
    }
    setReportLoading(true);
    try {
      const data = await getDailyReport(reportSiteId, reportDate);
      setReport(data.summary);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load report', 'error');
    } finally {
      setReportLoading(false);
    }
  }

  function statusBadge(status: string) {
    const map: Record<string, string> = {
      PRESENT: 'badge-success',
      ABSENT: 'badge-danger',
      LATE: 'badge-warning',
      LEAVE: 'badge-info',
      HALF_DAY: 'badge-warning',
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
            <Calendar size={20} color="#f59e0b" /> Attendance Management
          </div>
          <button className="btn btn-primary" onClick={handleAdd} disabled={loading}>
            <Plus size={16} /> Record Attendance
          </button>
        </div>

        {/* Daily report */}
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Daily Report</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Construction Site</label>
              <select className="select" value={reportSiteId} onChange={(e) => setReportSiteId(e.target.value)}>
                <option value="">Select site</option>
                {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Date</label>
              <input className="input" type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} />
            </div>
            <div>
              <button className="btn btn-secondary" onClick={loadReport} disabled={reportLoading}>
                {reportLoading ? 'Loading...' : 'View Report'}
              </button>
            </div>
          </div>

          {report && (
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginTop: 16, paddingTop: 16, borderTop: '1px solid #e5e7eb' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Total Records</div>
                <div style={{ fontSize: 20, fontWeight: 600 }}>{report.total}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#065f46' }}>Present</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: '#065f46' }}>{report.present}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#991b1b' }}>Absent</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: '#991b1b' }}>{report.absent}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#92400e' }}>Late</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: '#92400e' }}>{report.late}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#1e40af' }}>Total Hours</div>
                <div style={{ fontSize: 20, fontWeight: 600 }}>{report.totalWorkingHours}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#1e40af' }}>Overtime</div>
                <div style={{ fontSize: 20, fontWeight: 600 }}>{report.totalOvertimeHours}</div>
              </div>
            </div>
          )}
        </div>

        {/* Attendance Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Attendance Records</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select className="select" style={{ width: 'auto' }} value={filters.siteId || ''} onChange={handleSiteFilter}>
                <option value="">All Sites</option>
                {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select className="select" style={{ width: 'auto' }} value={filters.workerId || ''} onChange={handleWorkerFilter}>
                <option value="">All Workers</option>
                {workers.map((w) => <option key={w.id} value={w.id}>{w.firstName} {w.lastName}</option>)}
              </select>
              <select className="select" style={{ width: 'auto' }} value={filters.status || ''} onChange={handleStatusFilter}>
                <option value="">All Statuses</option>
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LATE">Late</option>
                <option value="LEAVE">Leave</option>
                <option value="HALF_DAY">Half Day</option>
              </select>
              <input className="input" type="date" value={filters.date || ''} onChange={handleDateFilter} style={{ width: 150 }} />
              <input className="input" placeholder="Search worker name or code" value={filters.search || ''} onChange={handleSearchChange} style={{ width: 200 }} />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Worker</th>
                  <th>Site</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours</th>
                  <th>Overtime</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 30 }}>Loading attendance...</td></tr>
                ) : records.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No attendance records found.</td></tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontSize: 12 }}>{new Date(r.date).toLocaleDateString()}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{r.worker.firstName} {r.worker.lastName}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{r.worker.employeeCode}</div>
                      </td>
                      <td>{r.site?.name || '—'}</td>
                      <td>{statusBadge(r.status)}</td>
                      <td style={{ fontSize: 12 }}>{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                      <td style={{ fontSize: 12 }}>{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                      <td style={{ fontSize: 12 }}>{r.workingHours ?? '—'}</td>
                      <td style={{ fontSize: 12 }}>{r.overtimeHours ?? '—'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 13 }} onClick={() => handleEdit(r.id)} disabled={loading}>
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
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} records</span>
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
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{editMode ? 'Edit Attendance' : 'Record Attendance'}</h3>
              <button className="btn btn-danger" style={{ padding: 6 }} onClick={() => setOpenModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Worker</label>
                  <select className="select" value={form.workerId} onChange={(e) => handleWorkerChange(e.target.value)} required disabled={editMode}>
                    <option value="">Select worker</option>
                    {workers.map((w) => <option key={w.id} value={w.id}>{w.firstName} {w.lastName} ({w.employeeCode})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Construction Site</label>
                  <select className="select" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })} required disabled={editMode}>
                    <option value="">Select site</option>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required disabled={editMode} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} required>
                    <option value="PRESENT">Present</option>
                    <option value="ABSENT">Absent</option>
                    <option value="LATE">Late</option>
                    <option value="LEAVE">Leave</option>
                    <option value="HALF_DAY">Half Day</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Check In Time</label>
                  <input className="input" type="time" value={form.checkInTime} onChange={(e) => setForm({ ...form, checkInTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Check Out Time</label>
                  <input className="input" type="time" value={form.checkOutTime} onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })} />
                </div>
              </div>
              <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>
                Working hours and overtime are calculated automatically from check-in and check-out times (over 8 hours counts as overtime).
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button className="btn btn-secondary" type="button" onClick={() => setOpenModal(false)}>Cancel</button>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editMode ? 'Update Attendance' : 'Record Attendance')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
