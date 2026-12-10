import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    collegeName: '', department: '', graduationYear: '',
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return setError('Full name is required.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setBusy(true);
    setError(null);
    try {
      const payload = { ...form, graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined };
      await register(payload);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-500 text-white"><Target className="h-5 w-5" /></span>
            <span className="text-xl font-bold text-navy-900">CareerTrack</span>
          </Link>
        </div>
        <form onSubmit={submit} className="card space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Create your student account</h2>
            <p className="mt-1 text-sm text-slate-500">Start tracking applications, skills and interviews in minutes.</p>
          </div>
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Full Name *</label>
              <input className="input-field" value={form.fullName} onChange={set('fullName')} placeholder="e.g. Priya Sharma" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Email *</label>
              <input type="email" className="input-field" value={form.email} onChange={set('email')} placeholder="you@college.edu" />
            </div>
            <div>
              <label className="label">Password *</label>
              <input type="password" className="input-field" value={form.password} onChange={set('password')} placeholder="Min 8 characters" />
            </div>
            <div>
              <label className="label">Confirm Password *</label>
              <input type="password" className="input-field" value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Repeat password" />
            </div>
            <div>
              <label className="label">College</label>
              <input className="input-field" value={form.collegeName} onChange={set('collegeName')} placeholder="e.g. RV College of Engineering" />
            </div>
            <div>
              <label className="label">Department</label>
              <input className="input-field" value={form.department} onChange={set('department')} placeholder="e.g. CSE" />
            </div>
            <div>
              <label className="label">Graduation Year</label>
              <input type="number" min="2000" max="2100" className="input-field" value={form.graduationYear} onChange={set('graduationYear')} placeholder="e.g. 2026" />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create Account'}</button>
          <p className="text-center text-sm text-slate-500">
            Already have an account? <Link to="/login" className="font-semibold text-royal-600 hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
