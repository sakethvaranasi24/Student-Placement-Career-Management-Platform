import { useState } from 'react';
import { Plus, Pencil, Trash2, CalendarClock, Video, MapPin } from 'lucide-react';
import FilterDropdown from '../components/ui/FilterDropdown';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import EmptyState from '../components/ui/EmptyState';
import Toast from '../components/ui/Toast';
import useApiData from '../hooks/useApiData';
import { getInterviews, createInterview, updateInterview, deleteInterview } from '../services/dataService';
import { INTERVIEW_ROUNDS, INTERVIEW_MODES, INTERVIEW_STATUSES } from '../utils/constants';
import { formatDate, isUpcoming } from '../utils/format';

const EMPTY = { companyName: '', jobTitle: '', interviewRound: 'Round 1', interviewDate: '', interviewTime: '', interviewMode: 'Online', meetingLink: '', location: '', status: 'Scheduled', notes: '' };

export default function InterviewsPage() {
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const { data, loading, error, refetch } = useApiData(() => getInterviews({ status }), [status]);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setFormError(null); setShowForm(true); };
  const openEdit = (iv) => {
    setForm({ ...iv, interviewDate: iv.interviewDate ? iv.interviewDate.slice(0, 10) : '' });
    setEditing(iv);
    setFormError(null);
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) return setFormError('Company name is required.');
    if (!form.interviewDate) return setFormError('Interview date is required.');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.interviewTime || '')) return setFormError('Interview time must be HH:MM (24h), e.g. 14:30.');
    if (!editing && new Date(form.interviewDate) < new Date(new Date().setHours(0, 0, 0, 0))) {
      return setFormError('Interview date cannot be in the past.');
    }
    setBusy(true);
    setFormError(null);
    try {
      if (editing) {
        await updateInterview(editing._id, form);
        setToast({ type: 'success', message: 'Interview updated.' });
      } else {
        await createInterview(form);
        setToast({ type: 'success', message: 'Interview scheduled.' });
      }
      setShowForm(false);
      refetch();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const setStat = async (iv, s) => {
    try {
      await updateInterview(iv._id, { status: s });
      refetch();
      setToast({ type: 'success', message: `Interview marked ${s.toLowerCase()}.` });
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteInterview(toDelete._id);
      setToDelete(null);
      setToast({ type: 'success', message: 'Interview deleted.' });
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const items = data?.data || [];
  const upcoming = items.filter((i) => i.status === 'Scheduled' && isUpcoming(i.interviewDate));
  const past = items.filter((i) => !(i.status === 'Scheduled' && isUpcoming(i.interviewDate)));

  return (
    <div className="space-y-5">
      <div className="card grid gap-3 sm:grid-cols-3">
        <FilterDropdown value={status} onChange={setStatus} options={INTERVIEW_STATUSES} placeholder="All statuses" />
        <div className="sm:col-span-2 flex items-center justify-end">
          <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Schedule Interview</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card space-y-4">
          <h3 className="text-base font-semibold text-slate-800">{editing ? 'Edit Interview' : 'Schedule New Interview'}</h3>
          {formError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{formError}</div>}
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label">Company *</label><input className="input-field" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
            <div><label className="label">Job Title *</label><input className="input-field" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} /></div>
            <div><label className="label">Round</label><select className="input-field" value={form.interviewRound} onChange={(e) => setForm({ ...form, interviewRound: e.target.value })}>{INTERVIEW_ROUNDS.map((r) => <option key={r}>{r}</option>)}</select></div>
            <div><label className="label">Date *</label><input type="date" className="input-field" value={form.interviewDate} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} /></div>
            <div><label className="label">Time (HH:MM) *</label><input type="time" className="input-field" value={form.interviewTime} onChange={(e) => setForm({ ...form, interviewTime: e.target.value })} /></div>
            <div><label className="label">Mode</label><select className="input-field" value={form.interviewMode} onChange={(e) => setForm({ ...form, interviewMode: e.target.value })}>{INTERVIEW_MODES.map((m) => <option key={m}>{m}</option>)}</select></div>
            <div><label className="label">Meeting Link</label><input className="input-field" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} placeholder="https://meet.google.com/…" /></div>
            <div><label className="label">Location (for in-person)</label><input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            {editing && (
              <div><label className="label">Status</label><select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{INTERVIEW_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            )}
            <div className="sm:col-span-3"><label className="label">Notes</label><textarea rows={2} className="input-field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Update Interview' : 'Schedule Interview'}</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !items.length ? (
        <EmptyState icon={CalendarClock} title="No interviews scheduled" subtitle="Schedule your interview rounds to keep track of dates, links and outcomes." action={<button onClick={openCreate} className="btn-primary">Schedule interview</button>} />
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Upcoming</h3>
              {upcoming.map((iv) => <InterviewCard key={iv._id} iv={iv} onEdit={() => openEdit(iv)} onDelete={() => setToDelete(iv)} onMark={(s) => setStat(iv, s)} />)}
            </section>
          )}
          {past.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">History</h3>
              {past.map((iv) => <InterviewCard key={iv._id} iv={iv} onEdit={() => openEdit(iv)} onDelete={() => setToDelete(iv)} onMark={(s) => setStat(iv, s)} />)}
            </section>
          )}
        </>
      )}

      <ConfirmationModal open={!!toDelete} title="Delete interview?" message={`Remove the ${toDelete?.companyName} interview?`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} busy={busy} />
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}

function InterviewCard({ iv, onEdit, onDelete, onMark }) {
  const badge = { Scheduled: 'bg-blue-100 text-blue-700', Completed: 'bg-emerald-100 text-emerald-700', Cancelled: 'bg-red-100 text-red-700' }[iv.status];
  return (
    <div className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-base font-bold text-slate-800">{iv.companyName}</h4>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge}`}>{iv.status}</span>
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{iv.interviewRound}</span>
        </div>
        <p className="mt-1 text-sm text-slate-600">{iv.jobTitle}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" /> {formatDate(iv.interviewDate)} at {iv.interviewTime}</span>
          {iv.interviewMode === 'Online' && iv.meetingLink && (
            <a href={iv.meetingLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-semibold text-royal-600 hover:underline"><Video className="h-3.5 w-3.5" /> Join link</a>
          )}
          {iv.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {iv.location}</span>}
        </p>
        {iv.notes && <p className="mt-1 truncate text-xs text-slate-400">{iv.notes}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {iv.status === 'Scheduled' && (
          <button onClick={() => onMark('Completed')} className="btn-secondary text-xs">Mark Completed</button>
        )}
        <button onClick={onEdit} className="rounded-md p-2 text-slate-400 hover:bg-royal-500/10 hover:text-royal-600"><Pencil className="h-4 w-4" /></button>
        <button onClick={onDelete} className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
