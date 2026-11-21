import { Bell, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Props {
  title: string;
  onMenuClick?: () => void;
}

export default function Header({ title, onMenuClick }: Props) {
  const { user } = useAuth();
  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="mobile-toggle btn btn-secondary" onClick={onMenuClick} style={{ padding: 6 }}>
          <Menu size={18} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button className="btn btn-secondary" style={{ padding: 6 }} title="Notifications">
          <Bell size={18} />
        </button>
        {user && (
          <div style={{ fontSize: 14, color: '#6b7280' }}>
            {user.firstName} {user.lastName} <span style={{ color: '#f59e0b', fontWeight: 600 }}>({user.role})</span>
          </div>
        )}
      </div>
    </header>
  );
}
