import { useState } from 'react';
import { Plus, Pencil, Trash2, Wrench } from 'lucide-react';
import SearchBar from '../components/ui/SearchBar';
import FilterDropdown from '../components/ui/FilterDropdown';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import EmptyState from '../components/ui/EmptyState';
import Toast from '../components/ui/Toast';
import useApiData from '../hooks/useApiData';
import { getSkills, createSkill, updateSkill, deleteSkill } from '../services/dataService';
import { SKILL_CATEGORIES, PROFICIENCIES, LEARNING_STATUSES } from '../utils/constants';

const EMPTY = { skillName: '', category: SKILL_CATEGORIES[0], proficiency: 'Beginner', learningStatus: 'Not Started' };

const statusStyle = {
  'Not Started': 'bg-slate-100 text-slate-600',
  Learning: 'bg-amber-100 text-amber-700',
  Completed: 'bg-emerald-100 text-emerald-700',
};
const profWidth = { Beginner: 'w-1/4', Intermediate: 'w-2/4', Advanced: 'w-3/4', Expert: 'w-full' };

export default function SkillsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const { data, loading, error, refetch } = useApiData(() => getSkills({ search, category, limit: 100 }), [search, category]);

  const openCreate = () => { setForm(EMPTY); setEditing(null); setFormError(null); setShowForm(true); };
  const openEdit = (s) => { setForm({ ...s }); setEditing(s); setFormError(null); setShowForm(true); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.skillName.trim()) return setFormError('Skill name is required.');
    setBusy(true);
    setFormError(null);
    try {
      if (editing) {
        await updateSkill(editing._id, form);
        setToast({ type: 'success', message: 'Skill updated.' });
      } else {
        await createSkill(form);
        setToast({ type: 'success', message: 'Skill added.' });
      }
      setShowForm(false);
      refetch();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteSkill(toDelete._id);
      setToast({ type: 'success', message: 'Skill deleted.' });
      setToDelete(null);
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card grid gap-3 sm:grid-cols-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search skills…" />
        <FilterDropdown value={category} onChange={setCategory} options={SKILL_CATEGORIES} placeholder="All categories" />
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Add Skill</button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card space-y-4">
          <h3 className="text-base font-semibold text-slate-800">{editing ? 'Edit Skill' : 'Add New Skill'}</h3>
          {formError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{formError}</div>}
          <div className="grid gap-4 sm:grid-cols-4">
            <div><label className="label">Skill Name *</label><input className="input-field" value={form.skillName} onChange={(e) => setForm({ ...form, skillName: e.target.value })} placeholder="e.g. JavaScript" /></div>
            <div><label className="label">Category</label><select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Proficiency</label><select className="input-field" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })}>{PROFICIENCIES.map((p) => <option key={p}>{p}</option>)}</select></div>
            <div><label className="label">Learning Status</label><select className="input-field" value={form.learningStatus} onChange={(e) => setForm({ ...form, learningStatus: e.target.value })}>{LEARNING_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Update Skill' : 'Add Skill'}</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !data?.data?.length ? (
        <EmptyState icon={Wrench} title="No skills tracked yet" subtitle="Add programming languages, frameworks and tools you're learning or have mastered." action={<button onClick={openCreate} className="btn-primary">Add your first skill</button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.data.map((s) => (
            <div key={s._id} className="card">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-slate-800">{s.skillName}</h3>
                  <p className="text-xs text-slate-500">{s.category}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(s)} className="rounded-md p-1.5 text-slate-400 hover:bg-royal-500/10 hover:text-royal-600"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => setToDelete(s)} className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500"><span>Proficiency: <span className="font-semibold text-slate-700">{s.proficiency}</span></span></div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full bg-royal-500 ${profWidth[s.proficiency]}`} /></div>
              </div>
              <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[s.learningStatus]}`}>{s.learningStatus}</span>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal open={!!toDelete} title="Delete skill?" message={`Remove "${toDelete?.skillName}" from your tracker?`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} busy={busy} />
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
