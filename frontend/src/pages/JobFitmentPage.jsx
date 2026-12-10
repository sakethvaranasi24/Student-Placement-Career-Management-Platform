import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, Upload, CheckCircle2, XCircle } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import EmptyState from '../components/ui/EmptyState';
import useApiData from '../hooks/useApiData';
import { analyzeOpportunityFitment, getOpportunities } from '../services/dataService';

export default function JobFitmentPage() {
  const [opportunityId, setOpportunityId] = useState('');
  const [resume, setResume] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { data, loading, error: loadError } = useApiData(() => getOpportunities({ limit: 100 }), []);
  const opportunities = data?.data || [];
  const selected = opportunities.find((item) => item._id === opportunityId);

  const checkFit = async (event) => {
    event.preventDefault();
    if (!selected) return setError('Choose an opportunity first.');
    if (!resume) return setError('Choose a PDF resume first.');
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const body = new FormData();
      body.append('resume', resume);
      const response = await analyzeOpportunityFitment(selected._id, body);
      setResult(response.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 to-royal-700 p-6 text-white sm:p-8">
        <Target className="h-8 w-8 text-teal-300" />
        <h2 className="mt-4 text-2xl font-bold">Find your job fit</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">Upload a PDF resume and compare its skills with an open opportunity. Your resume is analyzed for this check and is not saved.</p>
      </section>
      {loadError ? <ErrorMessage message={loadError} /> : loading ? <LoadingSpinner /> : !opportunities.length ? (
        <EmptyState icon={Target} title="No open opportunities" subtitle="Published, active openings will appear here." />
      ) : (
        <form onSubmit={checkFit} className="card space-y-5">
          {error && <ErrorMessage message={error} />}
          <div>
            <label className="label">Opportunity</label>
            <select className="input-field" value={opportunityId} onChange={(e) => { setOpportunityId(e.target.value); setResult(null); }}>
              <option value="">Select a job, internship or hackathon</option>
              {opportunities.map((item) => <option key={item._id} value={item._id}>{item.companyName} — {item.jobTitle}</option>)}
            </select>
          </div>
          {selected && (
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">Required skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(selected.requiredSkills || []).length
                  ? selected.requiredSkills.map((skill) => <span key={skill} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">{skill}</span>)
                  : <span className="text-sm text-slate-500">No required skills listed</span>}
              </div>
              <Link to={`/opportunities/${selected._id}`} className="mt-3 inline-block text-sm font-semibold text-royal-600 hover:underline">View opportunity details</Link>
            </div>
          )}
          <div>
            <label className="label">Resume PDF (max 5 MB)</label>
            <input type="file" accept="application/pdf,.pdf" className="input-field" onChange={(e) => setResume(e.target.files?.[0] || null)} />
          </div>
          <button type="submit" className="btn-primary" disabled={busy}>
            <Upload className="h-4 w-4" /> {busy ? 'Checking fit...' : 'Check Job Fit'}
          </button>
        </form>
      )}
      {result && (
        <section className="card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Skill match for</p>
              <h3 className="text-lg font-bold text-slate-800">{result.opportunity}</h3>
            </div>
            <p className="text-3xl font-bold text-royal-600">{result.skillMatchScore}%</p>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-teal-accent transition-all" style={{ width: `${result.skillMatchScore}%` }} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-4 w-4" /> Matching skills</p>
              <p className="mt-2 text-sm text-emerald-700">{result.matchedSkills.length ? result.matchedSkills.join(', ') : 'None found yet'}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-800"><XCircle className="h-4 w-4" /> Skills to develop</p>
              <p className="mt-2 text-sm text-amber-700">{result.missingSkills.length ? result.missingSkills.join(', ') : 'No missing required skills'}</p>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Skills found in resume</p>
            <p className="mt-1 text-sm text-slate-500">{result.extractedSkills.length ? result.extractedSkills.join(', ') : 'No recognized skills found in this PDF.'}</p>
          </div>
        </section>
      )}
    </div>
  );
}
