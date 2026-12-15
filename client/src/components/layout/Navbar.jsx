import { Link, NavLink, useLocation } from 'react-router-dom';

const navClass = (active) =>
  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
    active
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Navbar() {
  const { pathname } = useLocation();
  const isDashboard = pathname === '/' || pathname.startsWith('/projects');

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold text-slate-900">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white text-sm font-bold shadow-sm">
            DT
          </span>
          <span>
            Dev<span className="text-indigo-600">Track</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className={navClass(isDashboard)}>
            Dashboard
          </Link>
          <NavLink to="/tasks" className={({ isActive }) => navClass(isActive)}>
            All Tasks
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
