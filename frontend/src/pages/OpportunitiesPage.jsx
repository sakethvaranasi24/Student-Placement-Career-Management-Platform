import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, CalendarClock, ArrowRight } from 'lucide-react';
import SearchBar from '../components/ui/SearchBar';
import FilterDropdown from '../components/ui/FilterDropdown';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import EmptyState from '../components/ui/EmptyState';
import Toast from '../components/ui/Toast';
import useApiData from '../hooks/useApiData';
import { getOpportunities } from '../services/dataService';
import { formatDate } from '../utils/format';
import { EMPLOYMENT_TYPES } from '../utils/constants';

export default function OpportunitiesPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);

  const { data, loading, error, refetch } = useApiData(() => getOpportunities({ search, type, page, limit: 9 }), [search, type, page]);

  return (
    <div className="space-y-5">
      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search company, role or skill…" />
        <FilterDropdown value={type} onChange={(v) => { setType(v); setPage(1); }} options={EMPLOYMENT_TYPES} placeholder="All types" />
      </div>

      {loading ? <LoadingSpinner fullPage /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !data?.data?.length ? (
        <EmptyState icon={Building2} title="No opportunities found" subtitle="Check back later — your placement team posts new openings here." />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {data.data.map((o) => (
              <div key={o._id} className="card flex flex-col transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-600">
                      <Building2 className="h-3.5 w-3.5" /> {o.companyName}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-800">{o.jobTitle}</h3>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${o.employmentType === 'Internship' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {o.employmentType}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{o.description}</p>
                <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                  {o.location && <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {o.location}</p>}
                  {o.salary && <p className="font-semibold text-slate-700">{o.salary}</p>}
                  <p className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" /> Apply by {formatDate(o.applicationDeadline)}</p>
                </div>
                <Link to={`/opportunities/${o._id}`} className="btn-secondary mt-4 w-full">
                  View Details <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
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
