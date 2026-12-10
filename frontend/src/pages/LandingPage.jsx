import { Link } from 'react-router-dom';
import { Target, Briefcase, BarChart3, Wrench, BookOpen, ClipboardCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal-500 text-white"><Target className="h-5 w-5" /></span>
          <span className="text-lg font-bold text-navy-900">CareerTrack</span>
        </div>
        {!user && <div>
          <Link to="/login" className="btn-secondary">Login</Link>
        </div>}
      </nav>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold text-navy-900">Everything you need to stay ahead</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Briefcase, title: 'Live Opportunities', desc: 'Browse current jobs, internships and hackathons published by your placement team.' },
              { icon: Target, title: 'Resume Job Fitment', desc: 'Upload a PDF resume to compare your skills with an opportunity’s requirements.' },
              { icon: ClipboardCheck, title: 'Application Reviews', desc: 'Track application progress while administrators review resume fit and suitability.' },
              { icon: Wrench, title: 'Preparation Planner', desc: 'Organize technical, aptitude and company-specific preparation with deadlines.' },
              { icon: BookOpen, title: 'Previous-Year Questions', desc: 'Save interview questions with the year and date they were asked.' },
              { icon: BarChart3, title: 'Admin Placement Analytics', desc: 'Administrators monitor applications, opportunities and placement progress.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-royal-500/10 text-royal-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-800">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} CareerTrack — Student Placement & Career Management Platform
      </footer>
    </div>
  );
}
