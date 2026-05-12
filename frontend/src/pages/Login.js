import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin, register as apiRegister } from '../api';
import { useAuth } from '../auth';
import { colors, ui } from '../theme';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('admin@stockflow.com');
  const [password, setPassword] = useState('admin123');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const fn = mode === 'login' ? apiLogin : apiRegister;
      const payload = mode === 'login' ? { email, password } : { email, password, name };
      const { data } = await fn(payload);
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <div style={styles.logo}>📦</div>
          <div style={styles.brandText}>
            <div style={styles.brandName}>StockFlow</div>
            <div style={styles.brandTag}>Inventory Management Platform</div>
          </div>
        </div>

        <h2 style={styles.title}>{mode === 'login' ? 'Sign in to your account' : 'Create an account'}</h2>
        <p style={styles.subtitle}>{mode === 'login' ? 'Welcome back. Please enter your details.' : 'Get started in seconds.'}</p>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div style={{ marginBottom: 14 }}>
              <label style={ui.label}>Full Name</label>
              <input style={ui.input} required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <label style={ui.label}>Email</label>
            <input style={ui.input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={ui.label}>Password</label>
            <input style={ui.input} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={loading} style={{ ...ui.btnPrimary, width: '100%', padding: 12, fontSize: 15, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={styles.switch}>
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} style={styles.switchBtn}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </div>

        {mode === 'login' && (
          <div style={styles.demo}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Demo credentials</div>
            <div>admin@stockflow.com / admin123</div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  wrap: { minHeight: '100vh', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { background: '#fff', borderRadius: 16, padding: 40, width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.25)' },
  brand: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 },
  logo: { fontSize: 32, background: '#eef2ff', width: 48, height: 48, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandText: {},
  brandName: { fontSize: 18, fontWeight: 700, color: colors.text },
  brandTag: { fontSize: 12, color: colors.textMuted },
  title: { fontSize: 22, fontWeight: 700, color: colors.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: colors.textMuted, marginBottom: 24 },
  error: { background: colors.dangerBg, color: colors.dangerText, padding: 10, borderRadius: 8, fontSize: 13, marginBottom: 14 },
  switch: { textAlign: 'center', marginTop: 18, fontSize: 14, color: colors.textMuted },
  switchBtn: { background: 'none', border: 'none', color: colors.primary, fontWeight: 600, cursor: 'pointer', marginLeft: 6, fontSize: 14 },
  demo: { marginTop: 24, padding: 12, background: '#f1f5f9', borderRadius: 8, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
};
