import { useState, useEffect } from 'react';
import { ScrollText, CheckCircle, XCircle } from 'lucide-react';
import {
  listAuditLogs,
  type AuditLog,
  type AuditLogFilters,
} from '../services/audit-logs';
import { listUsers } from '../services/users';
import type { UserRecord } from '../services/users';

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [filters, setFilters] = useState<AuditLogFilters>({ page: 1, limit: 20 });
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  useEffect(() => {
    (async () => {
      try {
        const userData = await listUsers({ limit: 100 });
        setUsers(userData.items);
      } catch {
        // ignore
      }
    })();
  }, []);

  async function loadLogs() {
    setLoading(true);
    try {
      const data = await listAuditLogs(filters);
      setLogs(data.items);
      setPagination(data.pagination);
    } catch (err: any) {
      showMessage(err?.response?.data?.message || 'Failed to load audit logs', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
  }, [filters.page, filters.limit, filters.userId, filters.action, filters.resource, filters.resourceId, filters.from, filters.to]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: 'success' }), 5000);
  }

  function handleUserFilter(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilters({ ...filters, page: 1, userId: e.target.value || undefined });
  }

  function handleActionFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, action: e.target.value || undefined });
  }

  function handleResourceFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, resource: e.target.value || undefined });
  }

  function handleFromFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, from: e.target.value || undefined });
  }

  function handleToFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters({ ...filters, page: 1, to: e.target.value || undefined });
  }

  function handlePageChange(page: number) {
    setFilters({ ...filters, page });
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

        <div style={{ fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <ScrollText size={20} color="#f59e0b" /> Audit Logs
        </div>

        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>User</label>
              <select className="select" value={filters.userId || ''} onChange={handleUserFilter}>
                <option value="">All users</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Action</label>
              <input className="input" placeholder="e.g. CREATE" value={filters.action || ''} onChange={handleActionFilter} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Resource</label>
              <input className="input" placeholder="e.g. Worker" value={filters.resource || ''} onChange={handleResourceFilter} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>From</label>
              <input className="input" type="date" value={filters.from || ''} onChange={handleFromFilter} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>To</label>
              <input className="input" type="date" value={filters.to || ''} onChange={handleToFilter} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Resource ID</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30 }}>Loading audit logs...</td></tr>
                ) : logs.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No audit logs found.</td></tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{new Date(log.createdAt).toLocaleString()}</td>
                      <td>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{log.user?.firstName} {log.user?.lastName}</div>
                        <div style={{ fontSize: 11, color: '#6b7280' }}>{log.user?.email}</div>
                      </td>
                      <td><span className="badge badge-info">{log.action}</span></td>
                      <td>{log.resource}</td>
                      <td style={{ fontSize: 11, color: '#6b7280', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.resourceId || '—'}</td>
                      <td style={{ fontSize: 11, maxWidth: 260 }}>
                        {log.details ? (
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '2px 8px', fontSize: 11 }}
                            onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                          >
                            {expanded === log.id ? 'Hide' : 'View'}
                          </button>
                        ) : '—'}
                        {expanded === log.id && log.details && (
                          <pre style={{ marginTop: 6, padding: 8, background: '#f9fafb', borderRadius: 6, fontSize: 11, overflowX: 'auto', maxHeight: 160 }}>
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.total > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13, color: '#6b7280', flexWrap: 'wrap', gap: 8 }}>
              <span>Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} logs</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary" disabled={pagination.page === 1 || loading} onClick={() => handlePageChange(pagination.page - 1)}>Prev</button>
                <span style={{ fontWeight: 600 }}>Page {pagination.page} of {pagination.pages}</span>
                <button className="btn btn-secondary" disabled={pagination.page >= pagination.pages || loading} onClick={() => handlePageChange(pagination.page + 1)}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
