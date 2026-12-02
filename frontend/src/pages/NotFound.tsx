import { Link } from 'react-router-dom';
import { HardHat, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="login-page">
      <div className="login-card" style={{ textAlign: 'center' }}>
        <AlertTriangle size={48} color="#f59e0b" />
        <h1 style={{ textAlign: 'center', marginTop: 12 }}>Page not found</h1>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 24 }}>
          We couldn't find the page you're looking for.
        </p>
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
          <HardHat size={16} /> Back to home
        </Link>
        <div style={{ marginTop: 12, fontSize: 13, color: '#9ca3af' }}>
          BuildTrack · Construction Site & Workforce Management
        </div>
      </div>
    </div>
  );
}
