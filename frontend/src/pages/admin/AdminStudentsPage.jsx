import { useState } from 'react';
import SearchBar from '../../components/ui/SearchBar';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import useApiData from '../../hooks/useApiData';
import { getAdminStudents } from '../../services/dataService';
import { Users } from 'lucide-react';
import { formatDate, initials } from '../../utils/format';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import Toast from '../../components/ui/Toast';
import { Trash2 } from 'lucide-react';
import { deleteAdminStudent } from '../../services/dataService';

export default function AdminStudentsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const { data, loading, error, refetch } = useApiData(() => getAdminStudents({ search, page, limit: 10 }), [search, page]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteAdminStudent(toDelete._id);
      setToDelete(null);
      setToast({ type: 'success', message: 'Student and owned records deleted.' });
      refetch();
    } catch (e) {
      setToast({ type: 'error', message: e.message });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by name, email or college…" className="max-w-md" />

      {loading ? <LoadingSpinner /> : error ? <ErrorMessage message={error} onRetry={refetch} /> : !data?.data?.length ? (
        <EmptyState icon={Users} title="No students found" />
      ) : (
        <>
          <div className="card overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3.5 font-semibold">Student</th>
                  <th className="px-5 py-3.5 font-semibold">College</th>
                  <th className="px-5 py-3.5 font-semibold">Department</th>
                  <th className="px-5 py-3.5 font-semibold">Grad Year</th>
                  <th className="px-5 py-3.5 font-semibold">CGPA</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((s) => (
                  <tr key={s._id} className="border-b border-slate-50 hover:bg-gray-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-royal-500/10 text-xs font-bold text-royal-600">{initials(s.fullName)}</span>
                        <div>
                          <p className="font-semibold text-slate-800">{s.fullName}</p>
                          <p className="text-xs text-slate-500">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{s.collegeName || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.department || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.graduationYear || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.cgpa ?? '—'}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDate(s.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button title="Delete student" onClick={() => setToDelete(s)} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Page {data.pagination.page} of {data.pagination.totalPages} · {data.pagination.total} students</p>
              <div className="flex gap-2">
                <button className="btn-secondary" disabled={!data.pagination.hasPrev} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <button className="btn-secondary" disabled={!data.pagination.hasNext} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            </div>
          )}
          <ConfirmationModal open={!!toDelete} title="Delete student?" message={`Permanently remove ${toDelete?.fullName} and all applications, skills, interviews and preparation records?`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} busy={deleting} />
          <Toast {...toast} onClose={() => setToast(null)} />
        </>
      )}
    </div>
  );
}
