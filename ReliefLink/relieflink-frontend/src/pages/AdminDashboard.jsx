import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import SimpleBarChart from '../components/SimpleBarChart.jsx';
import { organizationService } from '../services/organizationService.js';

export default function AdminDashboard() {
  const [section, setSection] = useState('organizations');
  const [orgs, setOrgs] = useState([]);
  const [users, setUsers] = useState([]);
  const [remarksMap, setRemarksMap] = useState({});
  const [filter, setFilter] = useState('ALL');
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

  useEffect(() => { loadData(); }, []);

  const handleDecision = async (orgId, action) => {
    setFeedback('');
    const remarks = remarksMap[orgId] || (action === 'approve' ? 'Official NIT registration verified.' : 'Rejected by administrator.');
    try {
      if (action === 'approve') await organizationService.approveOrganization(orgId, remarks);
      else await organizationService.rejectOrganization(orgId, remarks);
      setFeedback(`Organization #${orgId} updated.`);
      await loadData();
    } catch (err) {
      setFeedback(err?.response?.data?.message || 'Unable to update organization status.');
    }
  };

  const pendingCount = orgs.filter((o) => o.verificationStatus === 'PENDING').length;
  const approvedCount = orgs.filter((o) => o.verificationStatus === 'APPROVED').length;
  const rejectedCount = orgs.filter((o) => o.verificationStatus === 'REJECTED').length;
  const filteredOrgs = filter === 'ALL' ? orgs : orgs.filter((o) => o.verificationStatus === filter);

  const orgColumns = [
    { key: 'name', header: 'Organization', render: (r) => <div><p className="font-medium text-slate-900">{r.organizationName}</p><p className="text-xs text-slate-500">{r.organizationType} · {r.contactPerson}</p></div> },
    { key: 'nit', header: 'Official Reg. / NIT', render: (r) => <span className="font-mono-num text-xs">{r.registrationNumber}</span> },
    { key: 'email', header: 'Email', render: (r) => <span className="text-xs">{r.email} ({r.emailVerified ? 'Verified' : 'Unverified'})</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.verificationStatus} /> },
    {
      key: 'actions',
      header: 'Review & Decision',
      render: (r) => (
        <div className="space-y-2 min-w-[220px]">
          <input
            type="text"
            placeholder={r.verificationRemarks || 'Verification remarks'}
            value={remarksMap[r.organizationId] || ''}
            onChange={(e) => setRemarksMap({ ...remarksMap, [r.organizationId]: e.target.value })}
            className="rl-input text-xs py-1"
          />
          <div className="flex gap-2">
            <button onClick={() => handleDecision(r.organizationId, 'approve')} className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded">Approve</button>
            <button onClick={() => handleDecision(r.organizationId, 'reject')} className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      roleLabel="System Administration"
      pageTitle="Organization Verification & Governance"
      sections={[
        { id: 'organizations', label: 'Organization Verification' },
        { id: 'users', label: 'Registered Users' },
        { id: 'overview', label: 'System Overview' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Total Organizations</p><p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{orgs.length}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Pending Verifications</p><p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{pendingCount}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Approved Organizations</p><p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{approvedCount}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Rejected Organizations</p><p className="font-display text-2xl font-semibold text-slate-700 tabular-nums mt-1">{rejectedCount}</p></div>
      </div>

      {feedback && <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1B365D]">{feedback}</div>}

      {section === 'organizations' && (
        <div className="space-y-4">
          <div className="flex gap-1 p-1 bg-slate-100 rounded-md w-fit">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((tab) => (
              <button key={tab} onClick={() => setFilter(tab)} className={`px-3 py-1.5 text-xs font-medium rounded ${filter === tab ? 'bg-white text-[#1B365D] shadow-sm' : 'text-slate-600'}`}>
                {tab}
              </button>
            ))}
          </div>
          <DataTable columns={orgColumns} data={filteredOrgs} rowKey={(r) => r.organizationId} loading={loading} />
        </div>
      )}

      {section === 'users' && (
        <DataTable
          columns={[
            { key: 'id', header: 'ID', render: (u) => <span className="font-mono-num text-xs">#{u.userId}</span> },
            { key: 'name', header: 'User', render: (u) => <div><p className="font-medium">{u.fullName}</p><p className="text-xs text-slate-500">{u.email}</p></div> },
            { key: 'role', header: 'Role', render: (u) => <StatusBadge status={u.role} /> },
            { key: 'area', header: 'Area', render: (u) => u.area || '—' },
            { key: 'coord', header: 'Coordinator', render: (u) => u.assignedCoordinatorName || '—' },
          ]}
          data={users}
          rowKey={(u) => u.userId}
          loading={loading}
        />
      )}

      {section === 'overview' && (
        <SimpleBarChart
          title="Organization Verification Breakdown"
          items={[
            { label: 'Approved Organizations', value: approvedCount, tone: 'green' },
            { label: 'Pending Review', value: pendingCount, tone: 'amber' },
            { label: 'Rejected', value: rejectedCount, tone: 'crimson' },
          ]}
        />
      )}
    </DashboardLayout>
  );
}
