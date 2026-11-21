import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import api from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message || 'If the email exists, a reset link has been sent.');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Request failed.');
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
        <h1 style={{ textAlign: 'center' }}>Forgot password</h1>
        <p style={{ textAlign: 'center' }}>Enter your email to receive a reset link.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
          </div>
          {error && <div className="error-text">{error}</div>}
          {message && <div style={{ color: '#065f46', fontSize: 13, marginTop: 8 }}>{message}</div>}
          <button className={`btn btn-primary ${loading ? 'loading' : ''}`} style={{ width: '100%', marginTop: 12, justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 13 }}>
          <Link to="/login">Back to login</Link>
        </div>
      </div>
    </div>
  );
}
