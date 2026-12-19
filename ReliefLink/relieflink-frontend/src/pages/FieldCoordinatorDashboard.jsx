import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { coordinatorService } from '../services/coordinatorService.js';
import { requestService } from '../services/requestService.js';
import { allocationService } from '../services/allocationService.js';
import { volunteerService } from '../services/volunteerService.js';

export default function FieldCoordinatorDashboard() {
  const [section, setSection] = useState('requests');
  const [stats, setStats] = useState({});
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);
  const [consolidatedDesc, setConsolidatedDesc] = useState('');
  const [escalationRemarks, setEscalationRemarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [viewingRequest, setViewingRequest] = useState(null);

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
      setStats(dash); setRequests(reqList); setUsers(userList);
      setResources(resList); setAllocations(allocList); setTasks(taskList);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = window.setInterval(() => loadData(true), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleUnderReview = async (id) => {
    setError(''); setFeedback('');
    try {
      await requestService.markUnderReview(id, notesMap[id] || 'Marked under field review.');
      setFeedback(`Request #${id} marked as UNDER_REVIEW.`);
      await loadData();
    } catch (err) { setError(err?.response?.data?.message || 'Status update failed.'); }
  };

  const handleVerify = async (id) => {
    setError(''); setFeedback('');
    try {
      await requestService.verify(id, notesMap[id] || 'Verified on-site.');
      setFeedback(`Request #${id} verified and sent to Main Coordinator.`);
      await loadData();
    } catch (err) { setError(err?.response?.data?.message || 'Verification failed.'); }
  };

  const handleReject = async (id) => {
    const reason = notesMap[id];
    if (!reason || !reason.trim()) { setError('Enter a rejection reason before rejecting.'); return; }
    setError(''); setFeedback('');
    try {
      await requestService.reject(id, reason.trim());
      setFeedback(`Request #${id} rejected.`);
      await loadData();
    } catch (err) { setError(err?.response?.data?.message || 'Rejection failed.'); }
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    if (!selectedIds.length) { setError('Select at least one VERIFIED request.'); return; }
    try {
      const need = await coordinatorService.escalate({ requestIds: selectedIds, consolidatedDescription: consolidatedDesc, remarks: escalationRemarks });
      setSelectedIds([]); setConsolidatedDesc(''); setEscalationRemarks('');
      setFeedback(`Escalated as Aid Need #${need.needId}.`);
      await loadData();
    } catch (err) { setError(err?.response?.data?.message || 'Escalation failed.'); }
  };

  const verifiedList = requests.filter(
    (r) => (r.status === 'VERIFIED' || r.status === 'VERIFIED_AND_ESCALATED') && !r.aidNeedId
  );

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
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Assigned Area</p><p className="font-display text-sm font-semibold text-[#1B365D] mt-1">{stats.assignedArea || '—'}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Residents</p><p className="font-display text-2xl font-semibold tabular-nums mt-1">{stats.totalCommunityUsers ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Pending</p><p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{stats.pendingRequests ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Verified</p><p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{stats.verifiedRequests ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Escalated</p><p className="font-display text-2xl font-semibold text-[#3B6998] tabular-nums mt-1">{stats.escalatedRequests ?? 0}</p></div>
      </div>

      {feedback && <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{feedback}</div>}
      {error && <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>}

      {section === 'requests' && (
        <DataTable
          columns={[
            { key: 'id', header: 'Req', render: (r) => <span className="font-mono-num text-xs">#{r.requestId}</span> },
            { key: 'res', header: 'Resident', render: (r) => <div><p className="font-medium">{r.requesterName}</p><p className="text-xs text-slate-500">{r.requesterPhone}</p></div> },
            {
              key: 'det',
              header: 'Requirement & Duplicate Check',
              render: (r) => (
                <div className="max-w-xs space-y-1">
                  <p className="font-medium">{r.resourceType} ({r.requiredQuantity})</p>
                  <p className="text-xs text-slate-600">{r.location}</p>
                  <p className="text-xs text-slate-500">{r.description}</p>
                  <p className="text-[11px] text-slate-400 font-mono-num">Submitted: {new Date(r.submissionDate).toLocaleDateString()}</p>
                  {r.duplicateWarning && <div className="p-2 rounded bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">Duplicate Warning: {r.potentialDuplicateSummary}</div>}
                </div>
              ),
            },
            { key: 'urg', header: 'Urgency', render: (r) => <StatusBadge status={r.urgency} /> },
            {
              key: 'st',
              header: 'Status',
              render: (r) => (
                <div className="space-y-1">
                  <StatusBadge status={r.status} />
                  {r.deliveryStatus && (
                    <p className="text-[11px] text-slate-500">Delivery: {r.deliveryStatus.replace(/_/g, ' ')}</p>
                  )}
                </div>
              ),
            },
            {
              key: 'act',
              header: 'Verification',
              render: (r) =>
                r.status === 'PENDING' || r.status === 'UNDER_REVIEW' ? (
                  <div className="space-y-2 min-w-[230px]">
                    <input type="text" placeholder="Notes / reason" value={notesMap[r.requestId] || ''} onChange={(e) => setNotesMap({ ...notesMap, [r.requestId]: e.target.value })} className="rl-input text-xs py-1" />
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => setViewingRequest(r)} className="px-2 py-1 text-xs text-slate-700 bg-slate-100 border border-slate-200 rounded">View</button>
                      {r.status === 'PENDING' && (
                        <button type="button" onClick={() => handleUnderReview(r.requestId)} className="px-2 py-1 text-xs text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded">Review</button>
                      )}
                      <button type="button" onClick={() => handleVerify(r.requestId)} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Verify</button>
                      <button type="button" onClick={() => handleReject(r.requestId)} className="px-2.5 py-1 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">{r.rejectionReason || r.fieldNotes || 'Reviewed'}</p>
                    <button type="button" onClick={() => setViewingRequest(r)} className="px-2 py-0.5 text-xs text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded">View Details</button>
                  </div>
                ),
            },
          ]}
          data={requests}
          rowKey={(r) => r.requestId}
          loading={loading}
          highlightRow={(r) => r.urgency === 'CRITICAL'}
        />
      )}

      {section === 'escalate' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rl-card p-6 space-y-3">
            <h2 className="font-display text-base font-semibold">Verified Requests Ready for Escalation</h2>
            {verifiedList.map((r) => (
              <label key={r.requestId} className="flex items-start gap-3 p-3 border border-slate-200 rounded-md cursor-pointer">
                <input type="checkbox" checked={selectedIds.includes(r.requestId)} onChange={() => setSelectedIds((p) => p.includes(r.requestId) ? p.filter((x) => x !== r.requestId) : [...p, r.requestId])} className="mt-1" />
                <div className="text-sm"><p className="font-medium">#{r.requestId} · {r.resourceType} ({r.requiredQuantity})</p><p className="text-xs text-slate-500">{r.location}</p></div>
              </label>
            ))}
          </div>
          <form onSubmit={handleEscalate} className="lg:col-span-5 rl-card p-6 space-y-4">
            <h3 className="font-display text-base font-semibold">Escalate to Main Coordinator</h3>
            <textarea rows={3} placeholder="Consolidated description" value={consolidatedDesc} onChange={(e) => setConsolidatedDesc(e.target.value)} className="rl-input" />
            <input type="text" placeholder="Coordinator remarks" value={escalationRemarks} onChange={(e) => setEscalationRemarks(e.target.value)} className="rl-input" />
            <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1B365D] rounded-md">Escalate Requests</button>
          </form>
        </div>
      )}

      {section === 'resources' && (
        <DataTable
          columns={[
            { key: 'id', header: 'Offer', render: (o) => <span className="font-mono-num text-xs">#{o.offerId}</span> },
            { key: 'org', header: 'Organization', render: (o) => o.organizationName },
            {
              key: 'type',
              header: 'Resource & Details',
              render: (o) => (
                <div className="space-y-0.5">
                  <p className="font-medium">{o.resourceType}{o.vehicleType ? ` — ${o.vehicleType}` : ''}</p>
                  {o.resourceCategory === 'RESCUE_VEHICLE' ? (
                    <p className="text-[11px] text-slate-500">
                      {o.vehicleCapacity ? `Capacity: ${o.vehicleCapacity}` : ''}{o.vehicleCapacity && o.currentLocation ? ' · ' : ''}{o.currentLocation ? `Location: ${o.currentLocation}` : ''}
                    </p>
                  ) : o.storageLocation ? (
                    <p className="text-[11px] text-slate-500">Storage: {o.storageLocation}</p>
                  ) : null}
                </div>
              ),
            },
            { key: 'avail', header: 'Available / Total', align: 'right', render: (o) => <span className="font-mono-num">{o.availableQuantity} / {o.totalQuantity} {o.unit}</span> },
            { key: 'exp', header: 'Expiry / Location', render: (o) => o.resourceCategory === 'RESCUE_VEHICLE' ? <span className="text-xs text-slate-600">{o.currentLocation || '—'}</span> : <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span> },
            { key: 'st', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
          ]}
          data={resources}
          rowKey={(o) => o.offerId}
        />
      )}

      {section === 'deliveries' && (
        <div className="space-y-6">
          <DataTable
            columns={[
              { key: 'id', header: 'Alloc', render: (a) => <span className="font-mono-num text-xs">#{a.allocationId}</span> },
              { key: 'org', header: 'Supplier', render: (a) => a.organizationName },
              {
                key: 'res',
                header: 'Resource / Vehicle',
                render: (a) => (
                  <div>
                    <p>{a.resourceType}{a.vehicleType ? ` — ${a.vehicleType}` : ''}</p>
                    {Array.isArray(a.reservedVehicleCodes) && a.reservedVehicleCodes.length > 0 && (
                      <p className="text-[11px] font-mono-num text-slate-500">Units: {a.reservedVehicleCodes.join(', ')}</p>
                    )}
                  </div>
                ),
              },
              { key: 'qty', header: 'Qty', align: 'right', render: (a) => <span className="font-mono-num">{a.allocatedQuantity}</span> },
              {
                key: 'st',
                header: 'Status',
                render: (a) => (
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
            rowKey={(a) => a.allocationId}
          />
          <DataTable
            columns={[
              { key: 'id', header: 'Task', render: (t) => <span className="font-mono-num text-xs">#{t.taskId}</span> },
              { key: 'vol', header: 'Volunteer / Operator', render: (t) => t.operatorName || t.volunteerName },
              { key: 'res', header: 'Cargo / Vehicle', render: (t) => t.vehicleType ? `${t.vehicleType} (${t.assignedQuantity})${t.reservedVehicleCodes ? ` · ${t.reservedVehicleCodes}` : ''}` : `${t.resourceType} (${t.assignedQuantity})` },
              { key: 'loc', header: 'Location', render: (t) => t.deliveryLocation },
              {
                key: 'st',
                header: 'Status',
                render: (t) => (
                  <div className="space-y-1">
                    <StatusBadge status={t.status} />
                    {t.resourceCategory === 'RESCUE_VEHICLE' && t.vehicleReturnStatus && t.vehicleReturnStatus !== 'NOT_APPLICABLE' && (
                      <div><StatusBadge status={t.vehicleReturnStatus} /></div>
                    )}
                  </div>
                ),
              },
            ]}
            data={tasks}
            rowKey={(t) => t.taskId}
          />
        </div>
      )}

      {section === 'users' && (
        <DataTable
          columns={[
            { key: 'id', header: 'ID', render: (u) => <span className="font-mono-num text-xs">#{u.userId}</span> },
            { key: 'name', header: 'Resident', render: (u) => u.fullName },
            { key: 'email', header: 'Email', render: (u) => u.email },
            { key: 'phone', header: 'Phone', render: (u) => u.phone },
          ]}
          data={users}
          rowKey={(u) => u.userId}
        />
      )}

      {viewingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1B365D]">Community Request #{viewingRequest.requestId}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{viewingRequest.location}</p>
              </div>
              <StatusBadge status={viewingRequest.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><p className="text-slate-500">Resident</p><p className="font-medium mt-0.5">{viewingRequest.requesterName}</p></div>
              <div><p className="text-slate-500">Phone</p><p className="font-mono-num mt-0.5">{viewingRequest.requesterPhone || '—'}</p></div>
              <div><p className="text-slate-500">Resource</p><p className="font-medium mt-0.5">{viewingRequest.resourceType}</p></div>
              <div><p className="text-slate-500">Qty / People</p><p className="font-mono-num mt-0.5">{viewingRequest.requiredQuantity} ({viewingRequest.affectedPeople})</p></div>
              <div className="col-span-2"><p className="text-slate-500">Description</p><p className="mt-0.5">{viewingRequest.description}</p></div>
              {(viewingRequest.verifiedAt || viewingRequest.escalatedAt) && (
                <>
                  <div><p className="text-slate-500">Verified At</p><p className="font-mono-num mt-0.5">{viewingRequest.verifiedAt ? new Date(viewingRequest.verifiedAt).toLocaleString() : '—'}</p></div>
                  <div><p className="text-slate-500">Escalated At</p><p className="font-mono-num mt-0.5">{viewingRequest.escalatedAt ? new Date(viewingRequest.escalatedAt).toLocaleString() : '—'}</p></div>
                </>
              )}
              {(viewingRequest.fieldNotes || viewingRequest.rejectionReason) && (
                <div className="col-span-2 p-3 rounded bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">{viewingRequest.rejectionReason ? 'Rejection Reason' : 'Field Notes'}</p>
                  <p className="mt-0.5">{viewingRequest.rejectionReason || viewingRequest.fieldNotes}</p>
                </div>
              )}
            </div>
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setViewingRequest(null)} className="px-4 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
