import { Link } from 'react-router-dom';
import { useAuth, ROLE_ROUTE_MAP } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="font-display text-lg font-semibold tracking-tight text-[#1B365D] whitespace-nowrap shrink-0"
        >
          ReliefLink
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="/#about" className="hover:text-[#1B365D] transition-colors whitespace-nowrap shrink-0">
            About
          </a>
          <a href="/#how-it-works" className="hover:text-[#1B365D] transition-colors whitespace-nowrap shrink-0">
            How It Works
          </a>
          <a href="/#network" className="hover:text-[#1B365D] transition-colors whitespace-nowrap shrink-0">
            Partners
          </a>
          <Link to="/login" className="hover:text-[#1B365D] transition-colors whitespace-nowrap shrink-0">
            Sign In
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                to={ROLE_ROUTE_MAP[user.role]}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] transition-colors whitespace-nowrap shrink-0"
              >
                Open Workspace
              </Link>
              <button
                onClick={logout}
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] transition-colors whitespace-nowrap shrink-0"
            >
              Register
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
