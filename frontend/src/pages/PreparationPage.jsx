import { useState } from 'react';
import { ChevronDown, ChevronUp, ListChecks } from 'lucide-react';
import FilterDropdown from '../components/ui/FilterDropdown';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import EmptyState from '../components/ui/EmptyState';
import useApiData from '../hooks/useApiData';
import { getTasks } from '../services/dataService';
import { PREP_CATEGORIES } from '../utils/constants';
import { formatDate } from '../utils/format';

export default function PreparationPage() {
  const [category, setCategory] = useState('');
  const [openQuestion, setOpenQuestion] = useState(null);
  const { data, loading, error, refetch } = useApiData(() => getTasks({ category, limit: 100 }), [category]);
  const questions = data?.data || [];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 to-royal-700 p-6 text-white shadow-lg">
        <p className="text-sm font-semibold text-teal-200">PREPARATION LIBRARY</p>
        <h2 className="mt-1 text-2xl font-bold">Practice interview questions</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">Questions are published by your placement team. Select a question to open its full details.</p>
      </section>

      <div className="card">
        <FilterDropdown value={category} onChange={(value) => { setCategory(value); setOpenQuestion(null); }} options={PREP_CATEGORIES} placeholder="All categories" />
      </div>

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !questions.length ? (
        <EmptyState icon={ListChecks} title="No questions published yet" subtitle="Your placement team will add interview questions here." />
      ) : (
        <div className="space-y-3">
          {questions.map((question) => {
            const isOpen = openQuestion === question._id;
            return (
              <article key={question._id} className="card overflow-hidden p-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenQuestion(isOpen ? null : question._id)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-500/10 text-royal-600"><ListChecks className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-800">{question.title}</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {question.category}{question.companyName ? ` · ${question.companyName}` : ''}
                      {question.questionYear ? ` · ${question.questionYear}` : ''}
                      {question.questionDate ? ` · Asked ${formatDate(question.questionDate)}` : ''}
                    </span>
                  </span>
                  {isOpen ? <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" /> : <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 pl-[4.75rem]">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{question.description}</p>
                    {question.notes && <p className="mt-3 whitespace-pre-wrap border-t border-slate-200 pt-3 text-sm text-slate-600">{question.notes}</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
