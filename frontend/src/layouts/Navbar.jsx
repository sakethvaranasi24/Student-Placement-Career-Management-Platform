import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, Bell, X } from 'lucide-react';
import useApiData from '../hooks/useApiData';
import { getOpportunities } from '../services/dataService';
import { useAuth } from '../context/AuthContext';

const titles = {
  '/dashboard': 'Dashboard',
  '/applications': 'Applications',
  '/applications/new': 'Add Application',
  '/opportunities': 'Opportunities',
  '/skills': 'Skills Tracker',
  '/job-fitment': 'Job Fitment',
  '/preparation': 'Interview Preparation',
  '/interviews': 'Interview Scheduler',
  '/analytics': 'Placement Analytics',
  '/profile': 'Profile',
  '/settings': 'Settings',
  '/admin': 'Placement Analytics',
  '/admin/students': 'Student Management',
  '/admin/opportunities': 'Opportunity Management',
  '/admin/applications': 'Application Reviews',
  '/admin/preparation': 'Preparation Questions',
};
const DAY_MS = 24 * 60 * 60 * 1000;

const readDismissed = () => {
  const saved = JSON.parse(localStorage.getItem('careertrack_dismissed_opportunities') || '{}');
  const active = Object.fromEntries(Object.entries(saved).filter(([, expiresAt]) => expiresAt > Date.now()));
  localStorage.setItem('careertrack_dismissed_opportunities', JSON.stringify(active));
  return active;
};

export default function Navbar({ onMenu }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [dismissed, setDismissed] = useState(readDismissed);
  const opportunities = useApiData(
    () => user?.role === 'student' ? getOpportunities({ limit: 100 }) : Promise.resolve({ data: [] }),
    [user?.role]
  );
  useEffect(() => {
    if (user?.role !== 'student') return undefined;
    const timer = window.setInterval(opportunities.refetch, 60_000);
    return () => window.clearInterval(timer);
  }, [user?.role, opportunities.refetch]);
  const latest = (opportunities.data?.data || [])
    .filter((opportunity) => {
      const createdAt = new Date(opportunity.createdAt).getTime();
      return createdAt > Date.now() - DAY_MS && !dismissed[opportunity._id];
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const dismiss = (id) => {
    const updated = { ...dismissed, [id]: Date.now() + DAY_MS };
    localStorage.setItem('careertrack_dismissed_opportunities', JSON.stringify(updated));
    setDismissed(updated);
  };
  const base = '/' + pathname.split('/')[1];
  let title = titles[pathname];
  if (!title) {
    if (pathname.startsWith('/applications/') && pathname.endsWith('/edit')) title = 'Edit Application';
    else if (pathname.startsWith('/applications/')) title = 'Application Details';
    else if (pathname.startsWith('/opportunities/')) title = 'Opportunity Details';
    else title = titles[base] || 'CareerTrack';
  }

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 py-3.5 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} className="rounded-md p-2 text-slate-600 hover:bg-gray-100 lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-800 sm:text-xl">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {user?.role === 'student' && <div className="relative">
          <button
            title="Notifications"
            onClick={() => setShowNotifications((visible) => !visible)}
            className="relative rounded-md p-2 text-slate-600 hover:bg-gray-100"
            aria-expanded={showNotifications}
          >
            <Bell className="h-5 w-5" />
            {latest.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-royal-500" />}
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <p className="px-1 text-sm font-semibold text-slate-800">Notifications</p>
              <div className="mt-2 space-y-2 text-xs text-slate-600">
                {opportunities.error ? (
                  <div className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
                    Unable to load new opportunities.
                    <button type="button" onClick={opportunities.refetch} className="ml-1 font-semibold underline">Retry</button>
                  </div>
                ) : latest.length ? latest.map((opportunity) => (
                  <div key={opportunity._id} className="flex items-start gap-1 rounded-lg bg-royal-500/5 px-3 py-2 transition hover:bg-royal-500/10">
                    <Link
                      to={`/opportunities/${opportunity._id}`}
                      onClick={() => setShowNotifications(false)}
                      className="min-w-0 flex-1"
                    >
                      <span className="font-semibold text-slate-800">{opportunity.companyName}</span>
                      <span className="block">{opportunity.jobTitle} · {opportunity.employmentType}</span>
                    </Link>
                    <button type="button" title="Dismiss notification" aria-label="Dismiss notification" onClick={() => dismiss(opportunity._id)} className="rounded p-1 text-slate-400 hover:bg-white hover:text-red-600">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )) : <p className="rounded-lg bg-slate-50 px-3 py-2">No new opportunities published yet.</p>}
              </div>
            </div>
          )}
        </div>}
      </div>
    </header>
  );
}
