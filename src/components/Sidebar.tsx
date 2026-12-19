import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface NavSectionItem {
  id: string;
  label: string;
}

interface DashboardLayoutProps {
  roleLabel: string;
  pageTitle: string;
  sections: NavSectionItem[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

export default function DashboardLayout({
  roleLabel,
  pageTitle,
  sections,
  activeSection,
  onSelectSection,
  primaryAction,
  children,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="px-6 h-16 flex items-center justify-between border-b border-slate-200">
        <Link to="/" className="font-display text-lg font-semibold tracking-tight text-[#1B365D]">
          ReliefLink
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-6 py-4 border-b border-slate-100">
        <p className="text-xs font-medium text-slate-500">{roleLabel}</p>
        <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">{user?.fullName}</p>
        {user?.area && (
          <p className="text-xs text-slate-500 mt-0.5 truncate">{user.area}</p>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {sections.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectSection(item.id);
                setMobileOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors ${
                active
                  ? 'bg-[#EFF6FF] text-[#1B365D] font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-2">
        <Link
          to="/"
          className="block w-full text-left px-3 py-2 text-sm text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-50"
        >
          Public Overview
        </Link>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-red-800 rounded-md hover:bg-red-50/60 font-medium transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/30" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">{roleLabel}</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-slate-900 truncate">{pageTitle}</h1>
            </div>
          </div>

          {primaryAction && <div className="shrink-0">{primaryAction}</div>}
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">{children}</main>
      </div>
    </div>
  );
}
