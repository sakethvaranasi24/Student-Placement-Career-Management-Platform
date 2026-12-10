import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import ProgressCard from '../components/ui/ProgressCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import useApiData from '../hooks/useApiData';
import { getDashboardAnalytics, getApplicationAnalytics, getProgressAnalytics } from '../services/dataService';

const COLORS = ['#2563eb', '#8b5cf6', '#f59e0b', '#06b6d4', '#10b981', '#ef4444'];
const STATUS_ORDER = ['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected'];

export default function AnalyticsPage() {
  const dash = useApiData(getDashboardAnalytics, []);
  const apps = useApiData(getApplicationAnalytics, []);
  const prog = useApiData(getProgressAnalytics, []);

  if (dash.loading || apps.loading || prog.loading) return <LoadingSpinner fullPage />;
  if (dash.error) return <ErrorMessage message={dash.error} onRetry={dash.refetch} />;

  const s = dash.data;
  const statusData = STATUS_ORDER.map((st) => ({
    status: st,
    count: apps.data?.data?.statusDistribution?.find((x) => x.status === st)?.count || 0,
  }));
  const monthly = apps.data?.data?.monthlyTrends || [];
  const byType = apps.data?.data?.byEmploymentType || [];
  const skillsStatus = prog.data?.data?.skillsByStatus || [];
  const tasksByCat = prog.data?.data?.tasksByCategory || [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ProgressCard title="Selection Rate" value={s.selectionRate} />
        <ProgressCard title="Skills Completed" value={s.skillsProgress} accent="bg-teal-accent" />
        <ProgressCard title="Preparation Progress" value={s.preparationProgress} accent="bg-purple-500" />
        <div className="card flex flex-col justify-center">
          <p className="text-sm font-medium text-slate-600">Interview Conversion</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {s.totalApplications ? Math.round((s.interviewsCompleted / s.totalApplications) * 100) : 0}%
          </p>
          <p className="text-xs text-slate-400">{s.interviewsCompleted} completed of {s.totalApplications} applications</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-800"><TrendingUp className="h-5 w-5 text-royal-500" /> Monthly Application Trend</h3>
          {monthly.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthly} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" name="Applications" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-sm text-slate-400">No application data yet.</p>}
        </div>

        <div className="card">
          <h3 className="mb-4 text-base font-semibold text-slate-800">Status Distribution</h3>
          {s.totalApplications ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={statusData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-sm text-slate-400">No application data yet.</p>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 text-base font-semibold text-slate-800">Applications by Type</h3>
          {byType.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={byType} dataKey="count" nameKey="type" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3}>
                  {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-sm text-slate-400">No data yet.</p>}
        </div>

        <div className="card">
          <h3 className="mb-4 text-base font-semibold text-slate-800">Skills by Learning Status</h3>
          {skillsStatus.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={skillsStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3}>
                  {skillsStatus.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-sm text-slate-400">No skills tracked yet.</p>}
        </div>
      </div>

      {tasksByCat.length > 0 && (
        <div className="card">
          <h3 className="mb-4 text-base font-semibold text-slate-800">Preparation Tasks by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={tasksByCat} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Total" fill="#2563eb" radius={[6, 6, 0, 0]} />
              <Bar dataKey="completed" name="Completed" fill="#14b8a6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
