import { useEffect, useState } from 'react';
import DashboardCard from '../components/DashboardCard';
import { Users, UserCheck, UserX, ClipboardList, CheckSquare, DollarSign, Building2, Package } from 'lucide-react';
import api from '../services/api';

interface DashData {
  workers: { total: number; active: number };
  projects: { total: number; active: number };
  sites: { total: number };
  payments: { pendingCount: number; pendingAmount: number };
  materials: { total: number };
  attendanceToday: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const d = data || { workers: { total: 0, active: 0 }, projects: { total: 0, active: 0 }, sites: { total: 0 }, payments: { pendingCount: 0, pendingAmount: 0 }, materials: { total: 0 }, attendanceToday: 0 };

  return (
    <>
      <div className="content">
        {loading ? (
          <div className="card">Loading dashboard...</div>
        ) : (
          <>
            <div className="card-grid">
              <DashboardCard icon={Users} label="Total Workers" value={d.workers.total} />
              <DashboardCard icon={UserCheck} label="Active Workers" value={d.workers.active} color="#10b981" />
              <DashboardCard icon={UserX} label="Present Today" value={d.attendanceToday} color="#3b82f6" />
              <DashboardCard icon={ClipboardList} label="Pending Tasks" value={d.projects.active} color="#f59e0b" />
              <DashboardCard icon={CheckSquare} label="Active Projects" value={d.projects.active} color="#10b981" />
              <DashboardCard icon={DollarSign} label="Pending Payments" value={d.payments.pendingCount} color="#ef4444" />
              <DashboardCard icon={Building2} label="Active Sites" value={d.sites.total} color="#8b5cf6" />
              <DashboardCard icon={Package} label="Materials" value={d.materials.total} color="#06b6d4" />
            </div>
            <div className="card-grid">
              <div className="card chart-card">
                <h3 style={{ marginBottom: 12 }}>Weekly Attendance</h3>
                <p style={{ color: '#6b7280', fontSize: 13 }}>Attendance trends are available in the Attendance and Reports sections.</p>
              </div>
              <div className="card chart-card">
                <h3 style={{ marginBottom: 12 }}>Task Completion</h3>
                <p style={{ color: '#6b7280', fontSize: 13 }}>Track task progress in the Tasks section.</p>
              </div>
            </div>
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Recent Activity</h3>
              <p style={{ color: '#6b7280', fontSize: 13 }}>Recent activity will appear here once your team starts logging attendance, tasks and payments.</p>
            </div>
          </>
        )}
      </div>
    </>
  );
}
