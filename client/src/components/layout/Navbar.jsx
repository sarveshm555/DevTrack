import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="bg-white shadow-sm border-b">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-900">
          Dev<span className="text-indigo-600">Track</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-gray-600 hover:text-indigo-600">Projects</Link>
        </div>
      </nav>
    </header>
  );
}
