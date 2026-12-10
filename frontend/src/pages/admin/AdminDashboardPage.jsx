import { Link } from 'react-router-dom';
import { Users, Globe, Briefcase, Trophy, Percent, Star } from 'lucide-react';
import DashboardCard from '../../components/ui/DashboardCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import useApiData from '../../hooks/useApiData';
import { getAdminDashboard } from '../../services/dataService';

const COLORS = ['#2563eb', '#8b5cf6', '#f59e0b', '#06b6d4', '#10b981', '#ef4444'];

export default function AdminDashboardPage() {
  const { data, loading, error, refetch } = useApiData(getAdminDashboard, []);
  if (loading) return <LoadingSpinner fullPage />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  const s = data.data;
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-navy-900 p-6 text-white sm:p-8">
        <h2 className="text-2xl font-bold">Placement Command Center</h2>
        <p className="mt-1 text-sm text-slate-300">Live platform-wide statistics from MongoDB.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard icon={Users} label="Registered Students" value={s.registeredStudents} accent="bg-royal-500" />
        <DashboardCard icon={Globe} label="Total Opportunities" value={s.totalOpportunities} accent="bg-teal-accent" />
        <DashboardCard icon={Briefcase} label="Total Applications" value={s.totalApplications} accent="bg-amber-500" />
        <DashboardCard icon={Trophy} label="Selected" value={s.selectedStudents} accent="bg-emerald-500" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardCard icon={Star} label="Shortlisted Students" value={s.shortlistedStudents} accent="bg-purple-500" />
        <DashboardCard icon={Percent} label="Placement Rate" value={`${s.placementRate}%`} accent="bg-royal-600" />
        <DashboardCard icon={Globe} label="Published Openings" value={s.publishedOpportunities} accent="bg-cyan-600" />
      </div>

      {s.topCompanies?.length > 0 && (
        <div className="card">
          <h3 className="mb-4 text-base font-semibold text-slate-800">Top Companies by Applications</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={s.topCompanies} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="company" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="applications" name="Applications" radius={[6, 6, 0, 0]}>
                {s.topCompanies.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/admin/applications" className="card flex items-center gap-4 transition hover:shadow-md">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-500 text-white"><Briefcase className="h-5 w-5" /></span>
          <div><p className="font-semibold text-slate-800">Review Applications</p><p className="text-sm text-slate-500">Check resumes and suitability</p></div>
        </Link>
        <Link to="/admin/students" className="card flex items-center gap-4 transition hover:shadow-md">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-royal-500 text-white"><Users className="h-5 w-5" /></span>
          <div><p className="font-semibold text-slate-800">Manage Students</p><p className="text-sm text-slate-500">View registered students and profiles</p></div>
        </Link>
        <Link to="/admin/opportunities" className="card flex items-center gap-4 transition hover:shadow-md">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-accent text-white"><Globe className="h-5 w-5" /></span>
          <div><p className="font-semibold text-slate-800">Manage Opportunities</p><p className="text-sm text-slate-500">Publish, edit and remove openings</p></div>
        </Link>
      </div>
    </div>
  );
}
