import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar';
import DataTable, { Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { coordinatorService } from '../services/coordinatorService';
import { requestService } from '../services/requestService';
import { allocationService } from '../services/allocationService';
import { volunteerService } from '../services/volunteerService';

interface AreaRequest {
  requestId: number;
  requesterName: string;
  requesterPhone: string;
  resourceType: string;
  requiredQuantity: number;
  affectedPeople: number;
  location: string;
  urgency: string;
  description: string;
  status: string;
  escalationStatus?: string;
  verifiedAt?: string | null;
  escalatedAt?: string | null;
  submissionDate: string;
  duplicateWarning: boolean;
  potentialDuplicateSummary: string | null;
  fieldNotes: string | null;
  rejectionReason: string | null;
  aidNeedId: number | null;
  aidNeedStatus: string | null;
  deliveryStatus: string | null;
  assignedVolunteerName: string | null;
  acknowledgedAt: string | null;
}

export default function FieldCoordinatorDashboard() {
  const [section, setSection] = useState('requests');
  const [stats, setStats] = useState<any>({});
  const [requests, setRequests] = useState<AreaRequest[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [notesMap, setNotesMap] = useState<Record<number, string>>({});
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [consolidatedDesc, setConsolidatedDesc] = useState('');
  const [escalationRemarks, setEscalationRemarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [viewingRequest, setViewingRequest] = useState<AreaRequest | null>(null);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [dash, reqList, userList, resList, allocList, taskList] = await Promise.all([
        coordinatorService.getFieldDashboard(),
        coordinatorService.getFieldRequests(),
        coordinatorService.getFieldUsers(),
        coordinatorService.getFieldAvailableResources(),
        allocationService.getAll(),
        volunteerService.getAllDispatchTasks(),
      ]);
      setStats(dash);
      setRequests(reqList);
      setUsers(userList);
      setResources(resList);
      setAllocations(allocList);
      setTasks(taskList);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = window.setInterval(() => loadData(true), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleUnderReview = async (id: number) => {
    setError('');
    setFeedback('');
    try {
      await requestService.markUnderReview(id, notesMap[id] || 'Marked under field review.');
      setFeedback(`Request #${id} marked as UNDER_REVIEW.`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not update status.');
    }
  };

  const handleVerify = async (id: number) => {
    setError('');
    setFeedback('');
    try {
      await requestService.verify(id, notesMap[id] || 'Verified on-site by ward coordinator.');
      setFeedback(`Request #${id} verified and sent to Main Coordinator.`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Verification failed.');
    }
  };

  const handleReject = async (id: number) => {
    const reason = notesMap[id];
    if (!reason || !reason.trim()) {
      setError(`Enter a rejection reason in the notes field for Request #${id} before rejecting.`);
      return;
    }
    setError('');
    setFeedback('');
    try {
      await requestService.reject(id, reason.trim());
      setFeedback(`Request #${id} rejected.`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Rejection failed.');
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIds.length) {
      setError('Select at least one VERIFIED request to escalate.');
      return;
    }
    setError('');
    setFeedback('');
    try {
      const need = await coordinatorService.escalate({
        requestIds: selectedIds,
        consolidatedDescription: consolidatedDesc || undefined,
        remarks: escalationRemarks || undefined,
      });
      setSelectedIds([]);
      setConsolidatedDesc('');
      setEscalationRemarks('');
      setFeedback(`Escalated to Main Coordinator as Aid Need #${need.needId} (${need.priorityLevel} priority).`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Escalation failed.');
    }
  };

  const verifiedList = requests.filter(
    (r) => (r.status === 'VERIFIED' || r.status === 'VERIFIED_AND_ESCALATED') && !r.aidNeedId
  );

  const requestColumns: Column<AreaRequest>[] = [
    {
      key: 'id',
      header: 'Req',
      render: (r) => <span className="font-mono-num text-xs">#{r.requestId}</span>,
    },
    {
      key: 'resident',
      header: 'Resident & Contact',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.requesterName}</p>
          <p className="text-xs text-slate-500 font-mono-num">{r.requesterPhone || 'No phone'}</p>
        </div>
      ),
    },
    {
      key: 'need',
      header: 'Requirement & Duplicate Check',
      render: (r) => (
        <div className="max-w-xs space-y-1">
          <p className="font-medium text-slate-900">
            {r.resourceType} — <span className="font-mono-num">{r.requiredQuantity}</span> ({r.affectedPeople} people)
          </p>
          <p className="text-xs text-slate-600">{r.location}</p>
          <p className="text-xs text-slate-500">{r.description}</p>
          <p className="text-[11px] text-slate-400 font-mono-num">
            Submitted: {new Date(r.submissionDate).toLocaleDateString()}
          </p>
          {r.duplicateWarning && (
            <div className="p-2 rounded bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
              Potential Duplicate Warning: matches {r.potentialDuplicateSummary}
            </div>
          )}
        </div>
      ),
    },
    { key: 'urg', header: 'Urgency', render: (r) => <StatusBadge status={r.urgency} /> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <div className="space-y-1">
          <StatusBadge status={r.status} />
          {r.deliveryStatus && (
            <p className="text-[11px] text-slate-500">
              Delivery: {r.deliveryStatus.replace(/_/g, ' ')}
              {r.acknowledgedAt ? ' (Ack)' : ''}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Field Verification',
      render: (r) =>
        r.status === 'PENDING' || r.status === 'UNDER_REVIEW' ? (
          <div className="space-y-2 min-w-[230px]">
            <input
              type="text"
              placeholder="Field notes or rejection reason"
              value={notesMap[r.requestId] || ''}
              onChange={(e) => setNotesMap({ ...notesMap, [r.requestId]: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewingRequest(r)}
                className="px-2 py-1 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
              >
                View
              </button>
              {r.status === 'PENDING' && (
                <button
                  type="button"
                  onClick={() => handleUnderReview(r.requestId)}
                  className="px-2 py-1 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE]"
                >
                  Review
                </button>
              )}
              <button
                type="button"
                onClick={() => handleVerify(r.requestId)}
                className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
              >
                Verify
              </button>
              <button
                type="button"
                onClick={() => handleReject(r.requestId)}
                className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded hover:bg-red-100"
              >
                Reject
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <p className="text-xs text-slate-500">{r.rejectionReason || r.fieldNotes || 'Reviewed'}</p>
            <button
              type="button"
              onClick={() => setViewingRequest(r)}
              className="px-2 py-0.5 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE]"
            >
              View Details
            </button>
          </div>
        ),
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Field Coordinator"
      pageTitle={stats.assignedArea ? `${stats.assignedArea} Coordination` : 'Field Operations'}
      sections={[
        { id: 'requests', label: 'Incoming Requests' },
        { id: 'escalate', label: 'Escalate to Main Command' },
        { id: 'resources', label: 'Available Resources (View)' },
        { id: 'deliveries', label: 'Allocations & Deliveries' },
        { id: 'users', label: 'Area Residents' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Assigned Area</p>
          <p className="font-display text-sm font-semibold text-[#1B365D] mt-1.5 truncate">{stats.assignedArea || '—'}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Area Residents</p>
          <p className="font-display text-2xl font-semibold text-slate-900 tabular-nums mt-1">{stats.totalCommunityUsers ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Pending Review</p>
          <p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{stats.pendingRequests ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Verified</p>
          <p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{stats.verifiedRequests ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Escalated</p>
          <p className="font-display text-2xl font-semibold text-[#3B6998] tabular-nums mt-1">{stats.escalatedRequests ?? 0}</p>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{feedback}</div>
      )}
      {error && (
        <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>
      )}

      {section === 'requests' && (
        <DataTable
          columns={requestColumns}
          data={requests}
          rowKey={(r) => r.requestId}
          loading={loading}
          highlightRow={(r) => r.urgency === 'CRITICAL'}
          emptyMessage="No community requests in your assigned area."
        />
      )}

      {section === 'escalate' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Verified Requests Ready for Escalation
            </h2>
            <p className="text-xs text-slate-500">
              Select one or more verified requests to consolidate into an official Aid Need for the Main Coordinator.
            </p>
            {verifiedList.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">No verified requests awaiting escalation.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                {verifiedList.map((r) => (
                  <label
                    key={r.requestId}
                    className="flex items-start gap-3 p-4 hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(r.requestId)}
                      onChange={() => toggleSelect(r.requestId)}
                      className="mt-1"
                    />
                    <div className="flex-1 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900">
                          #{r.requestId} · {r.resourceType} ({r.requiredQuantity})
                        </span>
                        <StatusBadge status={r.urgency} />
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{r.location} · {r.affectedPeople} affected</p>
                      <p className="text-xs text-slate-500 mt-0.5">{r.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleEscalate} className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900">Escalation Summary</h3>
            <p className="text-xs text-slate-500">
              Selected requests: <span className="font-mono-num font-semibold">{selectedIds.length}</span>
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Consolidated Need Description</label>
              <textarea
                rows={3}
                value={consolidatedDesc}
                onChange={(e) => setConsolidatedDesc(e.target.value)}
                placeholder="Summarize combined ward requirement and site conditions"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Field Coordinator Remarks</label>
              <input
                type="text"
                value={escalationRemarks}
                onChange={(e) => setEscalationRemarks(e.target.value)}
                placeholder="Urgency verification notes for Main Coordinator"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847]"
            >
              Escalate to Main Coordinator
            </button>
          </form>
        </div>
      )}

      {section === 'resources' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Informational view of verified organization inventory. Final resource allocation is controlled by the Main Coordinator.
          </p>
          <DataTable
            columns={[
              { key: 'id', header: 'Offer', render: (o: any) => <span className="font-mono-num text-xs">#{o.offerId}</span> },
              { key: 'org', header: 'Organization', render: (o: any) => o.organizationName },
              {
                key: 'type',
                header: 'Resource Type & Details',
                render: (o: any) => (
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-900">
                      {o.resourceType}
                      {o.vehicleType ? ` — ${o.vehicleType}` : ''}
                    </p>
                    {o.resourceCategory === 'RESCUE_VEHICLE' ? (
                      <p className="text-[11px] text-slate-500">
                        {o.vehicleCapacity ? `Capacity: ${o.vehicleCapacity}` : ''}
                        {o.vehicleCapacity && o.currentLocation ? ' · ' : ''}
                        {o.currentLocation ? `Location: ${o.currentLocation}` : ''}
                      </p>
                    ) : o.storageLocation ? (
                      <p className="text-[11px] text-slate-500">Storage: {o.storageLocation}</p>
                    ) : null}
                  </div>
                ),
              },
              {
                key: 'avail',
                header: 'Available / Total',
                align: 'right',
                render: (o: any) => (
                  <span className="font-mono-num">
                    {o.availableQuantity} / {o.totalQuantity} {o.unit}
                  </span>
                ),
              },
              {
                key: 'exp',
                header: 'Expiry / Location',
                render: (o: any) =>
                  o.resourceCategory === 'RESCUE_VEHICLE' ? (
                    <span className="text-xs text-slate-600">{o.currentLocation || '—'}</span>
                  ) : (
                    <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span>
                  ),
              },
              { key: 'status', header: 'Status', render: (o: any) => <StatusBadge status={o.status} /> },
            ]}
            data={resources}
            rowKey={(o: any) => o.offerId}
            loading={loading}
          />
        </div>
      )}

      {section === 'deliveries' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Area Resource Allocations</h2>
            <DataTable
              columns={[
                { key: 'id', header: 'Alloc ID', render: (a: any) => <span className="font-mono-num text-xs">#{a.allocationId}</span> },
                { key: 'org', header: 'Supplier', render: (a: any) => a.organizationName },
                {
                  key: 'res',
                  header: 'Resource / Vehicle',
                  render: (a: any) => (
                    <div>
                      <p>{a.resourceType}{a.vehicleType ? ` — ${a.vehicleType}` : ''}</p>
                      {Array.isArray(a.reservedVehicleCodes) && a.reservedVehicleCodes.length > 0 && (
                        <p className="text-[11px] font-mono-num text-slate-500">Units: {a.reservedVehicleCodes.join(', ')}</p>
                      )}
                    </div>
                  ),
                },
                { key: 'qty', header: 'Qty', align: 'right', render: (a: any) => <span className="font-mono-num">{a.allocatedQuantity}</span> },
                {
                  key: 'status',
                  header: 'Status',
                  render: (a: any) => (
                    <div className="space-y-1">
                      <StatusBadge status={a.status} />
                      {a.resourceCategory === 'RESCUE_VEHICLE' && a.vehicleReturnStatus && a.vehicleReturnStatus !== 'NOT_APPLICABLE' && (
                        <div><StatusBadge status={a.vehicleReturnStatus} /></div>
                      )}
                    </div>
                  ),
                },
              ]}
              data={allocations}
              rowKey={(a: any) => a.allocationId}
              emptyMessage="No central allocations assigned to your area yet."
            />
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Volunteer Delivery Progress</h2>
            <DataTable
              columns={[
                { key: 'id', header: 'Task', render: (t: any) => <span className="font-mono-num text-xs">#{t.taskId}</span> },
                { key: 'vol', header: 'Volunteer / Operator', render: (t: any) => t.operatorName || t.volunteerName },
                {
                  key: 'res',
                  header: 'Cargo / Vehicle',
                  render: (t: any) =>
                    t.vehicleType
                      ? `${t.vehicleType} (${t.assignedQuantity})${t.reservedVehicleCodes ? ` · ${t.reservedVehicleCodes}` : ''}`
                      : `${t.resourceType} (${t.assignedQuantity})`,
                },
                { key: 'loc', header: 'Drop-off Point', render: (t: any) => t.deliveryLocation },
                {
                  key: 'status',
                  header: 'Delivery Status',
                  render: (t: any) => (
                    <div className="space-y-1">
                      <StatusBadge status={t.status} />
                      {t.resourceCategory === 'RESCUE_VEHICLE' && t.vehicleReturnStatus && t.vehicleReturnStatus !== 'NOT_APPLICABLE' && (
                        <div><StatusBadge status={t.vehicleReturnStatus} /></div>
                      )}
                    </div>
                  ),
                },
                { key: 'ack', header: 'Acknowledgement', render: (t: any) => <span className="text-xs">{t.acknowledged ? 'Signed' : 'Pending'}</span> },
              ]}
              data={tasks}
              rowKey={(t: any) => t.taskId}
              emptyMessage="No volunteer dispatch tasks in your area yet."
            />
          </div>
        </div>
      )}

      {section === 'users' && (
        <DataTable
          columns={[
            { key: 'id', header: 'ID', render: (u: any) => <span className="font-mono-num text-xs">#{u.userId}</span> },
            { key: 'name', header: 'Resident Name', render: (u: any) => u.fullName },
            { key: 'email', header: 'Email', render: (u: any) => <span className="text-xs">{u.email}</span> },
            { key: 'phone', header: 'Phone', render: (u: any) => <span className="font-mono-num text-xs">{u.phone || '—'}</span> },
            { key: 'area', header: 'Area', render: (u: any) => u.area },
          ]}
          data={users}
          rowKey={(u: any) => u.userId}
          loading={loading}
        />
      )}

      {viewingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1B365D]">
                  Community Request #{viewingRequest.requestId}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submitted {new Date(viewingRequest.submissionDate).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={viewingRequest.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-500">Resident</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingRequest.requesterName}</p>
              </div>
              <div>
                <p className="text-slate-500">Phone</p>
                <p className="font-mono-num text-slate-900 mt-0.5">{viewingRequest.requesterPhone || '—'}</p>
              </div>
              <div>
                <p className="text-slate-500">Resource Type</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingRequest.resourceType}</p>
              </div>
              <div>
                <p className="text-slate-500">Quantity / Affected</p>
                <p className="font-mono-num text-slate-900 mt-0.5">
                  {viewingRequest.requiredQuantity} units ({viewingRequest.affectedPeople} people)
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Location</p>
                <p className="text-slate-900 mt-0.5">{viewingRequest.location}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Description</p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">{viewingRequest.description}</p>
              </div>
              <div>
                <p className="text-slate-500">Urgency</p>
                <div className="mt-1"><StatusBadge status={viewingRequest.urgency} /></div>
              </div>
              <div>
                <p className="text-slate-500">Delivery Status</p>
                <p className="text-slate-900 mt-1">
                  {viewingRequest.deliveryStatus
                    ? `${viewingRequest.deliveryStatus.replace(/_/g, ' ')}${viewingRequest.assignedVolunteerName ? ` · ${viewingRequest.assignedVolunteerName}` : ''}`
                    : 'Not dispatched yet'}
                </p>
              </div>
              {(viewingRequest.verifiedAt || viewingRequest.escalatedAt) && (
                <>
                  <div>
                    <p className="text-slate-500">Verified At</p>
                    <p className="font-mono-num text-slate-900 mt-0.5">
                      {viewingRequest.verifiedAt ? new Date(viewingRequest.verifiedAt).toLocaleString() : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Escalated At</p>
                    <p className="font-mono-num text-slate-900 mt-0.5">
                      {viewingRequest.escalatedAt ? new Date(viewingRequest.escalatedAt).toLocaleString() : '—'}
                    </p>
                  </div>
                </>
              )}
              {(viewingRequest.fieldNotes || viewingRequest.rejectionReason) && (
                <div className="col-span-2 p-3 rounded bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">{viewingRequest.rejectionReason ? 'Rejection Reason' : 'Field Notes'}</p>
                  <p className="text-slate-800 mt-0.5">{viewingRequest.rejectionReason || viewingRequest.fieldNotes}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewingRequest(null)}
                className="px-4 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
