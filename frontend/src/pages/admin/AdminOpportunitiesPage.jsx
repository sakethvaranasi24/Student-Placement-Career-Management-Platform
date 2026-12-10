import { useState } from 'react';
import { Plus, Pencil, Trash2, Globe } from 'lucide-react';
import SearchBar from '../../components/ui/SearchBar';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import Toast from '../../components/ui/Toast';
import OpportunityForm from '../../components/OpportunityForm';
import useApiData from '../../hooks/useApiData';
import { getOpportunities, createOpportunity, updateOpportunity, deleteOpportunity } from '../../services/dataService';
import { formatDate } from '../../utils/format';

export default function AdminOpportunitiesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const { data, loading, error, refetch } = useApiData(() => getOpportunities({ search, page, limit: 10 }), [search, page]);

  const submit = async (payload) => {
    setBusy(true);
    setFormError(null);
    try {
      if (editing) await updateOpportunity(editing._id, payload);
      else await createOpportunity(payload);
      setShowForm(false);
      setEditing(null);
      setToast({ type: 'success', message: editing ? 'Opportunity updated.' : 'Opportunity published.' });
      refetch();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const togglePublish = async (o) => {
    try {
      await updateOpportunity(o._id, { isPublished: !o.isPublished });
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteOpportunity(toDelete._id);
      setToDelete(null);
      setToast({ type: 'success', message: 'Opportunity deleted.' });
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search opportunities…" className="sm:max-w-md" />
        <button onClick={() => { setEditing(null); setFormError(null); setShowForm(true); }} className="btn-primary"><Plus className="h-4 w-4" /> New Opportunity</button>
      </div>

      {showForm && (
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-slate-800">{editing ? 'Edit Opportunity' : 'Publish New Opportunity'}</h3>
          <OpportunityForm initial={editing} onSubmit={submit} submitLabel={editing ? 'Update Opportunity' : 'Publish Opportunity'} busy={busy} error={formError} />
          <button className="btn-secondary" onClick={() => setShowForm(false)}>Close Form</button>
        </div>
      )}

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !data?.data?.length ? (
        <EmptyState icon={Globe} title="No opportunities" subtitle="Publish job and internship openings for your students." action={<button onClick={() => setShowForm(true)} className="btn-primary">Create one</button>} />
      ) : (
        <>
          <div className="card overflow-x-auto p-0">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3.5 font-semibold">Company / Role</th>
                  <th className="px-5 py-3.5 font-semibold">Type</th>
                  <th className="px-5 py-3.5 font-semibold">Deadline</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((o) => (
                  <tr key={o._id} className="border-b border-slate-50 hover:bg-gray-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{o.companyName}</p>
                      <p className="text-xs text-slate-500">{o.jobTitle}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{o.employmentType}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDate(o.applicationDeadline)}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => togglePublish(o)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${o.isPublished ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                        {o.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => { setEditing(o); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-md p-2 text-slate-500 hover:bg-royal-500/10 hover:text-royal-600"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => setToDelete(o)} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      <ConfirmationModal open={!!toDelete} title="Delete opportunity?" message={`Remove "${toDelete?.jobTitle}" at ${toDelete?.companyName}? Students will no longer see it.`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} busy={busy} />
      <Toast {...toast} onClose={() => setToast(null)} />
    </div>
  );
}
