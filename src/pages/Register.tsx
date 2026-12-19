import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { authService } from '../services/authService';

type SelfRegisterRole = 'COMMUNITY_USER' | 'ORGANIZATION' | 'VOLUNTEER';

const AREAS = ['North River Basin', 'South Valley District', 'East Valley District', 'Central District'];

export default function Register() {
  const [role, setRole] = useState<SelfRegisterRole>('COMMUNITY_USER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState(AREAS[0]);

  // Organization fields
  const [organizationName, setOrganizationName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [organizationType, setOrganizationType] = useState('Medical & Trauma NGO');
  const [address, setAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');

  // Volunteer fields
  const [skills, setSkills] = useState('');
  const [vehicleType, setVehicleType] = useState('Utility Van');
  const [emergencyContact, setEmergencyContact] = useState('');

  const [error, setError] = useState('');
  const [registeredInfo, setRegisteredInfo] = useState<{ email: string; token: string; role: string } | null>(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload: Record<string, any> = {
        role,
        fullName,
        email,
        password,
        phone,
        area,
      };
      if (role === 'ORGANIZATION') {
        payload.organizationName = organizationName;
        payload.registrationNumber = registrationNumber;
        payload.organizationType = organizationType;
        payload.address = address;
        payload.contactPerson = contactPerson || fullName;
      } else if (role === 'VOLUNTEER') {
        payload.skills = skills;
        payload.vehicleType = vehicleType;
        payload.emergencyContact = emergencyContact || phone;
      }
      const res = await authService.register(payload);
      setRegisteredInfo({ email: res.email, token: res.verificationToken, role: res.role });
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!registeredInfo) return;
    setError('');
    try {
      await authService.verifyEmail(registeredInfo.token || registeredInfo.email);
      setVerified(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Email verification failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-2xl w-full mx-auto px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-lg p-8">
          <h1 className="font-display text-2xl font-semibold text-[#1B365D]">Create an account</h1>
          <p className="text-sm text-slate-600 mt-1">
            Register as a community resident, partner organization, or field volunteer. Coordinator accounts are
            provisioned by administrators.
          </p>

          {registeredInfo ? (
            <div className="mt-6 space-y-5">
              <div className="p-4 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1B365D] space-y-1">
                <p className="font-semibold">Account registered for {registeredInfo.email}</p>
                <p className="text-xs text-slate-600">
                  Verification token: <span className="font-mono-num">{registeredInfo.token}</span>
                </p>
                {registeredInfo.role === 'ORGANIZATION' && (
                  <p className="text-xs text-slate-700 pt-1">
                    After verifying your email, an Administrator must approve your organization registration number
                    before you can publish resource offers.
                  </p>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {error}
                </div>
              )}

              {!verified ? (
                <button
                  onClick={handleVerifyEmail}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E7A56] rounded-md hover:bg-[#176144] transition-colors"
                >
                  Confirm Email Verification
                </button>
              ) : (
                <div className="p-4 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56] flex items-center justify-between gap-4">
                  <span>Email verified. Your account is ready for sign in.</span>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-xs font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847]"
                  >
                    Proceed to Sign In
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {/* Role Segmented Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Account Type</label>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-md">
                  {[
                    { id: 'COMMUNITY_USER', label: 'Community User' },
                    { id: 'ORGANIZATION', label: 'Organization' },
                    { id: 'VOLUNTEER', label: 'Volunteer' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRole(opt.id as SelfRegisterRole)}
                      className={`py-2 px-3 text-xs font-medium rounded transition-colors ${
                        role === opt.id
                          ? 'bg-white text-[#1B365D] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Geographical Area / Ward
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              {role === 'ORGANIZATION' && (
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <p className="text-xs font-semibold text-slate-800">Official Organization Verification Details</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Organization Name</label>
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Official Registration / NIT Number
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. NIT-884210-R"
                        value={registrationNumber}
                        onChange={(e) => setRegistrationNumber(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Organization Type</label>
                      <input
                        type="text"
                        value={organizationType}
                        onChange={(e) => setOrganizationType(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Contact Person</label>
                      <input
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Registered Office Address</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                </div>
              )}

              {role === 'VOLUNTEER' && (
                <div className="pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Skills & Certifications</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. First Aid, Utility Driving, Radio Logistics"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Vehicle Type</label>
                    <input
                      type="text"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Emergency Contact</label>
                    <input
                      type="text"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] disabled:opacity-60 transition-colors"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          <p className="mt-6 text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="text-[#1B365D] font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
