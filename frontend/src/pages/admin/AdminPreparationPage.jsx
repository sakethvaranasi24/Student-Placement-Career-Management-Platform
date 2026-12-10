import { useState } from 'react';
import { Plus, Trash2, BookOpen } from 'lucide-react';
import FilterDropdown from '../../components/ui/FilterDropdown';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import Toast from '../../components/ui/Toast';
import useApiData from '../../hooks/useApiData';
import { createTask, deleteTask, getTasks } from '../../services/dataService';
import { PREP_CATEGORIES } from '../../utils/constants';
import { formatDate } from '../../utils/format';

const EMPTY_FORM = {
  title: '',
  category: 'DSA',
  companyName: '',
  description: '',
  questionYear: '',
  questionDate: '',
  notes: '',
};

export default function AdminPreparationPage() {
  const [category, setCategory] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const { data, loading, error, refetch } = useApiData(() => getTasks({ category, limit: 100 }), [category]);
  const questions = data?.data || [];

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setFormError('Add a title and the full question text.');
      return;
    }
    if (form.category === 'Previous Year Questions' && (!form.questionYear || !form.questionDate)) {
      setFormError('Year and date asked are required for previous-year questions.');
      return;
    }

    setBusy(true);
    setFormError(null);
    try {
      await createTask({
        ...form,
        questionYear: form.category === 'Previous Year Questions' ? Number(form.questionYear) : undefined,
        questionDate: form.category === 'Previous Year Questions' ? form.questionDate : undefined,
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      setToast({ type: 'success', message: 'Question published for students.' });
      refetch();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteTask(toDelete._id);
      setToDelete(null);
      setToast({ type: 'success', message: 'Question removed.' });
      refetch();
    } catch (requestError) {
      setToast({ type: 'error', message: requestError.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm text-slate-500">Publish interview questions for students. Only administrators can add or remove questions.</p>
        <button type="button" onClick={() => { setShowForm((open) => !open); setFormError(null); }} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Question
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="text-lg font-bold text-slate-800">Publish a preparation question</h2>
          {formError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{formError}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Question title *</label>
              <input className="input-field" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Find the longest substring without repeating characters" />
            </div>
            <div>
              <label className="label">Category *</label>
              <select className="input-field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {PREP_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Company (optional)</label>
              <input className="input-field" value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })} placeholder="e.g. Example Corp" />
            </div>
            {form.category === 'Previous Year Questions' && <>
              <div>
                <label className="label">Year asked *</label>
                <input type="number" min="1990" max="2100" className="input-field" value={form.questionYear} onChange={(event) => setForm({ ...form, questionYear: event.target.value })} />
              </div>
              <div>
                <label className="label">Date asked *</label>
                <input type="date" className="input-field" value={form.questionDate} onChange={(event) => setForm({ ...form, questionDate: event.target.value })} />
              </div>
            </>}
            <div className="sm:col-span-2">
              <label className="label">Question details *</label>
              <textarea rows={5} className="input-field" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Enter the question students will see when they open this item." />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Answer hints or notes (optional)</label>
              <textarea rows={3} className="input-field" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Publishing…' : 'Publish Question'}</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card">
        <FilterDropdown value={category} onChange={setCategory} options={PREP_CATEGORIES} placeholder="All categories" />
      </div>

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !questions.length ? (
        <EmptyState icon={BookOpen} title="No questions yet" subtitle="Add a question and it will appear in the student preparation library." action={<button type="button" onClick={() => setShowForm(true)} className="btn-primary"><Plus className="h-4 w-4" /> Add Question</button>} />
      ) : (
        <div className="card overflow-hidden p-0">
          <ul className="divide-y divide-slate-100">
            {questions.map((question) => (
              <li key={question._id} className="flex items-start gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{question.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {question.category}{question.companyName ? ` · ${question.companyName}` : ''}
                    {question.questionYear ? ` · ${question.questionYear}` : ''}
                    {question.questionDate ? ` · Asked ${formatDate(question.questionDate)}` : ''}
                  </p>
                  <p className="mt-2 line-clamp-2 whitespace-pre-wrap text-sm text-slate-600">{question.description}</p>
                </div>
                <button type="button" aria-label={`Delete ${question.title}`} title="Delete question" onClick={() => setToDelete(question)} className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmationModal open={!!toDelete} title="Delete question?" message={`Remove "${toDelete?.title}" from the student preparation library?`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} busy={busy} />
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
