import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar';
import DataTable, { Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import SimpleBarChart from '../components/SimpleBarChart';
import { organizationService } from '../services/organizationService';

interface OrgRow {
  organizationId: number;
  organizationName: string;
  registrationNumber: string;
  organizationType: string;
  contactPerson: string;
  email: string;
  emailVerified: boolean;
  verificationStatus: string;
  verificationRemarks: string | null;
}

interface UserRow {
  userId: number;
  fullName: string;
  email: string;
  role: string;
  area: string;
  emailVerified: boolean;
  assignedCoordinatorName: string | null;
}

export default function AdminDashboard() {
  const [section, setSection] = useState('organizations');
  const [orgs, setOrgs] = useState<OrgRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [remarksMap, setRemarksMap] = useState<Record<number, string>>({});
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [orgData, userData] = await Promise.all([
        organizationService.getAllForAdmin(),
        organizationService.getAllUsersForAdmin(),
      ]);
      setOrgs(orgData);
      setUsers(userData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDecision = async (orgId: number, action: 'approve' | 'reject') => {
    setFeedback('');
    const remarks = remarksMap[orgId] || (action === 'approve' ? 'Official NIT registration verified.' : 'Registration credentials could not be confirmed.');
    try {
      if (action === 'approve') {
        await organizationService.approveOrganization(orgId, remarks);
        setFeedback(`Organization #${orgId} approved for resource publishing.`);
      } else {
        await organizationService.rejectOrganization(orgId, remarks);
        setFeedback(`Organization #${orgId} marked as rejected.`);
      }
      await loadData();
    } catch (err: any) {
      setFeedback(err?.response?.data?.message || 'Unable to update organization status.');
    }
  };

  const pendingCount = orgs.filter((o) => o.verificationStatus === 'PENDING').length;
  const approvedCount = orgs.filter((o) => o.verificationStatus === 'APPROVED').length;
  const rejectedCount = orgs.filter((o) => o.verificationStatus === 'REJECTED').length;

  const filteredOrgs = filter === 'ALL' ? orgs : orgs.filter((o) => o.verificationStatus === filter);

  const orgColumns: Column<OrgRow>[] = [
    {
      key: 'name',
      header: 'Organization',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.organizationName}</p>
          <p className="text-xs text-slate-500">{r.organizationType} · Contact: {r.contactPerson}</p>
        </div>
      ),
    },
    {
      key: 'nit',
      header: 'Official Reg. / NIT',
      render: (r) => <span className="font-mono-num text-xs text-slate-800">{r.registrationNumber}</span>,
    },
    {
      key: 'email',
      header: 'Email Status',
      render: (r) => (
        <div className="space-y-0.5">
          <p className="text-xs text-slate-700">{r.email}</p>
          <p className="text-xs text-slate-500">{r.emailVerified ? 'Email Verified' : 'Unverified'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Verification',
      render: (r) => <StatusBadge status={r.verificationStatus} />,
    },
    {
      key: 'actions',
      header: 'Review & Decision',
      render: (r) => (
        <div className="space-y-2 min-w-[230px]">
          <input
            type="text"
            placeholder={r.verificationRemarks || 'Verification remarks'}
            value={remarksMap[r.organizationId] || ''}
            onChange={(e) => setRemarksMap({ ...remarksMap, [r.organizationId]: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded bg-white focus:outline-none focus:border-[#1B365D]"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDecision(r.organizationId, 'approve')}
              className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
            >
              Approve
            </button>
            <button
              onClick={() => handleDecision(r.organizationId, 'reject')}
              className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded hover:bg-red-100"
            >
              Reject
            </button>
          </div>
        </div>
      ),
    },
  ];

  const userColumns: Column<UserRow>[] = [
    { key: 'id', header: 'ID', render: (u) => <span className="font-mono-num text-xs">#{u.userId}</span> },
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-medium text-slate-900">{u.fullName}</p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (u) => <StatusBadge status={u.role} /> },
    { key: 'area', header: 'Area', render: (u) => <span className="text-xs text-slate-700">{u.area || '—'}</span> },
    {
      key: 'coord',
      header: 'Assigned Coordinator',
      render: (u) => <span className="text-xs text-slate-600">{u.assignedCoordinatorName || '—'}</span>,
    },
    {
      key: 'verified',
      header: 'Email',
      render: (u) => <span className="text-xs text-slate-600">{u.emailVerified ? 'Verified' : 'Pending'}</span>,
    },
  ];

  return (
    <DashboardLayout
      roleLabel="System Administration"
      pageTitle={section === 'organizations' ? 'Organization Verification' : section === 'users' ? 'Registered Users' : 'System Overview'}
      sections={[
        { id: 'organizations', label: 'Organization Verification' },
        { id: 'users', label: 'Registered Users' },
        { id: 'overview', label: 'System Overview' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Total Organizations</p>
          <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{orgs.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Pending Verifications</p>
          <p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Approved Organizations</p>
          <p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{approvedCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Rejected Organizations</p>
          <p className="font-display text-2xl font-semibold text-slate-700 tabular-nums mt-1">{rejectedCount}</p>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1B365D]">
          {feedback}
        </div>
      )}

      {section === 'organizations' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">Partner Organizations</h2>
              <p className="text-xs text-slate-500">
                Verify external NIT or institutional registration details before granting resource publishing access.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                    filter === tab ? 'bg-white text-[#1B365D] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <DataTable
            columns={orgColumns}
            data={filteredOrgs}
            rowKey={(r) => r.organizationId}
            loading={loading}
            emptyMessage="No organizations match the selected filter."
          />
        </section>
      )}

      {section === 'users' && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">All Registered Accounts</h2>
            <p className="text-xs text-slate-500">
              Directory across administrators, coordinators, organizations, volunteers, and community users.
            </p>
          </div>
          <DataTable
            columns={userColumns}
            data={users}
            rowKey={(u) => u.userId}
            loading={loading}
          />
        </section>
      )}

      {section === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <SimpleBarChart
            title="Organization Verification Breakdown"
            subtitle="Current compliance review status"
            items={[
              { label: 'Approved Organizations', value: approvedCount, tone: 'green' },
              { label: 'Pending Review', value: pendingCount, tone: 'amber' },
              { label: 'Rejected', value: rejectedCount, tone: 'crimson' },
            ]}
          />
          <SimpleBarChart
            title="Accounts by System Role"
            subtitle={`Total registered users: ${users.length}`}
            items={[
              { label: 'Community Users', value: users.filter((u) => u.role === 'COMMUNITY_USER').length, tone: 'navy' },
              { label: 'Field Coordinators', value: users.filter((u) => u.role === 'FIELD_COORDINATOR').length, tone: 'blue' },
              { label: 'Partner Organizations', value: users.filter((u) => u.role === 'ORGANIZATION').length, tone: 'green' },
              { label: 'Volunteers', value: users.filter((u) => u.role === 'VOLUNTEER').length, tone: 'navy' },
            ]}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
