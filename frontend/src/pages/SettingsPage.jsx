import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="card">
        <h3 className="text-base font-semibold text-slate-800">Account</h3>
        <p className="mt-1 text-sm text-slate-500">Signed in as <span className="font-semibold text-slate-700">{user?.email}</span> ({user?.role}).</p>
        <button onClick={handleLogout} className="btn-danger mt-4"><LogOut className="h-4 w-4" /> Logout</button>
      </section>

      <section className="card">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800"><ShieldCheck className="h-5 w-5 text-emerald-500" /> Security</h3>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li>• Your session uses a JWT token that expires automatically after 7 days.</li>
          <li>• Passwords are hashed with bcrypt — they are never stored or transmitted in plain text.</li>
          <li>• You can only ever access your own applications, skills, interviews and tasks.</li>
        </ul>
      </section>

      <section className="card">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800"><Info className="h-5 w-5 text-royal-500" /> About CareerTrack</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          CareerTrack is a centralized placement & career management platform for students:
          application tracking, an opportunities portal, skills and preparation trackers,
          an interview scheduler, and live analytics generated from your own data.
        </p>
        <p className="mt-2 text-xs text-slate-400">Version 1.0.0</p>
      </section>
    </div>
  );
}
