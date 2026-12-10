import { useRef, useState } from 'react';
import { EMPLOYMENT_TYPES, APPLICATION_STATUSES } from '../utils/constants';

const EMPTY = {
  companyName: '',
  jobTitle: '',
  jobDescription: '',
  location: '',
  salary: '',
  employmentType: 'Job',
  requiredSkills: '',
  resumeFile: null,
  applicationDate: '',
  status: 'Applied',
  notes: '',
};

/** Reusable create/edit form. Pass `initial` for edit mode; onSubmit receives trimmed payload. */
export default function ApplicationForm({ initial, onSubmit, submitLabel = 'Save Application', busy, error, requireResume = false }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial, requiredSkills: (initial.requiredSkills || []).join(', ') } : EMPTY);
  const editing = Boolean(initial?._id);
  const [clientError, setClientError] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const resumeInputRef = useRef(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) return setClientError('Company name is required.');
    if (!form.jobTitle.trim()) return setClientError('Job title is required.');
    if (!form.employmentType) return setClientError('Employment type is required.');
    const submittedResume = resumeInputRef.current?.files?.[0] || resumeFile;
    setClientError(null);
    const payload = {
      ...form,
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      applicationDate: form.applicationDate || undefined,
      resumeFile: submittedResume,
    };
    onSubmit(payload, submittedResume);
  };

  const shownError = clientError || error;

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      {shownError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{shownError}</div>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Company Name *</label>
          <input className="input-field" value={form.companyName} onChange={set('companyName')} placeholder="e.g. Acme Corp" />
        </div>
        <div>
          <label className="label">Job Title *</label>
          <input className="input-field" value={form.jobTitle} onChange={set('jobTitle')} placeholder="e.g. Software Engineer" />
        </div>
        <div>
          <label className="label">Employment Type *</label>
          <select className="input-field" value={form.employmentType} onChange={set('employmentType')}>
            {EMPLOYMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        {editing && <div>
          <label className="label">Status</label>
          <select className="input-field" value={form.status} onChange={set('status')}>
            {APPLICATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>}
        <div>
          <label className="label">Location</label>
          <input className="input-field" value={form.location} onChange={set('location')} placeholder="e.g. Bengaluru / Remote" />
        </div>
        <div>
          <label className="label">Salary / Stipend</label>
          <input className="input-field" value={form.salary} onChange={set('salary')} placeholder="e.g. 12 LPA" />
        </div>
        <div>
          <label className="label">Application Date</label>
          <input type="date" className="input-field" value={form.applicationDate ? form.applicationDate.slice(0, 10) : ''} onChange={set('applicationDate')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Resume PDF {requireResume ? '*' : ''}</label>
          <input ref={resumeInputRef} type="file" accept="application/pdf,.pdf" className="input-field" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
        </div>
      </div>

      <div>
        <label className="label">Required Skills (comma separated)</label>
        <input className="input-field" value={form.requiredSkills} onChange={set('requiredSkills')} placeholder="JavaScript, React, Node.js" />
      </div>
      <div>
        <label className="label">Job Description</label>
        <textarea rows={4} className="input-field" value={form.jobDescription} onChange={set('jobDescription')} />
      </div>
      {editing && <div>
        <label className="label">Notes</label>
        <textarea rows={3} className="input-field" value={form.notes} onChange={set('notes')} placeholder="Referral contacts, reminders…" />
      </div>}

      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy}>
        {busy ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
