import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Workers from './pages/Workers';
import Attendance from './pages/Attendance';
import Tasks from './pages/Tasks';
import Payments from './pages/Payments';
import Payroll from './pages/Payroll';
import Projects from './pages/Projects';
import Sites from './pages/Sites';
import Equipment from './pages/Equipment';
import Materials from './pages/Materials';
import Reports from './pages/Reports';
import AuditLogs from './pages/AuditLogs';
import Users from './pages/Users';
import Settings from './pages/Settings';
import './styles/global.css';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/workers': 'Workers',
  '/attendance': 'Attendance',
  '/tasks': 'Tasks',
  '/payments': 'Payments',
  '/payroll': 'Payroll',
  '/projects': 'Projects',
  '/sites': 'Construction Sites',
  '/equipment': 'Equipment',
  '/materials': 'Materials',
  '/reports': 'Reports',
  '/audit-logs': 'Audit Logs',
  '/users': 'User Management',
  '/settings': 'Settings',
};

function AppLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="main">
        <Header
          title={pageTitles[location.pathname] || 'BuildTrack'}
          onMenuClick={() => setSidebarOpen((open) => !open)}
        />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/workers" element={<Workers />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/payroll" element={<Payroll />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/sites" element={<Sites />} />
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/materials" element={<Materials />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/users" element={<Users />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/*" element={<AppLayout />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
