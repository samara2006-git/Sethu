import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth, ROLE_ROUTE_MAP } from '../context/AuthContext';
import { authService } from '../services/authService';

const DEMO_ACCOUNTS = [
  { role: 'Main Coordinator', email: 'main.coord@relieflink.org', area: 'Regional Command' },
  { role: 'Field Coordinator', email: 'field.north@relieflink.org', area: 'North River Basin' },
  { role: 'Field Coordinator', email: 'field.south@relieflink.org', area: 'South Valley District' },
  { role: 'Field Coordinator', email: 'field.east@relieflink.org', area: 'East Valley District' },
  { role: 'Field Coordinator', email: 'field.central@relieflink.org', area: 'Central District' },
  { role: 'Admin', email: 'admin@relieflink.org', area: 'Central HQ' },
  { role: 'Organization (Approved)', email: 'mercymed@relieflink.org', area: 'Central Depot' },
  { role: 'Community User', email: 'community.elena@relieflink.org', area: 'North River Basin' },
  { role: 'Volunteer', email: 'volunteer.lucas@relieflink.org', area: 'North River Basin' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setNeedsVerify(false);
    setLoading(true);
    try {
      const session = await login(email, password);
      navigate(ROLE_ROUTE_MAP[session.role]);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Unable to sign in.';
      setError(msg);
      if (msg.toLowerCase().includes('verified')) {
        setNeedsVerify(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyNow = async () => {
    setError('');
    try {
      await authService.verifyEmail(email);
      setInfo('Email verified. You can sign in now.');
      setNeedsVerify(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Verification failed.');
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Relief@2026');
    setError('');
    setInfo('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-8">
          <h1 className="font-display text-2xl font-semibold text-[#1B365D]">Sign in to ReliefLink</h1>
          <p className="text-sm text-slate-600 mt-1">
            Access your assigned coordination, partner, volunteer, or resident workspace.
          </p>

          {error && (
            <div className="mt-5 p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              <p>{error}</p>
              {needsVerify && email && (
                <button
                  type="button"
                  onClick={handleVerifyNow}
                  className="mt-2 text-xs font-semibold underline text-[#1B365D]"
                >
                  Verify {email} now
                </button>
              )}
            </div>
          )}

          {info && (
            <div className="mt-5 p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@relieflink.org"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] disabled:opacity-60 transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Need a resident, organization, or volunteer account?{' '}
            <Link to="/register" className="text-[#1B365D] font-medium hover:underline">
              Register here
            </Link>
          </p>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Academic Demo Accounts
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Seeded from <span className="font-mono-num">data.sql</span> (password:{' '}
            <span className="font-mono-num text-slate-800">Relief@2026</span>). Select any role to populate credentials.
          </p>

          <div className="mt-4 divide-y divide-slate-100 border border-slate-200 rounded-md">
            {DEMO_ACCOUNTS.map((acc) => (
              <div key={acc.email} className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-50">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{acc.role}</p>
                  <p className="text-xs text-slate-500 font-mono-num truncate">
                    {acc.email} · {acc.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="px-3 py-1.5 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE] shrink-0"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
