import { useState, useEffect } from 'react';
import { Bell, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { listAuditLogs } from '../services/audit-logs';

interface Props {
  title: string;
  onMenuClick?: () => void;
}

export default function Header({ title, onMenuClick }: Props) {
  const { user } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);

  useEffect(() => {
    if (notificationsOpen) {
      loadNotifications();
    }
  }, [notificationsOpen]);

  async function loadNotifications() {
    setNotifLoading(true);
    try {
      const data = await listAuditLogs({ page: 1, limit: 10 });
      setNotifications(data.items);
    } catch {
      setNotifications([]);
    } finally {
      setNotifLoading(false);
    }
  }

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="mobile-toggle btn btn-secondary" onClick={onMenuClick} style={{ padding: 6 }} aria-label="Open menu">
          <Menu size={18} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
        <button
          className="btn btn-secondary"
          style={{ padding: 6, position: 'relative' }}
          title="Notifications"
          aria-label="Notifications"
          aria-haspopup="true"
          aria-expanded={notificationsOpen}
          onClick={() => setNotificationsOpen((open) => !open)}
        >
          <Bell size={18} />
          {notifications.length > 0 && (
            <span style={{
              position: 'absolute', top: 2, right: 2, width: 8, height: 8,
              background: '#f59e0b', borderRadius: '50%', display: 'block',
            }} />
          )}
        </button>
        {notificationsOpen && (
          <div style={{
            position: 'absolute', top: 42, right: 0, width: 320, background: '#fff',
            border: '1px solid var(--color-border)', borderRadius: 8, boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            zIndex: 100, padding: 8,
          }}>
            <div style={{ padding: 8, fontSize: 13, fontWeight: 700, color: '#1f2937', borderBottom: '1px solid #e5e7eb', marginBottom: 6 }}>
              Recent Activity
            </div>
            {notifLoading ? (
              <div style={{ padding: 12, color: '#6b7280', fontSize: 13 }}>Loading...</div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: 12, color: '#6b7280', fontSize: 13, textAlign: 'center' }}>
                No recent activity.
              </div>
            ) : (
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{ padding: 8, borderBottom: '1px solid #f3f4f6', fontSize: 12, cursor: 'pointer' }}
                  >
                    <div style={{ fontWeight: 600, color: '#1f2937', marginBottom: 2 }}>
                      {n.user?.firstName} {n.user?.lastName} {n.action}
                    </div>
                    <div style={{ color: '#6b7280' }}>{n.resource}{n.resourceId ? ` · #${n.resourceId}` : ''}</div>
                    <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 2 }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div style={{ padding: 6, borderTop: '1px solid #f3f4f6', textAlign: 'right' }}>
              <button
                onClick={() => setNotificationsOpen(false)}
                style={{ background: 'none', border: 'none', color: '#f59e0b', cursor: 'pointer', fontSize: 12, padding: 4 }}
              >
                <X size={14} style={{ marginRight: 4 }} /> Close
              </button>
            </div>
          </div>
        )}
        {user && (
          <div style={{ fontSize: 14, color: '#6b7280' }}>
            {user.firstName} {user.lastName} <span style={{ color: '#f59e0b', fontWeight: 600 }}>({user.role})</span>
          </div>
        )}
      </div>
    </header>
  );
}
