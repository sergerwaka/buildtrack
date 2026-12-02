import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Mail, HardHat } from 'lucide-react';
import api from '../services/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [message, setMessage] = useState({ text: '', type: 'success' as 'success' | 'error' });

  if (!token) {
    return (
      <div className="login-page">
        <div className="login-card">
          <HardHat size={40} color="#f59e0b" />
          <h1 style={{ textAlign: 'center' }}>Invalid reset link</h1>
          <p style={{ textAlign: 'center', color: '#6b7280' }}>
            This reset link is missing a token. Please request a new one.
          </p>
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <a href="/forgot-password" style={{ color: '#f59e0b', textDecoration: 'none' }}>
              Request a new reset link
            </a>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setMessage({ text: 'Please enter and confirm your new password.', type: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      setMessage({ text: 'Passwords do not match.', type: 'error' });
      return;
    }
    if (password.length < 8) {
      setMessage({ text: 'New password must be at least 8 characters.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setMessage({ text: 'Password reset successfully. You can now sign in.', type: 'success' });
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Reset failed. The link may have expired.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <Mail size={40} color="#f59e0b" />
        </div>
        <h1 style={{ textAlign: 'center' }}>Reset your password</h1>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 20 }}>
          Enter your new password below.
        </p>
        {message.text && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', marginBottom: 16,
            background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
            color: message.type === 'success' ? '#065f46' : '#991b1b',
            fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            {message.type === 'success' ? <Mail size={16} /> : <EyeOff size={16} />}
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 10, top: 9, background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              className="input"
              type={showPw ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
            />
          </div>
          <button
            className={`btn btn-primary ${loading ? 'loading' : ''}`}
            style={{ width: '100%', marginTop: 12, justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? 'Resetting...' : 'Reset password'}
          </button>
        </form>
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 13 }}>
          <a href="/login" style={{ color: '#f59e0b', textDecoration: 'none' }}>
            ← Back to sign in
          </a>
        </div>
      </div>
    </div>
  );
}
