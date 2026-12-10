import { useState } from 'react';
import { EMPLOYMENT_TYPES } from '../utils/constants';

const EMPTY = {
  companyName: '', jobTitle: '', description: '', requiredSkills: '', eligibility: '',
  location: '', salary: '', employmentType: 'Job', applicationDeadline: '', isPublished: true,
  timelineText: '',
};

export default function OpportunityForm({ initial, onSubmit, submitLabel = 'Save Opportunity', busy, error }) {
  const [form, setForm] = useState(
    initial
      ? {
          ...initial,
          requiredSkills: (initial.requiredSkills || []).join(', '),
          applicationDeadline: initial.applicationDeadline?.slice(0, 10) || '',
          timelineText: (initial.timeline || []).map((item) => `${item.title} | ${item.date ? item.date.slice(0, 10) : ''} | ${item.description || ''}`).join('\n'),
        }
      : EMPTY
  );
  const [clientError, setClientError] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) return setClientError('Company name is required.');
    if (!form.jobTitle.trim()) return setClientError('Job title is required.');
    if (!form.description.trim()) return setClientError('Description is required.');
    if (!form.applicationDeadline) return setClientError('Application deadline is required.');
    if (new Date(form.applicationDeadline) < new Date(new Date().setHours(0, 0, 0, 0))) {
      return setClientError('Application deadline cannot be in the past.');
    }
    setClientError(null);
    onSubmit({
      ...form,
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      timeline: form.timelineText.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
        const [title, date, ...description] = line.split('|').map((part) => part.trim());
        return { title, date: date || undefined, description: description.join('|') };
      }).filter((item) => item.title),
      isPublished: !!form.isPublished,
    });
  };

  const shown = clientError || error;

  return (
    <form onSubmit={submit} className="card space-y-5">
      {shown && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{shown}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label">Company Name *</label><input className="input-field" value={form.companyName} onChange={set('companyName')} /></div>
        <div><label className="label">Job Title *</label><input className="input-field" value={form.jobTitle} onChange={set('jobTitle')} /></div>
        <div><label className="label">Employment Type *</label><select className="input-field" value={form.employmentType} onChange={set('employmentType')}>{EMPLOYMENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className="label">Application Deadline *</label><input type="date" className="input-field" value={form.applicationDeadline} onChange={set('applicationDeadline')} /></div>
        <div><label className="label">Location</label><input className="input-field" value={form.location} onChange={set('location')} /></div>
        <div><label className="label">Salary / Stipend</label><input className="input-field" value={form.salary} onChange={set('salary')} /></div>
        <div><label className="label">Eligibility</label><input className="input-field" value={form.eligibility} onChange={set('eligibility')} placeholder="e.g. CGPA >= 7.0, 2026 batch" /></div>
        <div className="sm:col-span-2"><label className="label">Required Skills (comma separated)</label><input className="input-field" value={form.requiredSkills} onChange={set('requiredSkills')} /></div>
        <div className="sm:col-span-2"><label className="label">Description *</label><textarea rows={4} className="input-field" value={form.description} onChange={set('description')} /></div>
        <div className="sm:col-span-2">
          <label className="label">Opportunity Timeline</label>
          <textarea rows={4} className="input-field" value={form.timelineText} onChange={set('timelineText')} placeholder={'Registrations Open | 2026-12-15 | Apply before the deadline\nShortlisting | 2026-12-20 | Teams notified by email'} />
          <p className="mt-1 text-xs text-slate-400">One stage per line: Title | Date | Description</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={!!form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-royal-500 focus:ring-royal-500" />
          Published (visible to students)
        </label>
      </div>
      <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
