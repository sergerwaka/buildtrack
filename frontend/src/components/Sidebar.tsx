import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Users, ClipboardList, CheckSquare, DollarSign, FileText, Building2, BarChart3, ScrollText, Settings, LogOut, HardHat, Package, FolderKanban } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles?: string[];
}

interface Props {
  open?: boolean;
  onNavigate?: () => void;
}

const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: <Home size={18} /> },
  { to: '/workers', label: 'Workers', icon: <Users size={18} /> },
  { to: '/attendance', label: 'Attendance', icon: <ClipboardList size={18} /> },
  { to: '/tasks', label: 'Tasks', icon: <CheckSquare size={18} /> },
  { to: '/payments', label: 'Payments', icon: <DollarSign size={18} /> },
  { to: '/payroll', label: 'Payroll', icon: <FileText size={18} /> },
  { to: '/projects', label: 'Projects', icon: <FolderKanban size={18} /> },
  { to: '/sites', label: 'Construction Sites', icon: <Building2 size={18} /> },
  { to: '/equipment', label: 'Equipment', icon: <HardHat size={18} /> },
  { to: '/materials', label: 'Materials', icon: <Package size={18} /> },
  { to: '/reports', label: 'Reports', icon: <BarChart3 size={18} /> },
  { to: '/audit-logs', label: 'Audit Logs', icon: <ScrollText size={18} />, roles: ['SUPER_ADMIN', 'ADMIN'] },
  { to: '/users', label: 'User Management', icon: <Users size={18} />, roles: ['SUPER_ADMIN', 'ADMIN'] },
  { to: '/settings', label: 'Settings', icon: <Settings size={18} /> },
];

export default function Sidebar({ open, onNavigate }: Props) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className={`sidebar${open ? ' open' : ''}`}>
      <div className="sidebar-brand">
        <img src="/images/logo.svg" alt="BuildTrack" style={{ height: 24 }} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        <HardHat size={22} /> BuildTrack
      </div>
      <nav className="sidebar-nav">
        {navItems
          .filter((item) => !item.roles || (user && item.roles.includes(user.role)))
          .map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={location.pathname === item.to ? 'active' : ''}
              onClick={onNavigate}
            >
              {item.icon} {item.label}
            </Link>
          ))}
      </nav>
      <div className="sidebar-footer">
        <button onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}
