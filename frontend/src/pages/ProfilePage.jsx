import { useState } from 'react';
import { User, GraduationCap, Link2, Save } from 'lucide-react';
import Toast from '../components/ui/Toast';
import { updateProfile } from '../services/dataService';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ ...user });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        fullName: form.fullName, phone: form.phone, collegeName: form.collegeName,
        degree: form.degree, department: form.department,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
        cgpa: form.cgpa === '' || form.cgpa === null ? null : Number(form.cgpa),
        githubUrl: form.githubUrl, linkedinUrl: form.linkedinUrl,
        portfolioUrl: form.portfolioUrl,
      };
      if (resumeFile) {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value !== undefined && value !== null) formData.append(key, String(value));
        });
        formData.append('resume', resumeFile);
        await updateProfile(formData);
      } else {
        await updateProfile(payload);
      }
      await refreshUser();
      setToast({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      <section className="card space-y-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800"><User className="h-5 w-5 text-royal-500" /> Personal Information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full Name</label><input className="input-field" value={form.fullName || ''} onChange={set('fullName')} /></div>
          <div><label className="label">Email (read-only)</label><input className="input-field bg-gray-50" value={user.email} disabled /></div>
          <div><label className="label">Phone</label><input className="input-field" value={form.phone || ''} onChange={set('phone')} /></div>
          <div><label className="label">CGPA (0–10)</label><input type="number" step="0.01" min="0" max="10" className="input-field" value={form.cgpa ?? ''} onChange={set('cgpa')} /></div>
        </div>
      </section>

      <section className="card space-y-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800"><GraduationCap className="h-5 w-5 text-teal-600" /> Academics</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">College</label><input className="input-field" value={form.collegeName || ''} onChange={set('collegeName')} /></div>
          <div><label className="label">Degree</label><input className="input-field" value={form.degree || ''} onChange={set('degree')} placeholder="e.g. B.E." /></div>
          <div><label className="label">Department</label><input className="input-field" value={form.department || ''} onChange={set('department')} /></div>
          <div><label className="label">Graduation Year</label><input type="number" min="2000" max="2100" className="input-field" value={form.graduationYear || ''} onChange={set('graduationYear')} /></div>
        </div>
      </section>

      <section className="card space-y-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800"><Link2 className="h-5 w-5 text-purple-500" /> Links</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">GitHub</label><input className="input-field" value={form.githubUrl || ''} onChange={set('githubUrl')} placeholder="https://github.com/…" /></div>
          <div><label className="label">LinkedIn</label><input className="input-field" value={form.linkedinUrl || ''} onChange={set('linkedinUrl')} placeholder="https://linkedin.com/in/…" /></div>
          <div><label className="label">Portfolio</label><input className="input-field" value={form.portfolioUrl || ''} onChange={set('portfolioUrl')} /></div>
          <div className="sm:col-span-2">
            <label className="label">Resume PDF</label>
            <input type="file" accept="application/pdf,.pdf" className="input-field" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
            {user.resumeFileName && <p className="mt-1 text-xs text-slate-500">Current: {user.resumeFileName}</p>}
          </div>
        </div>
      </section>

      <button type="submit" className="btn-primary" disabled={busy}><Save className="h-4 w-4" /> {busy ? 'Saving…' : 'Save Profile'}</button>
      <Toast {...toast} onClose={() => setToast(null)} />
    </form>
  );
}
