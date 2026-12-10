import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Trash2, Briefcase } from 'lucide-react';
import StatusBadge from './ui/StatusBadge';
import EmptyState from './ui/EmptyState';
import { formatDate } from '../utils/format';

export default function ApplicationTable({ applications, onDelete, deletingId }) {
  const navigate = useNavigate();

  if (!applications?.length) {
    return <EmptyState icon={Briefcase} title="No applications found" subtitle="Add your first job or internship application to start tracking your placement journey." />;
  }

  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <th className="px-5 py-3.5 font-semibold">Company</th>
            <th className="px-5 py-3.5 font-semibold">Role</th>
            <th className="px-5 py-3.5 font-semibold">Type</th>
            <th className="px-5 py-3.5 font-semibold">Date</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app._id} className="border-b border-slate-50 transition hover:bg-gray-50/70">
              <td className="px-5 py-3.5 font-semibold text-slate-800">{app.companyName}</td>
              <td className="px-5 py-3.5 text-slate-600">{app.jobTitle}</td>
              <td className="px-5 py-3.5 text-slate-600">{app.employmentType}</td>
              <td className="px-5 py-3.5 text-slate-600">{formatDate(app.applicationDate)}</td>
              <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
              <td className="px-5 py-3.5">
                <div className="flex justify-end gap-1.5">
                  <button title="View" onClick={() => navigate(`/applications/${app._id}`)} className="rounded-md p-2 text-slate-500 transition hover:bg-royal-500/10 hover:text-royal-600">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button title="Edit" onClick={() => navigate(`/applications/${app._id}/edit`)} className="rounded-md p-2 text-slate-500 transition hover:bg-royal-500/10 hover:text-royal-600">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button title="Delete" onClick={() => onDelete(app)} disabled={deletingId === app._id} className="rounded-md p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
