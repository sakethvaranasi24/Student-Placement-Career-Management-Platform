import { Link } from 'react-router-dom';
import { Briefcase, Trophy, Percent, ArrowRight } from 'lucide-react';
import DashboardCard from '../components/ui/DashboardCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import useApiData from '../hooks/useApiData';
import { getDashboardAnalytics, getApplications } from '../services/dataService';
import { formatDate } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const stats = useApiData(getDashboardAnalytics, []);
  const apps = useApiData(() => getApplications({ limit: 5, sort: 'newest' }), []);
  const interviewApps = useApiData(() => getApplications({ status: 'Interview', limit: 10, sort: 'newest' }), []);

  if (stats.loading) return <LoadingSpinner fullPage />;
  if (stats.error) return <ErrorMessage message={stats.error} onRetry={stats.refetch} />;

  const s = stats.data?.data || {};
  const recent = apps.data?.data || [];
  const inInterview = interviewApps.data?.data || [];

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-royal-700 p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm font-medium text-teal-200">YOUR PLACEMENT JOURNEY</p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Welcome back, {user?.fullName?.split(' ')[0]}</h2>
        <p className="mt-2 max-w-xl text-sm text-slate-200">Keep applications moving and find the next opportunity that fits your skills.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/opportunities" className="btn-primary bg-white text-navy-900 hover:bg-slate-100">Explore opportunities <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/job-fitment" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20">Check job fit</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardCard icon={Briefcase} label="Applications" value={s.totalApplications ?? 0} accent="bg-royal-500" />
        <DashboardCard icon={Trophy} label="Offers received" value={s.selectedApplications ?? 0} accent="bg-emerald-500" />
        <DashboardCard icon={Percent} label="Selection rate" value={`${s.selectionRate ?? 0}%`} accent="bg-teal-accent" />
      </section>

      {apps.error && <ErrorMessage message={apps.error} onRetry={apps.refetch} />}

      {recent.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Recently applied</h3>
              <p className="text-sm text-slate-500">Your latest job and internship applications</p>
            </div>
            <Link to="/applications" className="text-sm font-semibold text-royal-600 hover:underline">View all</Link>
          </div>
          <div className="card overflow-hidden p-0">
            <ul className="divide-y divide-slate-100">
              {recent.map((application) => (
                <li key={application._id}>
                  <Link to={`/applications/${application._id}`} className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-500/10 text-royal-600"><Briefcase className="h-5 w-5" /></span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">{application.jobTitle}</p>
                        <p className="truncate text-sm text-slate-500">{application.companyName} · {application.employmentType} · {formatDate(application.applicationDate)}</p>
                      </div>
                    </div>
                    {application.status === 'Interview' && <span className="shrink-0 rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-800">Interview stage</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {interviewApps.error && <ErrorMessage message={interviewApps.error} onRetry={interviewApps.refetch} />}

      {inInterview.length > 0 && (
        <section className="card border-l-4 border-cyan-500">
          <h3 className="font-bold text-slate-800">Applications at interview stage</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {inInterview.map((application) => (
              <Link key={application._id} to={`/applications/${application._id}`} className="rounded-full bg-cyan-50 px-3 py-1.5 text-sm font-medium text-cyan-800 hover:bg-cyan-100">
                {application.companyName} · {application.jobTitle}
              </Link>
            ))}
          </div>
        </section>
      )}

      {apps.loading && <LoadingSpinner />}
    </div>
  );
}
