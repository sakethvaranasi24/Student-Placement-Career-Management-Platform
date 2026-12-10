import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Briefcase } from 'lucide-react';
import ApplicationTable from '../components/ApplicationTable';
import SearchBar from '../components/ui/SearchBar';
import FilterDropdown from '../components/ui/FilterDropdown';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import Toast from '../components/ui/Toast';
import useApiData from '../hooks/useApiData';
import { getApplications, deleteApplication } from '../services/dataService';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../utils/constants';

export default function ApplicationsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const { data, loading, error, refetch } = useApiData(
    () => getApplications({ search, status, type, sort, page, limit: 10 }),
    [search, status, type, sort, page]
  );

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteApplication(toDelete._id);
      setToDelete(null);
      setToast({ type: 'success', message: 'Application deleted.' });
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Track all your job & internship applications.</p>
        <Link to="/applications/new" className="btn-primary"><Plus className="h-4 w-4" /> Add Application</Link>
      </div>

      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search company or role…" />
        <FilterDropdown value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={APPLICATION_STATUSES} placeholder="All statuses" />
        <FilterDropdown value={type} onChange={(v) => { setType(v); setPage(1); }} options={EMPLOYMENT_TYPES} placeholder="Job & Internship" />
        <select className="input-field" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="company">Company A–Z</option>
          <option value="status">Status</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : (
        <>
          <ApplicationTable applications={data?.data || []} onDelete={setToDelete} />
          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Page {data.pagination.page} of {data.pagination.totalPages} · {data.pagination.total} total</p>
              <div className="flex gap-2">
                <button className="btn-secondary" disabled={!data.pagination.hasPrev} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <button className="btn-secondary" disabled={!data.pagination.hasNext} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmationModal
        open={!!toDelete}
        title="Delete application?"
        message={`This will permanently delete your application to ${toDelete?.companyName}.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
