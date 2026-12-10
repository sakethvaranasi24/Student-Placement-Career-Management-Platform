import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setError('Please enter both email and password.');
    setBusy(true);
    setError(null);
    try {
      const user = await login(form);
      const from = location.state?.from?.pathname;
      navigate(from || (user.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-500 text-white"><Target className="h-5 w-5" /></span>
            <span className="text-xl font-bold text-navy-900">CareerTrack</span>
          </Link>
        </div>
        <form onSubmit={submit} className="card space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Log in to continue tracking your placement journey.</p>
          </div>
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@college.edu" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
          <p className="text-center text-sm text-slate-500">
            New to CareerTrack? <Link to="/register" className="font-semibold text-royal-600 hover:underline">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
