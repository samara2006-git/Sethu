import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar';
import DataTable, { Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { requestService } from '../services/requestService';
import { resourceService } from '../services/resourceService';

interface MyRequestRow {
  requestId: number;
  resourceType: string;
  requiredQuantity: number;
  affectedPeople: number;
  location: string;
  urgency: string;
  description: string;
  submissionDate: string;
  status: string;
  rejectionReason: string | null;
  fieldNotes: string | null;
  duplicateWarning: boolean;
  potentialDuplicateSummary: string | null;
  assignedCoordinatorName?: string;
  assignedArea?: string;
  aidNeedId: number | null;
  aidNeedStatus: string | null;
  totalQuantityRequired: number | null;
  allocatedQuantity: number | null;
  deliveryStatus: string | null;
  assignedVolunteerName: string | null;
  dueDate: string | null;
  acknowledgedAt: string | null;
  acknowledgementRemarks: string | null;
}

export default function CommunityDashboard() {
  const { user } = useAuth();
  const [section, setSection] = useState('requests');
  const [requests, setRequests] = useState<MyRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [dupNotice, setDupNotice] = useState('');
  const [error, setError] = useState('');

  const AREAS = ['North River Basin', 'South Valley District', 'East Valley District', 'Central District'];
  // Form state
  const [resourceType, setResourceType] = useState('Drinking Water');
  const [requiredQuantity, setRequiredQuantity] = useState('');
  const [affectedPeople, setAffectedPeople] = useState('1');
  const [selectedArea, setSelectedArea] = useState(
    AREAS.includes(user?.area || '') ? (user?.area as string) : AREAS[0]
  );
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [description, setDescription] = useState('');
  const [availableResourceTypes, setAvailableResourceTypes] = useState<string[]>([]);

  const loadRequests = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await requestService.getMyRequests();
      setRequests(data);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    resourceService
      .getAvailable()
      .then((offers: any[]) => {
        if (Array.isArray(offers)) {
          const unique = Array.from(
            new Set(offers.map((o) => String(o.resourceType || '').trim()).filter(Boolean))
          );
          setAvailableResourceTypes(unique);
        }
      })
      .catch(() => {
        // Keep manual text entry available even if lookup fails
      });
    const timer = window.setInterval(() => loadRequests(true), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setDupNotice('');
    setError('');
    try {
      const fullLocation = location.trim()
        ? (location.toLowerCase().includes(selectedArea.toLowerCase())
            ? location.trim()
            : `${selectedArea} - ${location.trim()}`)
        : selectedArea;
      const created: MyRequestRow = await requestService.create({
        resourceType,
        requiredQuantity: Number(requiredQuantity),
        affectedPeople: Number(affectedPeople || 1),
        location: fullLocation,
        urgency,
        description,
      });
      setRequiredQuantity('');
      setLocation('');
      setDescription('');
      const routedTo = created.assignedCoordinatorName
        ? `${created.assignedCoordinatorName} (${created.assignedArea || selectedArea})`
        : `${selectedArea} Field Coordinator`;
      setMessage(`Request #${created.requestId} routed to ${routedTo}.`);
      if (created.duplicateWarning) {
        setDupNotice(
          `Potential duplicate detected (${created.potentialDuplicateSummary || 'matching area and resource'}). Your request was saved and flagged for coordinator review.`
        );
      }
      await loadRequests();
      setSection('requests');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to submit emergency request.');
    }
  };

  const columns: Column<MyRequestRow>[] = [
    { key: 'id', header: 'Req ID', render: (r) => <span className="font-mono-num text-xs">#{r.requestId}</span> },
    {
      key: 'resource',
      header: 'Requirement',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.resourceType}</p>
          <p className="text-xs text-slate-500 max-w-xs">{r.description}</p>
          {r.duplicateWarning && (
            <p className="text-xs text-[#92400E] mt-1">
              Flagged for similarity check: {r.potentialDuplicateSummary}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Qty / People',
      align: 'right',
      render: (r) => (
        <div className="font-mono-num text-xs">
          <p className="font-medium text-slate-900">{r.requiredQuantity}</p>
          <p className="text-slate-500">{r.affectedPeople} affected</p>
        </div>
      ),
    },
    { key: 'loc', header: 'Location', render: (r) => <span className="text-xs">{r.location}</span> },
    { key: 'urg', header: 'Urgency', render: (r) => <StatusBadge status={r.urgency} /> },
    { key: 'status', header: 'Status', render: (r) => (
      <div className="space-y-1">
        <StatusBadge status={r.status} />
        {r.aidNeedStatus && (
          <p className="text-[11px] text-slate-500 font-mono-num">
            Need #{r.aidNeedId}: {r.allocatedQuantity ?? 0}/{r.totalQuantityRequired ?? r.requiredQuantity} allocated
          </p>
        )}
      </div>
    ) },
    {
      key: 'delivery',
      header: 'Delivery Tracking',
      render: (r) => (
        <div className="text-xs space-y-1">
          {r.deliveryStatus ? (
            <>
              <StatusBadge status={r.deliveryStatus} />
              {r.assignedVolunteerName && (
                <p className="text-slate-600">Volunteer: {r.assignedVolunteerName}</p>
              )}
              {r.dueDate && (
                <p className="text-slate-400 font-mono-num">ETA: {r.dueDate}</p>
              )}
              {r.acknowledgedAt && (
                <p className="text-[#1E7A56]">
                  Received {new Date(r.acknowledgedAt).toLocaleDateString()}
                  {r.acknowledgementRemarks ? ` — ${r.acknowledgementRemarks}` : ''}
                </p>
              )}
            </>
          ) : (
            <span className="text-slate-400">Not dispatched yet</span>
          )}
        </div>
      ),
    },
    {
      key: 'notes',
      header: 'Coordinator Feedback',
      render: (r) => (
        <div className="text-xs max-w-xs">
          {r.rejectionReason ? (
            <span className="text-[#991B1B]">Rejected: {r.rejectionReason}</span>
          ) : r.fieldNotes ? (
            <span className="text-slate-600">{r.fieldNotes}</span>
          ) : (
            <span className="text-slate-400">Awaiting field verification</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Community Resident"
      pageTitle={section === 'submit' ? 'Submit Emergency Request' : 'My Relief Requests'}
      sections={[
        { id: 'requests', label: 'My Requests' },
        { id: 'submit', label: 'Submit Emergency Request' },
        { id: 'coordinator', label: 'Area Coordinator Info' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
      primaryAction={
        <button
          onClick={() => setSection('submit')}
          className="px-4 py-2 text-xs font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847]"
        >
          New Request
        </button>
      }
    >
      {/* Coordinator Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Assigned Geographical Area & Field Coordinator</p>
          <p className="font-display text-base font-semibold text-[#1B365D] mt-0.5">
            {user?.area || 'Assigned Ward'} — {user?.assignedCoordinatorName || 'Area Field Coordinator'}
          </p>
        </div>
        <div className="text-xs text-slate-600">
          Requests are verified locally by your Field Coordinator before central escalation.
        </div>
      </div>

      {message && (
        <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{message}</div>
      )}
      {dupNotice && (
        <div className="p-3.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]">{dupNotice}</div>
      )}
      {error && (
        <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>
      )}

      {section === 'requests' && (
        <DataTable
          columns={columns}
          data={requests}
          rowKey={(r) => r.requestId}
          loading={loading}
          emptyMessage="You have not submitted any emergency requests yet."
        />
      )}

      {section === 'submit' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-2xl">
          <h2 className="font-display text-base font-semibold text-slate-900">Report Emergency Requirement</h2>
          <p className="text-xs text-slate-500 mt-1">
            Provide accurate quantities and location details to assist field verification.
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Resource Type</label>
                <input
                  type="text"
                  required
                  list="available-resource-types"
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value)}
                  placeholder="Enter or select resource type"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
                <datalist id="available-resource-types">
                  {availableResourceTypes.map((typeName) => (
                    <option key={typeName} value={typeName} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Required Quantity</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={requiredQuantity}
                  onChange={(e) => setRequiredQuantity(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Affected People (Est.)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={affectedPeople}
                  onChange={(e) => setAffectedPeople(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Urgency Level</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                >
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Area / District</label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Specific Location / Street Block</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. School Shelter, Block C"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Situation Description</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the emergency conditions and immediate household or shelter needs"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847]"
            >
              Submit Request
            </button>
          </form>
        </div>
      )}

      {section === 'coordinator' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-xl space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Your Area Coordination Contact</h2>
          <div className="text-sm text-slate-600 space-y-2 pt-2">
            <p><span className="text-slate-500">Resident Name:</span> {user?.fullName}</p>
            <p><span className="text-slate-500">Registered Area:</span> {user?.area || 'Not assigned'}</p>
            <p><span className="text-slate-500">Field Coordinator:</span> {user?.assignedCoordinatorName || 'Primary Area Coordinator'}</p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
