import { useState } from 'react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import SearchBar from '../../components/ui/SearchBar';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Toast from '../../components/ui/Toast';
import useApiData from '../../hooks/useApiData';
import { getAdminApplications, reviewAdminApplication } from '../../services/dataService';
import { APPLICATION_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/format';
import { Briefcase } from 'lucide-react';

export default function AdminApplicationsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);
  const { data, loading, error, refetch } = useApiData(
    () => getAdminApplications({ search, status, page, limit: 10 }),
    [search, status, page]
  );

  const draft = (app) => drafts[app._id] || {
    status: app.adminReview?.status || 'Pending',
    score: app.adminReview?.score ?? '',
    notes: app.adminReview?.notes || '',
  };

  const updateDraft = (app, field, value) => {
    setDrafts((current) => ({ ...current, [app._id]: { ...draft(app), [field]: value } }));
  };

  const saveReview = async (app) => {
    setBusyId(app._id);
    try {
      await reviewAdminApplication(app._id, draft(app));
      setToast({ type: 'success', message: 'Suitability review saved.' });
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card grid gap-3 sm:grid-cols-3">
        <SearchBar value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search student application..." />
        <FilterDropdown value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={APPLICATION_STATUSES} placeholder="All application statuses" />
      </div>

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !data?.data?.length ? (
        <EmptyState icon={Briefcase} title="No applications found" subtitle="Student submissions appear here immediately after they apply." />
      ) : (
        <>
          <div className="space-y-4">
            {data.data.map((app) => {
              const review = draft(app);
              return (
                <div key={app._id} className="card space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-lg font-bold text-slate-800">{app.companyName}</p>
                      <p className="text-sm text-slate-600">{app.jobTitle} · {app.employmentType}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {app.userId?.fullName || 'Student'} · {app.userId?.email || 'Unknown'}
                        {app.userId?.collegeName ? ` · ${app.userId.collegeName}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{app.status}</span>
                      <p className="mt-2 text-xs text-slate-400">Applied {formatDate(app.applicationDate)}</p>
                    </div>
                  </div>
                  {app.resumeFilePath && (
                    <a href={`${import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api$/, '') : 'http://127.0.0.1:5000'}${app.resumeFilePath}`} target="_blank" rel="noreferrer" className="btn-secondary inline-flex">
                      View Resume
                    </a>
                  )}
                  {app.skillMatchScore != null && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-sm font-semibold text-slate-800">Resume Skill Match: {app.skillMatchScore}%</p>
                      {app.extractedSkills?.length > 0 && <p className="mt-1 text-xs text-slate-600">Extracted: {app.extractedSkills.join(', ')}</p>}
                      {app.matchedSkills?.length > 0 && <p className="mt-1 text-xs text-emerald-700">Matched: {app.matchedSkills.join(', ')}</p>}
                      {app.missingSkills?.length > 0 && <p className="mt-1 text-xs text-red-600">Missing: {app.missingSkills.join(', ')}</p>}
                    </div>
                  )}
                  <div className="grid gap-3 lg:grid-cols-[180px_120px_1fr_auto] lg:items-end">
                    <div>
                      <label className="label">Suitability</label>
                      <select className="input-field" value={review.status} onChange={(e) => updateDraft(app, 'status', e.target.value)}>
                        <option>Pending</option>
                        <option>Suitable</option>
                        <option>Not Suitable</option>
                      </select>
                    </div>
                    <div>
                      <label className="label">Score 0–100</label>
                      <input type="number" min="0" max="100" className="input-field" value={review.score} onChange={(e) => updateDraft(app, 'score', e.target.value)} />
                    </div>
                    <div>
                      <label className="label">Review notes</label>
                      <input className="input-field" value={review.notes} onChange={(e) => updateDraft(app, 'notes', e.target.value)} placeholder="Reason for the decision..." />
                    </div>
                    <button className="btn-primary" disabled={busyId === app._id} onClick={() => saveReview(app)}>
                      {busyId === app._id ? 'Saving...' : 'Save Review'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Page {data.pagination.page} of {data.pagination.totalPages}</p>
              <div className="flex gap-2">
                <button className="btn-secondary" disabled={!data.pagination.hasPrev} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <button className="btn-secondary" disabled={!data.pagination.hasNext} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            </div>
          )}
        </>
      )}
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
