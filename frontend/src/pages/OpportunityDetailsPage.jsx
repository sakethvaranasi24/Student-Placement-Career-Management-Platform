import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CalendarClock, IndianRupee, GraduationCap } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getOpportunity } from '../services/dataService';
import useApiData from '../hooks/useApiData';
import { formatDate } from '../utils/format';

export default function OpportunityDetailsPage() {
  const { id } = useParams();
  const { data, loading, error } = useApiData(() => getOpportunity(id), [id]);

  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <div className="card"><p className="text-sm text-red-600">{error}</p></div>;
  const o = data?.data;
  if (!o) return null;
  const applyParams = new URLSearchParams({
    opportunityId: o._id,
    companyName: o.companyName,
    jobTitle: o.jobTitle,
    location: o.location || '',
    salary: o.salary || '',
    employmentType: o.employmentType,
    requiredSkills: (o.requiredSkills || []).join(','),
    description: o.description || '',
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/opportunities" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-royal-600">
        <ArrowLeft className="h-4 w-4" /> Back to Opportunities
      </Link>

      <div className="card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-600">{o.companyName}</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{o.jobTitle}</h2>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${o.employmentType === 'Internship' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
            {o.employmentType}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {o.location && <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" /> Location</p><p className="mt-1 text-sm font-semibold">{o.location}</p></div>}
          {o.salary && <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><IndianRupee className="h-3.5 w-3.5" /> Salary / Stipend</p><p className="mt-1 text-sm font-semibold">{o.salary}</p></div>}
          <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><CalendarClock className="h-3.5 w-3.5" /> Deadline</p><p className="mt-1 text-sm font-semibold">{formatDate(o.applicationDeadline)}</p></div>
          {o.eligibility && <div className="rounded-lg bg-gray-50 p-3"><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><GraduationCap className="h-3.5 w-3.5" /> Eligibility</p><p className="mt-1 text-sm font-semibold">{o.eligibility}</p></div>}
        </div>

        {o.requiredSkills?.length > 0 && (
          <div className="mt-6">
            <p className="label">Required Skills</p>
            <div className="flex flex-wrap gap-2">
              {o.requiredSkills.map((s) => <span key={s} className="rounded-full bg-royal-500/10 px-3 py-1 text-xs font-semibold text-royal-600">{s}</span>)}
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="label">Description</p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{o.description}</p>
        </div>

        {o.timeline?.length > 0 && (
          <div className="mt-6">
            <p className="label">Opportunity Timeline</p>
            <div className="mt-3 space-y-3">
              {o.timeline.map((item, index) => (
                <div key={`${item.title}-${index}`} className="flex gap-3">
                  <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-royal-500 ring-4 ring-royal-500/10" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                    {item.date && <p className="text-xs text-slate-500">{formatDate(item.date)}</p>}
                    {item.description && <p className="mt-1 text-sm text-slate-600">{item.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/applications/new?${applyParams.toString()}`} className="btn-primary">
            Apply to this Opportunity
          </Link>
        </div>
      </div>
    </div>
  );
}
