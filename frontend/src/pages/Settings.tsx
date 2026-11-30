import { useState } from 'react';
import { Settings as SettingsIcon, Mail, CheckCircle, XCircle } from 'lucide-react';
import { changePassword, changeEmail } from '../services/auth';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newEmail !== confirmEmail) {
      setMessage({ text: 'New emails do not match', type: 'error' });
      return;
    }
    setEmailLoading(true);
    try {
      await changeEmail(emailCurrentPassword, newEmail);
      await refreshUser();
      setMessage({ text: 'Email changed successfully', type: 'success' });
      setEmailCurrentPassword('');
      setNewEmail('');
      setConfirmEmail('');
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Email change failed', type: 'error' });
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ text: 'New passwords do not match', type: 'error' });
      return;
    }
    if (newPassword.length < 8) {
      setMessage({ text: 'New password must be at least 8 characters', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setMessage({ text: 'Password changed successfully', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Password change failed', type: 'error' });
    } finally {
      setLoading(false);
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

        <div style={{ fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <SettingsIcon size={20} color="#f59e0b" /> Settings
        </div>

        <div className="card" style={{ padding: 20, marginBottom: 20, maxWidth: 600 }}>
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Account Profile</h3>
          <div style={{ fontSize: 14, color: '#6b7280' }}>
            <div><strong>Name:</strong> {user?.firstName} {user?.lastName}</div>
            <div><strong>Email:</strong> {user?.email}</div>
            <div><strong>Role:</strong> {user?.role}</div>
            <div><strong>Status:</strong> {user?.status}</div>
          </div>
        </div>

        <div className="card" style={{ padding: 20, marginBottom: 20, maxWidth: 600 }}>
          <h3 style={{ marginBottom: 12, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Mail size={16} color="#f59e0b" /> Change Email
          </h3>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>
            Current email: <strong>{user?.email}</strong>
          </p>
          <form onSubmit={handleEmailSubmit}>
            <div className="form-group">
              <label>Current Password</label>
              <input className="input" type="password" value={emailCurrentPassword} onChange={(e) => setEmailCurrentPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>New Email</label>
              <input className="input" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Confirm New Email</label>
              <input className="input" type="email" value={confirmEmail} onChange={(e) => setConfirmEmail(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" type="submit" disabled={emailLoading}>
                {emailLoading ? 'Changing...' : 'Change Email'}
              </button>
            </div>
          </form>
        </div>

        <div className="card" style={{ padding: 20, maxWidth: 600 }}>
          <h3 style={{ marginBottom: 12, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <SettingsIcon size={16} color="#f59e0b" /> Change Password
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Current Password</label>
              <input className="input" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input className="input" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
