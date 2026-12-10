import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, Globe, ListChecks, User, Settings, ShieldCheck, LogOut, X, Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/opportunities', label: 'Opportunities', icon: Globe },
  { to: '/job-fitment', label: 'Job Fitment', icon: Target },
  { to: '/preparation', label: 'Preparation', icon: ListChecks },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const adminLinks = [
  { to: '/admin', label: 'Placement Analytics', icon: ShieldCheck },
  { to: '/admin/students', label: 'Students', icon: LayoutDashboard },
  { to: '/admin/applications', label: 'Applications', icon: Briefcase },
  { to: '/admin/opportunities', label: 'Opportunities', icon: Globe },
  { to: '/admin/preparation', label: 'Preparation Questions', icon: ListChecks },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div className={`fixed inset-0 z-40 bg-slate-900/50 transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} onClick={onClose} />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy-900 text-slate-300 transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal-500 text-white">
              <Target className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">CareerTrack</span>
          </Link>
          <button onClick={onClose} className="rounded-md p-1 text-slate-400 hover:text-white lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-royal-500 text-white shadow' : 'text-slate-300 hover:bg-navy-700 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-navy-700 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-accent text-sm font-bold text-white">
              {user?.fullName?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
              <p className="truncate text-xs capitalize text-slate-400">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-red-500/15 hover:text-red-300">
            <LogOut className="h-5 w-5" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
