import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import SimpleBarChart from '../components/SimpleBarChart.jsx';
import { coordinatorService } from '../services/coordinatorService.js';
import { allocationService } from '../services/allocationService.js';
import { resourceService } from '../services/resourceService.js';
import { volunteerService } from '../services/volunteerService.js';

export default function MainCoordinatorDashboard() {
  const [section, setSection] = useState('assessment');
  const [stats, setStats] = useState({});
  const [coordinators, setCoordinators] = useState([]);
  const [escalatedRequests, setEscalatedRequests] = useState([]);
  const [aidNeeds, setAidNeeds] = useState([]);
  const [approvedNeeds, setApprovedNeeds] = useState([]);
  const [unfilteredOffers, setUnfilteredOffers] = useState([]);
  const [resources, setResources] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [acknowledgements, setAcknowledgements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allocLoading, setAllocLoading] = useState(false);
  const [allocError, setAllocError] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterOrgId, setFilterOrgId] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [remarksMap, setRemarksMap] = useState({});
  const [reqRemarksMap, setReqRemarksMap] = useState({});
  const [viewingEscalatedRequest, setViewingEscalatedRequest] = useState(null);
  const [allocNeedId, setAllocNeedId] = useState('');
  const [allocOfferId, setAllocOfferId] = useState('');
  const [allocQty, setAllocQty] = useState('');
  const [allocRegion, setAllocRegion] = useState('');
  const [allocRemarks, setAllocRemarks] = useState('');
  const [allocVolunteerId, setAllocVolunteerId] = useState('');
  const [allocVehicleType, setAllocVehicleType] = useState('');
  const [allocVehicleCapacity, setAllocVehicleCapacity] = useState('');
  const [allocOperatorName, setAllocOperatorName] = useState('');
  const [allocVehicleIds, setAllocVehicleIds] = useState([]);
  const [offerVehicles, setOfferVehicles] = useState([]);
  const [returnModalTask, setReturnModalTask] = useState(null);
  const [returnLocation, setReturnLocation] = useState('');
  const [returnRemarks, setReturnRemarks] = useState('');
  const [dispAllocId, setDispAllocId] = useState('');
  const [dispVolunteerId, setDispVolunteerId] = useState('');
  const [dispLocation, setDispLocation] = useState('');
  const [dispQty, setDispQty] = useState('');
  const [dispNotes, setDispNotes] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadAllocationLookups = async (silent = false) => {
    if (!silent) setAllocLoading(true);
    setAllocError('');
    try {
      const [eligible, activeOffers] = await Promise.all([
        coordinatorService.getApprovedAidNeeds(),
        coordinatorService.getMainResources({ onlyAvailable: true }),
      ]);
      setApprovedNeeds(Array.isArray(eligible) ? eligible : []);
      setUnfilteredOffers(Array.isArray(activeOffers) ? activeOffers : []);
    } catch (err) {
      setAllocError(err?.response?.data?.message || 'Unable to load approved Aid Needs or available Resource Offers.');
    } finally {
      if (!silent) setAllocLoading(false);
    }
  };

  const loadAll = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [dash, fcs, escReqs, needs, resList, allocList, volList, taskList, ackList] = await Promise.all([
        coordinatorService.getMainDashboard(),
        coordinatorService.getFieldCoordinators(),
        coordinatorService.getVerifiedRequests(),
        coordinatorService.getAidNeeds(),
        coordinatorService.getMainResources({ resourceType: filterType || undefined, organizationId: filterOrgId || undefined, onlyAvailable }),
        allocationService.getAll(),
        volunteerService.getDirectory(),
        volunteerService.getAllDispatchTasks(),
        volunteerService.getAcknowledgements(),
      ]);
      setStats(dash); setCoordinators(fcs); setEscalatedRequests(Array.isArray(escReqs) ? escReqs : []);
      setAidNeeds(needs); setResources(resList);
      setAllocations(allocList); setVolunteers(volList); setTasks(taskList); setAcknowledgements(ackList);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, [filterType, filterOrgId, onlyAvailable]);
  useEffect(() => {
    loadAllocationLookups();
    const timer = window.setInterval(() => {
      loadAll(true);
      loadAllocationLookups(true);
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleNeedDecision = async (needId, status) => {
    setFeedback(''); setError('');
    try {
      await coordinatorService.decideAidNeed(needId, status, remarksMap[needId] || `Marked ${status}`);
      setFeedback(`Aid Need #${needId} marked ${status}.`);
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err) { setError(err?.response?.data?.message || 'Unable to update Aid Need.'); }
  };

  const handleRequestDecision = async (requestId, status) => {
    setFeedback(''); setError('');
    const note = (reqRemarksMap[requestId] || '').trim();
    if (status === 'REJECTED' && !note) {
      setError(`Enter a rejection reason for Request #${requestId} before rejecting.`);
      return;
    }
    try {
      if (status === 'APPROVED') {
        const createdNeed = await coordinatorService.approveRequest(requestId, note || `Approved from Community Request #${requestId}.`);
        setAllocNeedId(String(createdNeed.needId));
        setAllocRegion(createdNeed.location || '');
        const rem = createdNeed.remainingQuantity ?? createdNeed.totalQuantityRequired;
        setAllocQty(rem > 0 ? String(rem) : '');
        setFeedback(`Request #${requestId} approved — Aid Need #${createdNeed.needId} created and selected in Resource Allocation.`);
      } else {
        await coordinatorService.rejectRequest(requestId, note);
        setFeedback(`Request #${requestId} rejected and removed from verified requests.`);
      }
      setViewingEscalatedRequest(null);
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err) {
      setError(err?.response?.data?.message || `Unable to update Request #${requestId}.`);
    }
  };

  const handleOfferChange = async (nextOfferId) => {
    setAllocOfferId(nextOfferId);
    setAllocVehicleIds([]);
    setOfferVehicles([]);
    const found = unfilteredOffers.find((o) => String(o.offerId) === nextOfferId);
    if (found && found.resourceCategory === 'RESCUE_VEHICLE') {
      setAllocVehicleType(found.vehicleType || '');
      setAllocVehicleCapacity(found.vehicleCapacity || '');
      if (Array.isArray(found.vehicles) && found.vehicles.length > 0) setOfferVehicles(found.vehicles);
      else {
        try {
          const units = await resourceService.getVehicles(found.offerId);
          setOfferVehicles(Array.isArray(units) ? units : []);
        } catch { setOfferVehicles([]); }
      }
    } else {
      setAllocVehicleType(''); setAllocVehicleCapacity(''); setAllocOperatorName('');
    }
  };

  const toggleVehicleSelection = (vehicleId) => {
    setAllocVehicleIds((prev) => {
      const next = prev.includes(vehicleId) ? prev.filter((id) => id !== vehicleId) : [...prev, vehicleId];
      if (next.length > 0) setAllocQty(String(next.length));
      return next;
    });
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    setFeedback(''); setError('');
    const chosenNeed = approvedNeeds.find((n) => String(n.needId) === allocNeedId);
    const chosenOffer = availableOffers.find((o) => String(o.offerId) === allocOfferId);
    const isVeh = chosenOffer?.resourceCategory === 'RESCUE_VEHICLE';
    const qtyNum = isVeh && allocVehicleIds.length > 0 ? allocVehicleIds.length : Number(allocQty);
    if (!chosenNeed) { setError('Select an approved Aid Need.'); return; }
    if (chosenNeed.approvalStatus === 'FULLY_ALLOCATED' || chosenNeed.allocatedQuantity >= chosenNeed.totalQuantityRequired) {
      setError(`Aid Need #${chosenNeed.needId} is already FULLY_ALLOCATED.`);
      return;
    }
    if (!chosenOffer) { setError('Select an available Resource Offer.'); return; }
    if (!qtyNum || qtyNum <= 0) { setError('Allocated quantity must be greater than zero.'); return; }
    if (qtyNum > chosenOffer.availableQuantity) {
      setError(`Allocated quantity (${qtyNum}) exceeds available ${isVeh ? 'vehicles' : 'stock'} (${chosenOffer.availableQuantity}).`);
      return;
    }
    try {
      const created = await allocationService.create({
        needId: Number(allocNeedId),
        offerId: Number(allocOfferId),
        allocatedQuantity: qtyNum,
        allocatedRegion: allocRegion,
        remarks: allocRemarks || undefined,
        volunteerId: allocVolunteerId ? Number(allocVolunteerId) : undefined,
        operatorName: isVeh && allocOperatorName.trim() ? allocOperatorName.trim() : undefined,
        vehicleType: isVeh && allocVehicleType.trim() ? allocVehicleType.trim() : undefined,
        vehicleCapacity: isVeh && allocVehicleCapacity.trim() ? allocVehicleCapacity.trim() : undefined,
        vehicleIds: isVeh && allocVehicleIds.length > 0 ? allocVehicleIds : undefined,
      });
      setAllocNeedId(''); setAllocOfferId(''); setAllocQty(''); setAllocRegion(''); setAllocRemarks(''); setAllocVolunteerId('');
      setAllocVehicleType(''); setAllocVehicleCapacity(''); setAllocOperatorName(''); setAllocVehicleIds([]); setOfferVehicles([]);
      const dispatchNote = created.assignedVolunteerName ? ` Dispatch Task #${created.assignedTaskId} assigned to ${created.assignedVolunteerName}.` : '';
      setFeedback(`Allocation #${created.allocationId} confirmed.${isVeh ? ' Vehicles reserved until returned.' : ''}${dispatchNote}`);
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err) { setError(err?.response?.data?.message || 'Allocation failed.'); }
  };

  const handleRecordReturn = async (e) => {
    e.preventDefault();
    if (!returnModalTask) return;
    setFeedback(''); setError('');
    try {
      await volunteerService.recordVehicleReturn(returnModalTask.taskId, {
        returnLocation: returnLocation.trim() || undefined,
        remarks: returnRemarks.trim() || undefined,
      });
      setFeedback(`Vehicle return recorded for Task #${returnModalTask.taskId}.`);
      setReturnModalTask(null); setReturnLocation(''); setReturnRemarks('');
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err) { setError(err?.response?.data?.message || 'Unable to record vehicle return.'); }
  };

  const handleDispatch = async (e) => {
    e.preventDefault();
    setFeedback(''); setError('');
    try {
      const created = await volunteerService.createDispatchTask({ allocationId: Number(dispAllocId), volunteerId: Number(dispVolunteerId), deliveryLocation: dispLocation, assignedQuantity: Number(dispQty), notes: dispNotes });
      setDispQty(''); setDispNotes('');
      setFeedback(`Dispatch Task #${created.taskId} assigned.`);
      await loadAll();
    } catch (err) { setError(err?.response?.data?.message || 'Unable to assign dispatch.'); }
  };

  const pendingNeeds = aidNeeds.filter((n) => n.approvalStatus === 'PENDING');
  const availableOffers = unfilteredOffers.filter((r) => r.availableQuantity > 0 && r.status !== 'EXPIRED');
  const distinctOrgs = Array.from(new Map(unfilteredOffers.map((r) => [r.organizationId, r.organizationName])).entries());
  const selectedNeed = approvedNeeds.find((n) => String(n.needId) === allocNeedId) || null;
  const selectedOffer = availableOffers.find((o) => String(o.offerId) === allocOfferId) || null;
  const isSelectedVehicleOffer = selectedOffer?.resourceCategory === 'RESCUE_VEHICLE';
  const filteredResources = filterCategory === 'ALL' ? resources : resources.filter((o) => (o.resourceCategory || 'CONSUMABLE') === filterCategory);
  const foodPacketOffers = filteredResources.filter((o) => o.resourceCategory === 'FOOD_PACKETS');
  const rescueVehicleOffers = filteredResources.filter((o) => o.resourceCategory === 'RESCUE_VEHICLE');

  return (
    <DashboardLayout
      roleLabel="Main Coordinator Command"
      pageTitle="Central Emergency Assessment & Allocation"
      sections={[
        { id: 'assessment', label: 'Emergency Prioritization' },
        { id: 'escalations', label: 'Pending Escalations' },
        { id: 'allocation', label: 'Resource Allocation' },
        { id: 'resources', label: 'Resource Availability' },
        { id: 'coordinators', label: 'Field Coordinators' },
        { id: 'monitoring', label: 'Delivery Monitoring' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Critical Emergencies</p><p className="font-display text-2xl font-semibold text-[#991B1B] tabular-nums mt-1">{stats.criticalEmergencies ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Pending Escalations</p><p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{stats.pendingEscalations ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Approved Aid Needs</p><p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{stats.approvedAidNeeds ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Coordinators / Areas</p><p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{stats.totalFieldCoordinators ?? 0} / {stats.totalAffectedAreas ?? 0}</p></div>
      </div>

      {feedback && <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{feedback}</div>}
      {error && <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>}

      {section === 'assessment' && (
        <div className="space-y-6">
          <DataTable
            columns={[
              { key: 'id', header: 'Need', render: (n) => <div><span className="font-mono-num text-xs font-semibold">#{n.needId}</span><p className="text-xs text-slate-600">{n.fieldCoordinatorArea || n.location}</p>{n.fieldCoordinatorName && <p className="text-[11px] text-slate-400">{n.fieldCoordinatorName}</p>}</div> },
              { key: 'pri', header: 'Priority', render: (n) => <div><StatusBadge status={n.priorityLevel} /><p className="font-mono-num text-xs text-slate-500 mt-1">Score: {n.priorityScore}/100</p></div> },
              { key: 'det', header: 'Emergency Summary', render: (n) => <div className="max-w-xs"><p className="font-medium">{n.resourceType}</p><p className="text-xs text-slate-600">{n.needDescription}</p></div> },
              { key: 'qty', header: 'Allocated / Req', align: 'right', render: (n) => <span className="font-mono-num text-xs">{n.allocatedQuantity} / {n.totalQuantityRequired} ({n.affectedPeople} people)</span> },
              { key: 'st', header: 'Approval', render: (n) => <StatusBadge status={n.approvalStatus} /> },
              {
                key: 'act',
                header: 'Central Decision',
                render: (n) =>
                  n.approvalStatus === 'PENDING' ? (
                    <div className="space-y-2 min-w-[200px]">
                      <input type="text" placeholder="Coordinator remarks" onChange={(e) => setRemarksMap({ ...remarksMap, [n.needId]: e.target.value })} className="rl-input text-xs py-1" />
                      <div className="flex gap-2">
                        <button onClick={() => handleNeedDecision(n.needId, 'APPROVED')} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Approve</button>
                        <button onClick={() => handleNeedDecision(n.needId, 'REJECTED')} className="px-2.5 py-1 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">{n.coordinatorRemarks || 'Processed'}</span>
                  ),
              },
            ]}
            data={aidNeeds}
            rowKey={(n) => n.needId}
            loading={loading}
            highlightRow={(n) => n.priorityLevel === 'CRITICAL' && n.approvalStatus !== 'REJECTED'}
          />
          {aidNeeds.length > 0 && (
            <SimpleBarChart
              title="Emergency Priority Score by Area"
              items={aidNeeds.map((n) => ({ label: `#${n.needId} ${n.location}`, value: n.priorityScore, max: 100, tone: n.priorityLevel === 'CRITICAL' ? 'crimson' : 'navy' }))}
            />
          )}
        </div>
      )}

      {section === 'escalations' && (
        <div className="space-y-6">
          <DataTable
            columns={[
              { key: 'id', header: 'Need', render: (n) => <div><span className="font-mono-num text-xs font-semibold">#{n.needId}</span><p className="text-xs text-slate-600">{n.fieldCoordinatorArea || n.location}</p>{n.fieldCoordinatorName && <p className="text-[11px] text-slate-400">{n.fieldCoordinatorName}</p>}</div> },
              { key: 'pri', header: 'Priority', render: (n) => <StatusBadge status={n.priorityLevel} /> },
              { key: 'det', header: 'Summary', render: (n) => <div className="max-w-xs"><p className="font-medium">{n.resourceType}</p><p className="text-xs text-slate-600">{n.needDescription}</p></div> },
              { key: 'qty', header: 'Qty / People', align: 'right', render: (n) => <span className="font-mono-num text-xs">{n.totalQuantityRequired} ({n.affectedPeople} people)</span> },
              {
                key: 'act',
                header: 'Decision',
                render: (n) => (
                  <div className="flex gap-2">
                    <button onClick={() => handleNeedDecision(n.needId, 'APPROVED')} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Approve</button>
                    <button onClick={() => handleNeedDecision(n.needId, 'REJECTED')} className="px-2.5 py-1 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
                  </div>
                ),
              },
            ]}
            data={pendingNeeds}
            rowKey={(n) => n.needId}
            loading={loading}
            emptyMessage="No pending escalations awaiting approval."
          />

          <div className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">Verified &amp; Escalated Community Requests (All Areas)</h3>
            <DataTable
              columns={[
                { key: 'id', header: 'Req ID', render: (r) => <span className="font-mono-num text-xs font-semibold">#{r.requestId}</span> },
                {
                  key: 'requester',
                  header: 'Resident & Area',
                  render: (r) => (
                    <div>
                      <p className="text-xs font-medium text-slate-900">{r.requesterName || '—'}</p>
                      <p className="text-[11px] text-slate-500">{r.assignedArea || r.location}</p>
                      <p className="text-[11px] text-slate-400">FC: {r.assignedCoordinatorName || '—'}</p>
                    </div>
                  ),
                },
                {
                  key: 'res',
                  header: 'Requirement & Location',
                  render: (r) => (
                    <div className="max-w-xs space-y-0.5">
                      <p className="text-xs font-medium">{r.resourceType} — <span className="font-mono-num">{r.requiredQuantity}</span></p>
                      <p className="text-[11px] text-slate-600">{r.location}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{r.description}</p>
                    </div>
                  ),
                },
                { key: 'urg', header: 'Urgency', render: (r) => <StatusBadge status={r.urgency} /> },
                {
                  key: 'verifiedAt',
                  header: 'Verified',
                  render: (r) => <span className="font-mono-num text-[11px] text-slate-600">{r.verifiedAt ? new Date(r.verifiedAt).toLocaleDateString() : new Date(r.submissionDate).toLocaleDateString()}</span>,
                },
                {
                  key: 'st',
                  header: 'Escalation Status',
                  render: (r) => (
                    <div className="space-y-1">
                      <StatusBadge status={r.escalationStatus && r.escalationStatus !== 'NONE' ? r.escalationStatus : r.status} />
                      <p className="text-[10px] text-slate-400">{r.status.replace(/_/g, ' ')}</p>
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Main Decision',
                  render: (r) => (
                    <div className="space-y-1.5 min-w-[210px]">
                      <input
                        type="text"
                        placeholder="Remarks or rejection reason"
                        value={reqRemarksMap[r.requestId] || ''}
                        onChange={(e) => setReqRemarksMap({ ...reqRemarksMap, [r.requestId]: e.target.value })}
                        className="rl-input text-xs py-1"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => setViewingEscalatedRequest(r)} className="px-2 py-1 text-xs text-slate-700 bg-slate-100 border border-slate-200 rounded">View Details</button>
                        <button type="button" onClick={() => handleRequestDecision(r.requestId, 'APPROVED')} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Approve</button>
                        <button type="button" onClick={() => handleRequestDecision(r.requestId, 'REJECTED')} className="px-2.5 py-1 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
                      </div>
                    </div>
                  ),
                },
              ]}
              data={escalatedRequests}
              rowKey={(r) => r.requestId}
              loading={loading}
              highlightRow={(r) => r.urgency === 'CRITICAL'}
              emptyMessage="No verified or escalated community requests awaiting decision."
            />
          </div>
        </div>
      )}

      {section === 'allocation' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">Verified Community Requests (All Areas)</h2>
                <p className="text-xs text-slate-500">Accepted requests from every Field Coordinator awaiting approval. Approving creates a linked Aid Need and selects it below.</p>
              </div>
              <button type="button" onClick={() => Promise.all([loadAll(), loadAllocationLookups()])} disabled={loading || allocLoading} className="px-2.5 py-1 text-xs text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded">
                {loading || allocLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            <DataTable
              columns={[
                { key: 'id', header: 'Req ID', render: (r) => <span className="font-mono-num text-xs font-semibold">#{r.requestId}</span> },
                { key: 'area', header: 'Area & Location', render: (r) => <div><p className="text-xs font-medium text-slate-900">{r.assignedArea || r.location}</p><p className="text-[11px] text-slate-500">{r.location}</p></div> },
                { key: 'res', header: 'Resource Type', render: (r) => <span className="text-xs font-medium">{r.resourceType}</span> },
                { key: 'qty', header: 'Qty Req', align: 'right', render: (r) => <span className="font-mono-num text-xs">{r.requiredQuantity}</span> },
                { key: 'urg', header: 'Urgency', render: (r) => <StatusBadge status={r.urgency} /> },
                { key: 'desc', header: 'Description', render: (r) => <p className="text-xs text-slate-600 max-w-xs line-clamp-2">{r.description}</p> },
                { key: 'fc', header: 'Field Coordinator', render: (r) => <div><p className="text-xs font-medium">{r.assignedCoordinatorName || '—'}</p><p className="text-[11px] text-slate-400">{r.verifiedAt ? new Date(r.verifiedAt).toLocaleDateString() : '—'}</p></div> },
                { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                {
                  key: 'act',
                  header: 'Action',
                  render: (r) => (
                    <div className="space-y-1.5 min-w-[200px]">
                      <input type="text" placeholder="Remarks / reason" value={reqRemarksMap[r.requestId] || ''} onChange={(e) => setReqRemarksMap({ ...reqRemarksMap, [r.requestId]: e.target.value })} className="rl-input text-xs py-1" />
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => setViewingEscalatedRequest(r)} className="px-2 py-1 text-xs text-slate-700 bg-slate-100 border border-slate-200 rounded">View</button>
                        <button type="button" onClick={() => handleRequestDecision(r.requestId, 'APPROVED')} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Approve</button>
                        <button type="button" onClick={() => handleRequestDecision(r.requestId, 'REJECTED')} className="px-2.5 py-1 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
                      </div>
                    </div>
                  ),
                },
              ]}
              data={escalatedRequests}
              rowKey={(r) => r.requestId}
              loading={loading}
              highlightRow={(r) => r.urgency === 'CRITICAL'}
              emptyMessage="No verified community requests awaiting approval."
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={handleAllocate} className="rl-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold">Allocate Resources</h2>
                <button type="button" onClick={() => loadAllocationLookups()} disabled={allocLoading} className="px-2.5 py-1 text-xs text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded">
                  {allocLoading ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
              {allocError && <div className="p-2.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">{allocError}</div>}
              <div>
                <select
                  required
                  disabled={allocLoading}
                  value={allocNeedId}
                  onChange={(e) => {
                    setAllocNeedId(e.target.value);
                    const f = approvedNeeds.find((n) => String(n.needId) === e.target.value);
                    if (f) {
                      setAllocRegion(f.location);
                      const rem = f.remainingQuantity ?? Math.max(0, f.totalQuantityRequired - f.allocatedQuantity);
                      setAllocQty(rem > 0 ? String(rem) : '');
                    }
                  }}
                  className="rl-input"
                >
                  <option value="">{allocLoading ? 'Loading approved Aid Needs...' : approvedNeeds.length === 0 ? 'No eligible approved Aid Needs' : 'Select approved Aid Need'}</option>
                  {approvedNeeds.map((n) => {
                    const rem = n.remainingQuantity ?? Math.max(0, n.totalQuantityRequired - n.allocatedQuantity);
                    return (
                      <option key={n.needId} value={n.needId}>
                        Need #{n.needId} · {n.resourceType} · {n.totalQuantityRequired} req ({rem} rem) · {n.location} · {n.urgency}
                      </option>
                    );
                  })}
                </select>
                {selectedNeed && (
                  <div className="mt-2 p-2.5 rounded bg-[#F8FAFC] border border-slate-200 text-xs">
                    <p className="font-medium text-[#1B365D]">Need #{selectedNeed.needId} — {selectedNeed.resourceType} ({selectedNeed.approvalStatus})</p>
                    <p className="text-slate-600">{selectedNeed.location} · {selectedNeed.allocatedQuantity}/{selectedNeed.totalQuantityRequired} allocated</p>
                  </div>
                )}
              </div>
              <div>
                <select required disabled={allocLoading} value={allocOfferId} onChange={(e) => handleOfferChange(e.target.value)} className="rl-input">
                  <option value="">{allocLoading ? 'Loading Resource Offers...' : availableOffers.length === 0 ? 'No verified Resource Offers available' : 'Select Resource Offer'}</option>
                  {availableOffers.map((o) => {
                    const isVeh = o.resourceCategory === 'RESCUE_VEHICLE';
                    return (
                      <option key={o.offerId} value={o.offerId}>
                        Offer #{o.offerId} · {isVeh && o.vehicleType ? `${o.resourceType} (${o.vehicleType})` : o.resourceType} · {o.availableQuantity} {o.unit} avail · {o.organizationName}
                        {isVeh ? (o.currentLocation ? ` · ${o.currentLocation}` : '') : ` · Exp: ${o.expiryDate || 'None'}`}
                      </option>
                    );
                  })}
                </select>
                {selectedOffer && (
                  <div className="mt-2 p-2.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-xs space-y-1">
                    <p className="font-medium text-[#1E7A56]">{selectedOffer.organizationName} — {selectedOffer.availableQuantity} {selectedOffer.unit} available</p>
                    {isSelectedVehicleOffer ? (
                      <p className="text-[#92400E]">Capacity: {selectedOffer.vehicleCapacity || '—'} · Reserved until returned.</p>
                    ) : selectedOffer.storageLocation ? (
                      <p className="text-slate-600">Storage: {selectedOffer.storageLocation}</p>
                    ) : null}
                  </div>
                )}
              </div>
              {isSelectedVehicleOffer && (
                <div className="p-3 rounded-md bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <input type="text" placeholder="Vehicle Type" value={allocVehicleType} onChange={(e) => setAllocVehicleType(e.target.value)} className="rl-input text-xs py-1.5" />
                    <input type="text" placeholder="Vehicle Capacity" value={allocVehicleCapacity} onChange={(e) => setAllocVehicleCapacity(e.target.value)} className="rl-input text-xs py-1.5" />
                  </div>
                  <input type="text" placeholder="Authorized Rescue Operator Name (optional)" value={allocOperatorName} onChange={(e) => setAllocOperatorName(e.target.value)} className="rl-input text-xs py-1.5" />
                  {offerVehicles.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {offerVehicles.map((v) => {
                        const avail = v.availabilityStatus === 'AVAILABLE' && v.activeAllocationId == null;
                        return (
                          <label key={v.vehicleId} className={`flex items-center justify-between gap-2 px-2 py-1 rounded border ${avail ? 'bg-white border-slate-200 cursor-pointer' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                            <span className="flex items-center gap-1.5">
                              <input type="checkbox" disabled={!avail} checked={allocVehicleIds.includes(v.vehicleId)} onChange={() => toggleVehicleSelection(v.vehicleId)} />
                              <span className="font-mono-num">{v.vehicleCode}</span>
                            </span>
                            <StatusBadge status={v.availabilityStatus} />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <input type="number" min={1} max={selectedOffer?.availableQuantity || undefined} required disabled={isSelectedVehicleOffer && allocVehicleIds.length > 0} placeholder={isSelectedVehicleOffer ? 'Vehicles Required' : 'Allocated Quantity'} value={allocQty} onChange={(e) => setAllocQty(e.target.value)} className="rl-input" />
                <input type="text" required placeholder="Allocated Region" value={allocRegion} onChange={(e) => setAllocRegion(e.target.value)} className="rl-input" />
              </div>
              <select value={allocVolunteerId} onChange={(e) => setAllocVolunteerId(e.target.value)} className="rl-input">
                <option value="">Auto-assign best available volunteer</option>
                {volunteers.map((v) => <option key={v.volunteerId} value={v.volunteerId}>{v.fullName} — {v.assignedArea}</option>)}
              </select>
              <input type="text" placeholder="Remarks" value={allocRemarks} onChange={(e) => setAllocRemarks(e.target.value)} className="rl-input" />
              <button type="submit" disabled={allocLoading} className="w-full py-2.5 text-sm font-medium text-white bg-[#1B365D] rounded-md disabled:opacity-50">Confirm Resource Allocation</button>
            </form>

            <form onSubmit={handleDispatch} className="rl-card p-6 space-y-4">
              <h2 className="font-display text-base font-semibold">Assign Volunteer Dispatch</h2>
              <select required value={dispAllocId} onChange={(e) => { setDispAllocId(e.target.value); const f = allocations.find((a) => String(a.allocationId) === e.target.value); if (f) { setDispLocation(f.allocatedRegion); setDispQty(String(f.allocatedQuantity)); } }} className="rl-input">
                <option value="">Select Allocation</option>
                {allocations.map((a) => {
                  const isVeh = a.resourceCategory === 'RESCUE_VEHICLE';
                  const codes = Array.isArray(a.reservedVehicleCodes) ? a.reservedVehicleCodes.join(', ') : '';
                  return <option key={a.allocationId} value={a.allocationId}>Alloc #{a.allocationId} — {isVeh && a.vehicleType ? `${a.resourceType} (${a.vehicleType})` : a.resourceType} ({a.allocatedQuantity}){codes ? ` [${codes}]` : ''}</option>;
                })}
              </select>
              <select required value={dispVolunteerId} onChange={(e) => setDispVolunteerId(e.target.value)} className="rl-input">
                <option value="">Select Volunteer</option>
                {volunteers.map((v) => <option key={v.volunteerId} value={v.volunteerId}>{v.fullName} — {v.assignedArea}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <input type="text" required placeholder="Delivery Location" value={dispLocation} onChange={(e) => setDispLocation(e.target.value)} className="rl-input" />
                <input type="number" min={1} required placeholder="Quantity" value={dispQty} onChange={(e) => setDispQty(e.target.value)} className="rl-input" />
              </div>
              <input type="text" placeholder="Dispatch notes" value={dispNotes} onChange={(e) => setDispNotes(e.target.value)} className="rl-input" />
              <button type="submit" className="w-full py-2.5 text-sm font-medium text-white bg-[#1E7A56] rounded-md">Create Dispatch Task</button>
            </form>
          </div>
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
                    {Array.isArray(a.reservedVehicleCodes) && a.reservedVehicleCodes.length > 0 && <p className="text-[11px] font-mono-num text-slate-500">Units: {a.reservedVehicleCodes.join(', ')}</p>}
                  </div>
                ),
              },
              { key: 'qty', header: 'Qty', align: 'right', render: (a) => <span className="font-mono-num">{a.allocatedQuantity}</span> },
              { key: 'reg', header: 'Region', render: (a) => a.allocatedRegion },
              { key: 'vol', header: 'Volunteer / Operator', render: (a) => <span className="text-xs text-slate-600">{a.operatorName || a.assignedVolunteerName ? `${a.operatorName || a.assignedVolunteerName}${a.assignedTaskId ? ` (#${a.assignedTaskId})` : ''}` : 'Pending'}</span> },
              {
                key: 'st',
                header: 'Status',
                render: (a) => (
                  <div className="space-y-1">
                    <StatusBadge status={a.status} />
                    {a.resourceCategory === 'RESCUE_VEHICLE' && a.vehicleReturnStatus && a.vehicleReturnStatus !== 'NOT_APPLICABLE' && <div><StatusBadge status={a.vehicleReturnStatus} /></div>}
                  </div>
                ),
              },
            ]}
            data={allocations}
            rowKey={(a) => a.allocationId}
          />
        </div>
      )}

      {section === 'resources' && (
        <div className="space-y-6">
          <div className="rl-card p-4 flex flex-wrap gap-4 items-center">
            <input type="text" placeholder="Filter by resource type..." value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-300 rounded-md" />
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-300 rounded-md bg-white">
              <option value="ALL">All Categories</option>
              <option value="CONSUMABLE">Standard Consumables</option>
              <option value="FOOD_PACKETS">Food Packets</option>
              <option value="RESCUE_VEHICLE">Rescue Vehicles</option>
            </select>
            <select value={filterOrgId} onChange={(e) => setFilterOrgId(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-300 rounded-md bg-white">
              <option value="">All Organizations</option>
              {distinctOrgs.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} /> Available stock only</label>
          </div>
          <DataTable
            columns={[
              { key: 'id', header: 'Offer', render: (o) => <span className="font-mono-num text-xs">#{o.offerId}</span> },
              { key: 'org', header: 'Organization', render: (o) => o.organizationName },
              {
                key: 'res',
                header: 'Resource & Details',
                render: (o) => (
                  <div className="space-y-0.5 max-w-xs">
                    <p className="font-medium">{o.resourceType}{o.vehicleType ? ` — ${o.vehicleType}` : ''}</p>
                    {o.resourceCategory === 'RESCUE_VEHICLE' ? (
                      <p className="text-[11px] text-slate-500">{o.vehicleCapacity ? `Capacity: ${o.vehicleCapacity}` : ''}{o.vehicleCapacity && o.currentLocation ? ' · ' : ''}{o.currentLocation ? `Location: ${o.currentLocation}` : ''}</p>
                    ) : o.storageLocation ? (
                      <p className="text-[11px] text-slate-500">Storage: {o.storageLocation}</p>
                    ) : null}
                  </div>
                ),
              },
              { key: 'avail', header: 'Available / Total', align: 'right', render: (o) => <span className="font-mono-num">{o.availableQuantity} / {o.totalQuantity} {o.unit}</span> },
              { key: 'exp', header: 'Expiry / Location', render: (o) => o.resourceCategory === 'RESCUE_VEHICLE' ? <span className="text-xs">{o.currentLocation || '—'}</span> : <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span> },
              { key: 'st', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
            ]}
            data={filteredResources}
            rowKey={(o) => o.offerId}
          />
          {foodPacketOffers.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold">Food Packets Availability</h3>
              <DataTable
                columns={[
                  { key: 'org', header: 'Organization', render: (o) => o.organizationName },
                  { key: 'tot', header: 'Total Qty', align: 'right', render: (o) => <span className="font-mono-num">{o.totalQuantity} {o.unit}</span> },
                  { key: 'avail', header: 'Available Qty', align: 'right', render: (o) => <span className="font-mono-num">{o.availableQuantity} {o.unit}</span> },
                  { key: 'exp', header: 'Expiry Date', render: (o) => <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span> },
                  { key: 'loc', header: 'Storage Location', render: (o) => o.storageLocation || '—' },
                  { key: 'st', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
                ]}
                data={foodPacketOffers}
                rowKey={(o) => o.offerId}
              />
            </div>
          )}
          {rescueVehicleOffers.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-display text-sm font-semibold">Rescue Vehicles Availability</h3>
              <DataTable
                columns={[
                  { key: 'org', header: 'Organization', render: (o) => o.organizationName },
                  { key: 'vtype', header: 'Vehicle Type', render: (o) => o.vehicleType || o.resourceType },
                  { key: 'tot', header: 'Total', align: 'right', render: (o) => <span className="font-mono-num">{o.totalQuantity}</span> },
                  { key: 'avail', header: 'Available', align: 'right', render: (o) => <span className="font-mono-num">{o.availableQuantity}</span> },
                  { key: 'cap', header: 'Capacity', render: (o) => o.vehicleCapacity || '—' },
                  { key: 'loc', header: 'Current Location', render: (o) => o.currentLocation || '—' },
                  { key: 'st', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
                ]}
                data={rescueVehicleOffers}
                rowKey={(o) => o.offerId}
              />
            </div>
          )}
        </div>
      )}

      {section === 'coordinators' && (
        <DataTable
          columns={[
            { key: 'area', header: 'Area', render: (c) => c.assignedArea },
            { key: 'name', header: 'Field Coordinator', render: (c) => c.fullName },
            { key: 'users', header: 'Residents', align: 'right', render: (c) => <span className="font-mono-num">{c.communityUserCount}</span> },
            { key: 'pend', header: 'Pending', align: 'right', render: (c) => <span className="font-mono-num">{c.pendingRequests}</span> },
            { key: 'esc', header: 'Escalated', align: 'right', render: (c) => <span className="font-mono-num">{c.escalatedRequests}</span> },
          ]}
          data={coordinators}
          rowKey={(c) => c.coordinatorId}
        />
      )}

      {section === 'monitoring' && (
        <div className="space-y-6">
          <DataTable
            columns={[
              { key: 'id', header: 'Task / Alloc', render: (t) => <div className="font-mono-num text-xs"><p>#{t.taskId}</p><p className="text-slate-500">Alloc #{t.allocationId}</p></div> },
              { key: 'vol', header: 'Volunteer / Operator', render: (t) => t.operatorName || t.volunteerName },
              { key: 'res', header: 'Cargo / Vehicle', render: (t) => t.vehicleType ? `${t.vehicleType} (${t.assignedQuantity})${t.reservedVehicleCodes ? ` · ${t.reservedVehicleCodes}` : ''}` : `${t.resourceType} (${t.assignedQuantity})` },
              { key: 'loc', header: 'Location', render: (t) => t.deliveryLocation },
              {
                key: 'st',
                header: 'Status',
                render: (t) => (
                  <div className="space-y-1">
                    <StatusBadge status={t.status} />
                    {t.resourceCategory === 'RESCUE_VEHICLE' && t.vehicleReturnStatus && t.vehicleReturnStatus !== 'NOT_APPLICABLE' && <div><StatusBadge status={t.vehicleReturnStatus} /></div>}
                  </div>
                ),
              },
              {
                key: 'act',
                header: 'Action',
                render: (t) =>
                  t.resourceCategory === 'RESCUE_VEHICLE' && t.vehicleReturnStatus !== 'RETURNED' ? (
                    <button type="button" onClick={() => { setReturnModalTask(t); setReturnLocation(''); setReturnRemarks(''); }} className="px-2 py-1 text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded">Record Return</button>
                  ) : '—',
              },
            ]}
            data={tasks}
            rowKey={(t) => t.taskId}
          />
          <DataTable
            columns={[
              { key: 'id', header: 'Ack', render: (a) => <span className="font-mono-num text-xs">#{a.acknowledgementId}</span> },
              { key: 'task', header: 'Task', render: (a) => <span className="font-mono-num text-xs">#{a.taskId}</span> },
              { key: 'res', header: 'Resource', render: (a) => a.resourceType || '—' },
              {
                key: 'out',
                header: 'Completion / Return',
                render: (a) => (
                  <div className="text-xs space-y-1">
                    {a.completionStatus && <StatusBadge status={a.completionStatus} />}
                    {a.deliveredQuantity != null && <p className="font-mono-num">Delivered: {a.deliveredQuantity}</p>}
                    {a.vehicleReturnStatus && a.vehicleReturnStatus !== 'NOT_APPLICABLE' && <p>Return: {a.vehicleReturnStatus}{a.returnLocation ? ` (${a.returnLocation})` : ''}</p>}
                  </div>
                ),
              },
              { key: 'rec', header: 'Recipient', render: (a) => a.recipientName },
              { key: 'rem', header: 'Remarks', render: (a) => a.remarks },
            ]}
            data={acknowledgements}
            rowKey={(a) => a.acknowledgementId}
          />
        </div>
      )}
      {viewingEscalatedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1B365D]">Escalated Request #{viewingEscalatedRequest.requestId}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Submitted {new Date(viewingEscalatedRequest.submissionDate).toLocaleString()}</p>
              </div>
              <StatusBadge status={viewingEscalatedRequest.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><p className="text-slate-500">Community User</p><p className="font-medium mt-0.5">{viewingEscalatedRequest.requesterName || '—'}</p></div>
              <div><p className="text-slate-500">Field Coordinator</p><p className="font-medium mt-0.5">{viewingEscalatedRequest.assignedCoordinatorName || '—'}</p></div>
              <div><p className="text-slate-500">Assigned Area</p><p className="mt-0.5">{viewingEscalatedRequest.assignedArea || viewingEscalatedRequest.location}</p></div>
              <div><p className="text-slate-500">Urgency / Escalation</p><div className="mt-1 flex gap-1.5"><StatusBadge status={viewingEscalatedRequest.urgency} />{viewingEscalatedRequest.escalationStatus && <StatusBadge status={viewingEscalatedRequest.escalationStatus} />}</div></div>
              <div><p className="text-slate-500">Resource Type</p><p className="font-medium mt-0.5">{viewingEscalatedRequest.resourceType}</p></div>
              <div><p className="text-slate-500">Quantity / Affected</p><p className="font-mono-num mt-0.5">{viewingEscalatedRequest.requiredQuantity} ({viewingEscalatedRequest.affectedPeople} people)</p></div>
              <div className="col-span-2"><p className="text-slate-500">Location</p><p className="mt-0.5">{viewingEscalatedRequest.location}</p></div>
              <div className="col-span-2"><p className="text-slate-500">Description</p><p className="mt-0.5">{viewingEscalatedRequest.description}</p></div>
              <div><p className="text-slate-500">Verified At</p><p className="font-mono-num mt-0.5">{viewingEscalatedRequest.verifiedAt ? new Date(viewingEscalatedRequest.verifiedAt).toLocaleString() : '—'}</p></div>
              <div><p className="text-slate-500">Escalated At</p><p className="font-mono-num mt-0.5">{viewingEscalatedRequest.escalatedAt ? new Date(viewingEscalatedRequest.escalatedAt).toLocaleString() : '—'}</p></div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Remarks / Rejection Reason</label>
                <input
                  type="text"
                  placeholder="Enter remarks before approving or rejecting"
                  value={reqRemarksMap[viewingEscalatedRequest.requestId] || ''}
                  onChange={(e) => setReqRemarksMap({ ...reqRemarksMap, [viewingEscalatedRequest.requestId]: e.target.value })}
                  className="rl-input text-xs py-1.5"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setViewingEscalatedRequest(null)} className="px-3.5 py-1.5 text-xs text-slate-700 bg-slate-100 border border-slate-200 rounded">Close</button>
              <button type="button" onClick={() => handleRequestDecision(viewingEscalatedRequest.requestId, 'REJECTED')} className="px-3.5 py-1.5 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded">Reject</button>
              <button type="button" onClick={() => handleRequestDecision(viewingEscalatedRequest.requestId, 'APPROVED')} className="px-3.5 py-1.5 text-xs text-white bg-[#1E7A56] rounded">Approve &amp; Create Aid Need</button>
            </div>
          </div>
        </div>
      )}
      {returnModalTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form onSubmit={handleRecordReturn} className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#1B365D]">Record Vehicle Return — Task #{returnModalTask.taskId}</h3>
            <input type="text" placeholder="Return Location (optional)" value={returnLocation} onChange={(e) => setReturnLocation(e.target.value)} className="rl-input" />
            <input type="text" placeholder="Return Remarks (optional)" value={returnRemarks} onChange={(e) => setReturnRemarks(e.target.value)} className="rl-input" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReturnModalTask(null)} className="px-3.5 py-1.5 text-xs bg-slate-100 border border-slate-200 rounded">Cancel</button>
              <button type="submit" className="px-3.5 py-1.5 text-xs text-white bg-[#1E7A56] rounded">Confirm Return</button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
