import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, MapPin, IndianRupee, CalendarDays } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Toast from '../components/ui/Toast';
import useApiData from '../hooks/useApiData';
import { getApplication, deleteApplication } from '../services/dataService';
import { formatDate } from '../utils/format';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useApiData(() => getApplication(id), [id]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const doDelete = async () => {
    setBusy(true);
    try {
      await deleteApplication(id);
      navigate('/applications');
    } catch (e) {
      setToast({ type: 'error', message: e.message });
      setBusy(false);
      setConfirm(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <div className="card"><p className="text-sm text-red-600">{error}</p></div>;
  const app = data?.data;
  if (!app) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/applications" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-royal-600">
        <ArrowLeft className="h-4 w-4" /> Back to Applications
      </Link>

      <div className="card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{app.companyName}</h2>
            <p className="mt-1 text-base text-slate-600">{app.jobTitle} · {app.employmentType}</p>
            <div className="mt-3"><StatusBadge status={app.status} /></div>
          </div>
          <div className="flex gap-2">
            <Link to={`/applications/${app._id}/edit`} className="btn-secondary"><Pencil className="h-4 w-4" /> Edit</Link>
            <button onClick={() => setConfirm(true)} className="btn-danger"><Trash2 className="h-4 w-4" /> Delete</button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" /> Location</p><p className="mt-1 text-sm font-semibold text-slate-800">{app.location || '—'}</p></div>
          <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><IndianRupee className="h-3.5 w-3.5" /> Salary / Stipend</p><p className="mt-1 text-sm font-semibold text-slate-800">{app.salary || '—'}</p></div>
          <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><CalendarDays className="h-3.5 w-3.5" /> Applied On</p><p className="mt-1 text-sm font-semibold text-slate-800">{formatDate(app.applicationDate)}</p></div>
        </div>

        {app.requiredSkills?.length > 0 && (
          <div className="mt-6">
            <p className="label">Required Skills</p>
            <div className="flex flex-wrap gap-2">
              {app.requiredSkills.map((s) => (
                <span key={s} className="rounded-full bg-royal-500/10 px-3 py-1 text-xs font-semibold text-royal-600">{s}</span>
              ))}
            </div>
          </div>
        )}

        {app.extractedSkills?.length > 0 && (
          <div className="mt-6">
            <p className="label">Skills Extracted from Resume</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {app.extractedSkills.map((skill) => (
                <span key={skill} className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">{skill}</span>
              ))}
            </div>
          </div>
        )}

        {app.skillMatchScore != null && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Required Skill Match</p>
            <p className="mt-1 text-2xl font-bold text-royal-600">{app.skillMatchScore}%</p>
            {app.matchedSkills?.length > 0 && (
              <p className="mt-2 text-sm text-slate-600">Matched: {app.matchedSkills.join(', ')}</p>
            )}
            {app.missingSkills?.length > 0 && (
              <p className="mt-1 text-sm text-red-600">Missing: {app.missingSkills.join(', ')}</p>
            )}
          </div>
        )}

        {app.jobDescription && (
          <div className="mt-6">
            <p className="label">Job Description</p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{app.jobDescription}</p>
          </div>
        )}

        {app.notes && (
          <div className="mt-6">
            <p className="label">Notes</p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{app.notes}</p>
          </div>
        )}

        {app.resumeFilePath && (
          <a href={`${import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api$/, '') : 'http://127.0.0.1:5000'}${app.resumeFilePath}`} target="_blank" rel="noreferrer" className="btn-secondary mt-4 ml-3">
            View Submitted Resume
          </a>
        )}
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">Admin Suitability Review</p>
          <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${app.adminReview?.status === 'Suitable' ? 'bg-emerald-100 text-emerald-700' : app.adminReview?.status === 'Not Suitable' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
            {app.adminReview?.status || 'Pending'}
          </p>
          {app.adminReview?.score != null && <p className="mt-2 text-sm text-slate-600">Suitability score: {app.adminReview.score}/100</p>}
          {app.adminReview?.notes && <p className="mt-2 text-sm text-slate-600">{app.adminReview.notes}</p>}
        </div>
      </div>

      <ConfirmationModal open={confirm} title="Delete application?" message={`This will permanently delete your application to ${app.companyName}.`} onConfirm={doDelete} onCancel={() => setConfirm(false)} busy={busy} />
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
