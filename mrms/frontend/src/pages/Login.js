import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="brand">🏥 CareTrack</div>
          <div className="sub">Medical Record Management System</div>
        </div>
        <h2 className="login-title">Sign in to your account</h2>

        <div className="login-hint">
          <strong>Admin:</strong> admin@caretrack.com / admin123<br />
          <strong>Clinician:</strong> clinician@caretrack.com / clinic123<br />
          <strong>Receptionist:</strong> receptionist@caretrack.com / recept123
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Email address<span className="req">*</span></label>
            <input className="form-control" type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="you@caretrack.com" required />
          </div>
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Password<span className="req">*</span></label>
            <input className="form-control" type="password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
            type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
