import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar';
import DataTable, { Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import SimpleBarChart from '../components/SimpleBarChart';
import { coordinatorService } from '../services/coordinatorService';
import { allocationService } from '../services/allocationService';
import { resourceService } from '../services/resourceService';
import { volunteerService } from '../services/volunteerService';

interface AidNeedRow {
  needId: number;
  fieldCoordinatorName?: string | null;
  fieldCoordinatorArea: string;
  needDescription: string;
  resourceType: string;
  location: string;
  urgency: string;
  priorityLevel: string;
  priorityScore: number;
  affectedPeople: number;
  totalQuantityRequired: number;
  allocatedQuantity: number;
  remainingQuantity?: number;
  approvalStatus: string;
  coordinatorRemarks: string | null;
  linkedRequestIds: number[];
}

export default function MainCoordinatorDashboard() {
  const [section, setSection] = useState('assessment');
  const [stats, setStats] = useState<any>({});
  const [coordinators, setCoordinators] = useState<any[]>([]);
  const [escalatedRequests, setEscalatedRequests] = useState<any[]>([]);
  const [aidNeeds, setAidNeeds] = useState<AidNeedRow[]>([]);
  const [approvedNeeds, setApprovedNeeds] = useState<AidNeedRow[]>([]);
  const [unfilteredOffers, setUnfilteredOffers] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [acknowledgements, setAcknowledgements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [allocLoading, setAllocLoading] = useState(false);
  const [allocError, setAllocError] = useState('');

  // Filters for Resources
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterOrgId, setFilterOrgId] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  // Aid Need & Escalated Request remarks
  const [remarksMap, setRemarksMap] = useState<Record<number, string>>({});
  const [reqRemarksMap, setReqRemarksMap] = useState<Record<number, string>>({});
  const [viewingEscalatedRequest, setViewingEscalatedRequest] = useState<any | null>(null);

  // Allocation Form
  const [allocNeedId, setAllocNeedId] = useState('');
  const [allocOfferId, setAllocOfferId] = useState('');
  const [allocQty, setAllocQty] = useState('');
  const [allocRegion, setAllocRegion] = useState('');
  const [allocRemarks, setAllocRemarks] = useState('');
  const [allocVolunteerId, setAllocVolunteerId] = useState('');
  const [allocVehicleType, setAllocVehicleType] = useState('');
  const [allocVehicleCapacity, setAllocVehicleCapacity] = useState('');
  const [allocOperatorName, setAllocOperatorName] = useState('');
  const [allocVehicleIds, setAllocVehicleIds] = useState<number[]>([]);
  const [offerVehicles, setOfferVehicles] = useState<any[]>([]);

  // Vehicle return modal in monitoring
  const [returnModalTask, setReturnModalTask] = useState<any | null>(null);
  const [returnLocation, setReturnLocation] = useState('');
  const [returnRemarks, setReturnRemarks] = useState('');

  // Dispatch Form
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
    } catch (err: any) {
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
        coordinatorService.getMainResources({
          resourceType: filterType || undefined,
          organizationId: filterOrgId || undefined,
          onlyAvailable,
        }),
        allocationService.getAll(),
        volunteerService.getDirectory(),
        volunteerService.getAllDispatchTasks(),
        volunteerService.getAcknowledgements(),
      ]);
      setStats(dash);
      setCoordinators(fcs);
      setEscalatedRequests(Array.isArray(escReqs) ? escReqs : []);
      setAidNeeds(needs);
      setResources(resList);
      setAllocations(allocList);
      setVolunteers(volList);
      setTasks(taskList);
      setAcknowledgements(ackList);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [filterType, filterOrgId, onlyAvailable]);

  useEffect(() => {
    loadAllocationLookups();
    const timer = window.setInterval(() => {
      loadAll(true);
      loadAllocationLookups(true);
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleNeedDecision = async (needId: number, status: 'APPROVED' | 'REJECTED') => {
    setFeedback('');
    setError('');
    try {
      await coordinatorService.decideAidNeed(
        needId,
        status,
        remarksMap[needId] || (status === 'APPROVED' ? 'Approved for centralized resource allocation.' : 'Rejected during central assessment.')
      );
      setFeedback(`Aid Need #${needId} marked as ${status}.`);
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to update Aid Need.');
    }
  };

  const handleRequestDecision = async (requestId: number, status: 'APPROVED' | 'REJECTED') => {
    setFeedback('');
    setError('');
    const note = (reqRemarksMap[requestId] || '').trim();
    if (status === 'REJECTED' && !note) {
      setError(`Enter a rejection reason in the notes field for Request #${requestId} before rejecting.`);
      return;
    }
    try {
      if (status === 'APPROVED') {
        const createdNeed = await coordinatorService.approveRequest(
          requestId,
          note || `Approved from Community Request #${requestId}.`
        );
        setAllocNeedId(String(createdNeed.needId));
        setAllocRegion(createdNeed.location || '');
        const rem = createdNeed.remainingQuantity ?? createdNeed.totalQuantityRequired;
        setAllocQty(rem > 0 ? String(rem) : '');
        setFeedback(
          `Request #${requestId} approved — Aid Need #${createdNeed.needId} created and selected in Resource Allocation.`
        );
      } else {
        await coordinatorService.rejectRequest(requestId, note);
        setFeedback(`Request #${requestId} rejected and removed from verified requests.`);
      }
      setViewingEscalatedRequest(null);
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err: any) {
      setError(err?.response?.data?.message || `Unable to ${status === 'APPROVED' ? 'approve' : 'reject'} Request #${requestId}.`);
    }
  };

  const handleOfferChange = async (nextOfferId: string) => {
    setAllocOfferId(nextOfferId);
    setAllocVehicleIds([]);
    setOfferVehicles([]);
    const found = unfilteredOffers.find((o) => String(o.offerId) === nextOfferId);
    if (found && found.resourceCategory === 'RESCUE_VEHICLE') {
      setAllocVehicleType(found.vehicleType || '');
      setAllocVehicleCapacity(found.vehicleCapacity || '');
      if (Array.isArray(found.vehicles) && found.vehicles.length > 0) {
        setOfferVehicles(found.vehicles);
      } else {
        try {
          const units = await resourceService.getVehicles(found.offerId);
          setOfferVehicles(Array.isArray(units) ? units : []);
        } catch {
          setOfferVehicles([]);
        }
      }
    } else {
      setAllocVehicleType('');
      setAllocVehicleCapacity('');
      setAllocOperatorName('');
    }
  };

  const toggleVehicleSelection = (vehicleId: number) => {
    setAllocVehicleIds((prev) => {
      const next = prev.includes(vehicleId) ? prev.filter((id) => id !== vehicleId) : [...prev, vehicleId];
      if (next.length > 0) {
        setAllocQty(String(next.length));
      }
      return next;
    });
  };

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    const chosenNeed = approvedNeeds.find((n) => String(n.needId) === allocNeedId);
    const chosenOffer = availableOffers.find((o) => String(o.offerId) === allocOfferId);
    const isVehicle = chosenOffer?.resourceCategory === 'RESCUE_VEHICLE';
    const qtyNum = isVehicle && allocVehicleIds.length > 0 ? allocVehicleIds.length : Number(allocQty);

    if (!chosenNeed) {
      setError('Select an approved Aid Need before confirming allocation.');
      return;
    }
    if (chosenNeed.approvalStatus === 'FULLY_ALLOCATED' || chosenNeed.allocatedQuantity >= chosenNeed.totalQuantityRequired) {
      setError(`Aid Need #${chosenNeed.needId} is already FULLY_ALLOCATED.`);
      return;
    }
    if (!chosenOffer) {
      setError('Select an available Resource Offer before confirming allocation.');
      return;
    }
    if (!qtyNum || qtyNum <= 0) {
      setError('Allocated quantity must be greater than zero.');
      return;
    }
    if (qtyNum > chosenOffer.availableQuantity) {
      setError(
        isVehicle
          ? `Requested vehicles (${qtyNum}) exceed available vehicles (${chosenOffer.availableQuantity}).`
          : `Allocated quantity (${qtyNum}) exceeds available stock (${chosenOffer.availableQuantity} ${chosenOffer.unit}).`
      );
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
        operatorName: isVehicle && allocOperatorName.trim() ? allocOperatorName.trim() : undefined,
        vehicleType: isVehicle && allocVehicleType.trim() ? allocVehicleType.trim() : undefined,
        vehicleCapacity: isVehicle && allocVehicleCapacity.trim() ? allocVehicleCapacity.trim() : undefined,
        vehicleIds: isVehicle && allocVehicleIds.length > 0 ? allocVehicleIds : undefined,
      });
      setAllocNeedId('');
      setAllocOfferId('');
      setAllocQty('');
      setAllocRegion('');
      setAllocRemarks('');
      setAllocVolunteerId('');
      setAllocVehicleType('');
      setAllocVehicleCapacity('');
      setAllocOperatorName('');
      setAllocVehicleIds([]);
      setOfferVehicles([]);
      const dispatchNote = created.assignedVolunteerName
        ? ` Dispatch Task #${created.assignedTaskId} automatically assigned to ${created.assignedVolunteerName}.`
        : '';
      const modeNote = isVehicle
        ? 'Vehicles reserved (not permanently consumed) until returned.'
        : 'Stock deducted atomically.';
      const unitCodes =
        Array.isArray(created.reservedVehicleCodes) && created.reservedVehicleCodes.length > 0
          ? ` Units: ${created.reservedVehicleCodes.join(', ')}.`
          : '';
      setFeedback(
        `Allocation #${created.allocationId} confirmed (${created.allocatedQuantity} ${isVehicle ? 'vehicle(s)' : 'units'} to ${created.allocatedRegion}). ${modeNote}${unitCodes}${dispatchNote}`
      );
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Allocation failed.');
    }
  };

  const handleRecordReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModalTask) return;
    setFeedback('');
    setError('');
    try {
      await volunteerService.recordVehicleReturn(returnModalTask.taskId, {
        returnLocation: returnLocation.trim() || undefined,
        remarks: returnRemarks.trim() || undefined,
      });
      setFeedback(`Vehicle return recorded for Task #${returnModalTask.taskId}. Vehicle availability restored.`);
      setReturnModalTask(null);
      setReturnLocation('');
      setReturnRemarks('');
      await Promise.all([loadAll(), loadAllocationLookups()]);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to record vehicle return.');
    }
  };

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      const created = await volunteerService.createDispatchTask({
        allocationId: Number(dispAllocId),
        volunteerId: Number(dispVolunteerId),
        deliveryLocation: dispLocation,
        assignedQuantity: Number(dispQty),
        notes: dispNotes || undefined,
      });
      setDispQty('');
      setDispNotes('');
      setFeedback(`Dispatch Task #${created.taskId} assigned to ${created.volunteerName}.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to assign volunteer dispatch.');
    }
  };

  const pendingNeeds = aidNeeds.filter((n) => n.approvalStatus === 'PENDING');
  const availableOffers = unfilteredOffers.filter((r) => r.availableQuantity > 0 && r.status !== 'EXPIRED');
  const distinctOrgs = Array.from(new Map(unfilteredOffers.map((r) => [r.organizationId, r.organizationName])).entries());
  const selectedNeed = approvedNeeds.find((n) => String(n.needId) === allocNeedId) || null;
  const selectedOffer = availableOffers.find((o) => String(o.offerId) === allocOfferId) || null;
  const isSelectedVehicleOffer = selectedOffer?.resourceCategory === 'RESCUE_VEHICLE';
  const filteredResources =
    filterCategory === 'ALL'
      ? resources
      : resources.filter((o) => (o.resourceCategory || 'CONSUMABLE') === filterCategory);
  const foodPacketOffers = filteredResources.filter((o) => o.resourceCategory === 'FOOD_PACKETS');
  const rescueVehicleOffers = filteredResources.filter((o) => o.resourceCategory === 'RESCUE_VEHICLE');

  const needColumns: Column<AidNeedRow>[] = [
    {
      key: 'id',
      header: 'Need',
      render: (n) => (
        <div>
          <span className="font-mono-num text-xs font-semibold text-slate-900">#{n.needId}</span>
          <p className="text-xs text-slate-600 mt-0.5">{n.fieldCoordinatorArea || n.location}</p>
          {n.fieldCoordinatorName && (
            <p className="text-[11px] text-slate-400">{n.fieldCoordinatorName}</p>
          )}
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority Rank',
      render: (n) => (
        <div className="space-y-1">
          <StatusBadge status={n.priorityLevel} />
          <p className="font-mono-num text-xs text-slate-500">Score: {n.priorityScore}/100</p>
        </div>
      ),
    },
    {
      key: 'details',
      header: 'Emergency Summary',
      render: (n) => (
        <div className="max-w-xs space-y-1">
          <p className="font-medium text-slate-900">{n.resourceType}</p>
          <p className="text-xs text-slate-600">{n.needDescription}</p>
          {n.linkedRequestIds?.length > 0 && (
            <p className="font-mono-num text-xs text-slate-500">
              Linked Requests: {n.linkedRequestIds.map((id) => `#${id}`).join(', ')}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'scale',
      header: 'Required / Affected',
      align: 'right',
      render: (n) => (
        <div className="font-mono-num text-xs">
          <p className="font-medium text-slate-900">
            {n.allocatedQuantity} / {n.totalQuantityRequired}
          </p>
          <p className="text-slate-500">{n.affectedPeople} people</p>
        </div>
      ),
    },
    { key: 'status', header: 'Approval', render: (n) => <StatusBadge status={n.approvalStatus} /> },
    {
      key: 'decision',
      header: 'Central Decision',
      render: (n) =>
        n.approvalStatus === 'PENDING' ? (
          <div className="space-y-2 min-w-[210px]">
            <input
              type="text"
              placeholder="Coordinator remarks"
              value={remarksMap[n.needId] || ''}
              onChange={(e) => setRemarksMap({ ...remarksMap, [n.needId]: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded bg-white"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNeedDecision(n.needId, 'APPROVED')}
                className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
              >
                Approve
              </button>
              <button
                onClick={() => handleNeedDecision(n.needId, 'REJECTED')}
                className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded hover:bg-red-100"
              >
                Reject
              </button>
            </div>
          </div>
        ) : (
          <span className="text-xs text-slate-500">{n.coordinatorRemarks || 'Processed'}</span>
        ),
    },
  ];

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
      {/* Executive KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Critical Emergencies</p>
          <p className="font-display text-2xl font-semibold text-[#991B1B] tabular-nums mt-1">{stats.criticalEmergencies ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Pending Escalations</p>
          <p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{stats.pendingEscalations ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Approved Aid Needs</p>
          <p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{stats.approvedAidNeeds ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Field Coordinators / Areas</p>
          <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">
            {stats.totalFieldCoordinators ?? 0} / {stats.totalAffectedAreas ?? 0}
          </p>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{feedback}</div>
      )}
      {error && (
        <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>
      )}

      {section === 'assessment' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Cross-Area Emergency Comparison
              </h2>
              <p className="text-xs text-slate-500">
                Sorted by rule-based priority score (urgency, affected residents, quantity, and stock scarcity). Final approval rests with the Main Coordinator.
              </p>
            </div>
          </div>

          <DataTable
            columns={needColumns}
            data={aidNeeds}
            rowKey={(n) => n.needId}
            loading={loading}
            highlightRow={(n) => n.priorityLevel === 'CRITICAL' && n.approvalStatus !== 'REJECTED'}
            emptyMessage="No escalated emergency needs yet."
          />

          {aidNeeds.length > 0 && (
            <div className="grid lg:grid-cols-2 gap-6">
              <SimpleBarChart
                title="Emergency Severity Score by Area"
                subtitle="Advisory rule-based urgency & population score (max 100)"
                items={aidNeeds.map((n) => ({
                  label: `#${n.needId} ${n.location} (${n.resourceType})`,
                  value: n.priorityScore,
                  max: 100,
                  tone: n.priorityLevel === 'CRITICAL' ? 'crimson' : n.priorityLevel === 'HIGH' ? 'amber' : 'navy',
                }))}
              />
              <SimpleBarChart
                title="Fulfillment Progress by Aid Need"
                subtitle="Units allocated vs required quantity"
                items={aidNeeds.map((n) => ({
                  label: `#${n.needId} ${n.location}`,
                  value: n.allocatedQuantity,
                  max: n.totalQuantityRequired,
                  tone: 'green',
                }))}
              />
            </div>
          )}
        </div>
      )}

      {section === 'escalations' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">Pending Escalations from Field Coordinators</h2>
              <p className="text-xs text-slate-500">
                Review escalated Aid Needs across all areas. Approving creates an eligible Aid Need immediately available in Resource Allocation.
              </p>
            </div>
            <DataTable
              columns={needColumns}
              data={pendingNeeds}
              rowKey={(n) => n.needId}
              loading={loading}
              highlightRow={(n) => n.priorityLevel === 'CRITICAL'}
              emptyMessage="No pending escalations awaiting approval."
            />
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Verified &amp; Escalated Community Requests (All Areas)
              </h3>
              <p className="text-xs text-slate-500">
                Live feed of verified and escalated requests routed through all active Field Coordinators. Approving creates an eligible Aid Need immediately available in Resource Allocation.
              </p>
            </div>
            <DataTable
              columns={[
                { key: 'id', header: 'Req ID', render: (r: any) => <span className="font-mono-num text-xs font-semibold">#{r.requestId}</span> },
                {
                  key: 'requester',
                  header: 'Resident & Area',
                  render: (r: any) => (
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
                  render: (r: any) => (
                    <div className="max-w-xs space-y-0.5">
                      <p className="text-xs font-medium text-slate-900">
                        {r.resourceType} — <span className="font-mono-num">{r.requiredQuantity}</span>
                      </p>
                      <p className="text-[11px] text-slate-600">{r.location}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{r.description}</p>
                    </div>
                  ),
                },
                { key: 'urg', header: 'Urgency', render: (r: any) => <StatusBadge status={r.urgency} /> },
                {
                  key: 'verifiedAt',
                  header: 'Verified',
                  render: (r: any) => (
                    <span className="font-mono-num text-[11px] text-slate-600">
                      {r.verifiedAt ? new Date(r.verifiedAt).toLocaleDateString() : new Date(r.submissionDate).toLocaleDateString()}
                    </span>
                  ),
                },
                {
                  key: 'st',
                  header: 'Escalation Status',
                  render: (r: any) => (
                    <div className="space-y-1">
                      <StatusBadge status={r.escalationStatus && r.escalationStatus !== 'NONE' ? r.escalationStatus : r.status} />
                      <p className="text-[10px] text-slate-400">{r.status.replace(/_/g, ' ')}</p>
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Main Decision',
                  render: (r: any) => (
                    <div className="space-y-1.5 min-w-[210px]">
                      <input
                        type="text"
                        placeholder="Approval remarks or rejection reason"
                        value={reqRemarksMap[r.requestId] || ''}
                        onChange={(e) => setReqRemarksMap({ ...reqRemarksMap, [r.requestId]: e.target.value })}
                        className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingEscalatedRequest(r)}
                          className="px-2 py-1 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestDecision(r.requestId, 'APPROVED')}
                          className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestDecision(r.requestId, 'REJECTED')}
                          className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded hover:bg-red-100"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ),
                },
              ]}
              data={escalatedRequests}
              rowKey={(r: any) => r.requestId}
              loading={loading}
              highlightRow={(r: any) => r.urgency === 'CRITICAL'}
              emptyMessage="No verified or escalated community requests awaiting decision."
            />
          </div>
        </div>
      )}

      {section === 'allocation' && (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Verified Community Requests (All Areas)
                </h2>
                <p className="text-xs text-slate-500">
                  Accepted requests from every Field Coordinator awaiting Main Coordinator approval. Approving creates a linked Aid Need and selects it in the allocation form below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => Promise.all([loadAll(), loadAllocationLookups()])}
                disabled={loading || allocLoading}
                className="px-2.5 py-1 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE] disabled:opacity-50 shrink-0"
              >
                {loading || allocLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            <DataTable
              columns={[
                { key: 'id', header: 'Req ID', render: (r: any) => <span className="font-mono-num text-xs font-semibold">#{r.requestId}</span> },
                {
                  key: 'area',
                  header: 'Area & Location',
                  render: (r: any) => (
                    <div>
                      <p className="text-xs font-medium text-slate-900">{r.assignedArea || r.location}</p>
                      <p className="text-[11px] text-slate-500">{r.location}</p>
                    </div>
                  ),
                },
                { key: 'res', header: 'Resource Type', render: (r: any) => <span className="text-xs font-medium text-slate-900">{r.resourceType}</span> },
                { key: 'qty', header: 'Qty Req', align: 'right', render: (r: any) => <span className="font-mono-num text-xs">{r.requiredQuantity}</span> },
                { key: 'urg', header: 'Urgency', render: (r: any) => <StatusBadge status={r.urgency} /> },
                {
                  key: 'desc',
                  header: 'Description',
                  render: (r: any) => <p className="text-xs text-slate-600 max-w-xs line-clamp-2">{r.description}</p>,
                },
                {
                  key: 'fc',
                  header: 'Field Coordinator',
                  render: (r: any) => (
                    <div>
                      <p className="text-xs font-medium text-slate-900">{r.assignedCoordinatorName || '—'}</p>
                      <p className="text-[11px] text-slate-400">
                        {r.verifiedAt ? new Date(r.verifiedAt).toLocaleDateString() : '—'}
                      </p>
                    </div>
                  ),
                },
                { key: 'st', header: 'Status', render: (r: any) => <StatusBadge status={r.status} /> },
                {
                  key: 'act',
                  header: 'Action',
                  render: (r: any) => (
                    <div className="space-y-1.5 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Remarks or rejection reason"
                        value={reqRemarksMap[r.requestId] || ''}
                        onChange={(e) => setReqRemarksMap({ ...reqRemarksMap, [r.requestId]: e.target.value })}
                        className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingEscalatedRequest(r)}
                          className="px-2 py-1 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestDecision(r.requestId, 'APPROVED')}
                          className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestDecision(r.requestId, 'REJECTED')}
                          className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded hover:bg-red-100"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ),
                },
              ]}
              data={escalatedRequests}
              rowKey={(r: any) => r.requestId}
              loading={loading}
              highlightRow={(r: any) => r.urgency === 'CRITICAL'}
              emptyMessage="No verified community requests awaiting approval."
            />
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleAllocate} className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">Allocate Resources to Approved Aid Need</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Executes a transactional stock lock, deducts stock atomically, and automatically assigns a Volunteer dispatch task.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loadAllocationLookups()}
                  disabled={allocLoading}
                  className="px-2.5 py-1 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE] disabled:opacity-50 shrink-0"
                >
                  {allocLoading ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>

              {allocError && (
                <div className="p-3 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">{allocError}</div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Approved Aid Need</label>
                <select
                  required
                  disabled={allocLoading}
                  value={allocNeedId}
                  onChange={(e) => {
                    setAllocNeedId(e.target.value);
                    const found = approvedNeeds.find((n) => String(n.needId) === e.target.value);
                    if (found) {
                      setAllocRegion(found.location);
                      const rem = found.remainingQuantity ?? Math.max(0, found.totalQuantityRequired - found.allocatedQuantity);
                      setAllocQty(rem > 0 ? String(rem) : '');
                    }
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="">
                    {allocLoading
                      ? 'Loading approved Aid Needs...'
                      : approvedNeeds.length === 0
                      ? 'No eligible approved Aid Needs available'
                      : 'Select approved Aid Need'}
                  </option>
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
                  <div className="mt-2 p-3 rounded bg-[#F8FAFC] border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1B365D]">
                        Need #{selectedNeed.needId} — {selectedNeed.resourceType}
                      </span>
                      <StatusBadge status={selectedNeed.approvalStatus} />
                    </div>
                    <p className="text-slate-600">{selectedNeed.needDescription}</p>
                    <p className="font-mono-num text-slate-500">
                      Location: {selectedNeed.location} · Allocated {selectedNeed.allocatedQuantity}/{selectedNeed.totalQuantityRequired} · Urgency: {selectedNeed.urgency}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Available Resource Offer</label>
                <select
                  required
                  disabled={allocLoading}
                  value={allocOfferId}
                  onChange={(e) => handleOfferChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="">
                    {allocLoading
                      ? 'Loading available Resource Offers...'
                      : availableOffers.length === 0
                      ? 'No verified Resource Offers in stock'
                      : 'Select available Resource Offer'}
                  </option>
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
                  <div className="mt-2 p-3 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1E7A56]">
                        {selectedOffer.organizationName} — {selectedOffer.resourceType}
                        {isSelectedVehicleOffer && selectedOffer.vehicleType ? ` (${selectedOffer.vehicleType})` : ''}
                      </span>
                      <span className="font-mono-num font-semibold text-[#1E7A56]">
                        {selectedOffer.availableQuantity} {selectedOffer.unit} available
                      </span>
                    </div>
                    {isSelectedVehicleOffer ? (
                      <>
                        <p className="text-slate-600">
                          Total Fleet: {selectedOffer.totalQuantity} · Capacity: {selectedOffer.vehicleCapacity || '—'} · Location: {selectedOffer.currentLocation || '—'}
                        </p>
                        <p className="text-[#92400E]">
                          Vehicles are reserved during the rescue operation (not permanently consumed) until returned.
                        </p>
                      </>
                    ) : (
                      <p className="text-slate-600">
                        Total Stock: {selectedOffer.totalQuantity} {selectedOffer.unit} · Expiry: {selectedOffer.expiryDate || 'No expiry'}
                        {selectedOffer.storageLocation ? ` · Storage: ${selectedOffer.storageLocation}` : ''}
                      </p>
                    )}
                    {selectedOffer.remarks && (
                      <p className="text-slate-500 italic">{selectedOffer.remarks}</p>
                    )}
                  </div>
                )}
              </div>

              {isSelectedVehicleOffer && (
                <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Type</label>
                      <input
                        type="text"
                        value={allocVehicleType}
                        onChange={(e) => setAllocVehicleType(e.target.value)}
                        placeholder="Ambulance, Rescue Van, Boat"
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Capacity</label>
                      <input
                        type="text"
                        value={allocVehicleCapacity}
                        onChange={(e) => setAllocVehicleCapacity(e.target.value)}
                        placeholder="Capacity details"
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Authorized Rescue Operator Name (optional)
                    </label>
                    <input
                      type="text"
                      value={allocOperatorName}
                      onChange={(e) => setAllocOperatorName(e.target.value)}
                      placeholder="Defaults to assigned volunteer name"
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  {offerVehicles.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-slate-700 mb-1.5">
                        Select Specific Vehicle Units (optional — prevents double-booking)
                      </p>
                      <div className="grid sm:grid-cols-2 gap-1.5">
                        {offerVehicles.map((v: any) => {
                          const isAvailable = v.availabilityStatus === 'AVAILABLE' && v.activeAllocationId == null;
                          const checked = allocVehicleIds.includes(v.vehicleId);
                          return (
                            <label
                              key={v.vehicleId}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-xs ${
                                isAvailable
                                  ? 'bg-white border-slate-200 cursor-pointer hover:bg-slate-50'
                                  : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  disabled={!isAvailable}
                                  checked={checked}
                                  onChange={() => toggleVehicleSelection(v.vehicleId)}
                                />
                                <span className="font-mono-num font-medium">{v.vehicleCode}</span>
                              </span>
                              <StatusBadge status={v.availabilityStatus} />
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    {isSelectedVehicleOffer ? 'Number of Vehicles Required' : 'Allocated Quantity'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedOffer?.availableQuantity || undefined}
                    required
                    disabled={isSelectedVehicleOffer && allocVehicleIds.length > 0}
                    value={allocQty}
                    onChange={(e) => setAllocQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Allocated Region</label>
                  <input
                    type="text"
                    required
                    value={allocRegion}
                    onChange={(e) => setAllocRegion(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Volunteer Assignment (optional — auto-selects matching area volunteer)
                </label>
                <select
                  value={allocVolunteerId}
                  onChange={(e) => setAllocVolunteerId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="">Auto-assign best available volunteer</option>
                  {volunteers.map((v) => (
                    <option key={v.volunteerId} value={v.volunteerId}>
                      {v.fullName} — {v.assignedArea} ({v.availabilityStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Allocation Remarks</label>
                <input
                  type="text"
                  value={allocRemarks}
                  onChange={(e) => setAllocRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>

              <button
                type="submit"
                disabled={allocLoading}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] disabled:opacity-50"
              >
                Confirm Resource Allocation
              </button>
            </form>

            {/* Assign Volunteer Dispatch Form */}
            <form onSubmit={handleDispatch} className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900">Assign Volunteer Dispatch Task</h2>
              <p className="text-xs text-slate-500">
                Dispatch an available volunteer to pick up and deliver an allocated supply batch.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Allocation Batch</label>
                <select
                  required
                  value={dispAllocId}
                  onChange={(e) => {
                    setDispAllocId(e.target.value);
                    const found = allocations.find((a) => String(a.allocationId) === e.target.value);
                    if (found) {
                      setDispLocation(found.allocatedRegion);
                      setDispQty(String(found.allocatedQuantity));
                    }
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="">Select Allocation</option>
                  {allocations.map((a) => {
                    const isVeh = a.resourceCategory === 'RESCUE_VEHICLE';
                    const codes = Array.isArray(a.reservedVehicleCodes) ? a.reservedVehicleCodes.join(', ') : '';
                    return (
                      <option key={a.allocationId} value={a.allocationId}>
                        Alloc #{a.allocationId} — {isVeh && a.vehicleType ? `${a.resourceType} (${a.vehicleType})` : a.resourceType} ({a.allocatedQuantity} {isVeh ? 'vehicle(s)' : 'units'} to {a.allocatedRegion}){codes ? ` [${codes}]` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Assign Volunteer</label>
                <select
                  required
                  value={dispVolunteerId}
                  onChange={(e) => setDispVolunteerId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  <option value="">Select Volunteer</option>
                  {volunteers.map((v) => (
                    <option key={v.volunteerId} value={v.volunteerId}>
                      {v.fullName} — {v.assignedArea} ({v.vehicleType})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Delivery Location</label>
                  <input
                    type="text"
                    required
                    value={dispLocation}
                    onChange={(e) => setDispLocation(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={dispQty}
                    onChange={(e) => setDispQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Dispatch Instructions</label>
                <input
                  type="text"
                  value={dispNotes}
                  onChange={(e) => setDispNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1E7A56] rounded-md hover:bg-[#176144]"
              >
                Create Dispatch Task
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">Allocation History</h3>
            <DataTable
              columns={[
                { key: 'id', header: 'Allocation', render: (a: any) => <span className="font-mono-num text-xs">#{a.allocationId}</span> },
                { key: 'need', header: 'Need ID', render: (a: any) => <span className="font-mono-num text-xs">Need #{a.needId}</span> },
                { key: 'org', header: 'Supplying Organization', render: (a: any) => a.organizationName },
                {
                  key: 'res',
                  header: 'Resource / Vehicle',
                  render: (a: any) => (
                    <div>
                      <p className="text-slate-900">
                        {a.resourceType}
                        {a.vehicleType ? ` — ${a.vehicleType}` : ''}
                      </p>
                      {a.vehicleCapacity && (
                        <p className="text-[11px] text-slate-500">Capacity: {a.vehicleCapacity}</p>
                      )}
                      {Array.isArray(a.reservedVehicleCodes) && a.reservedVehicleCodes.length > 0 && (
                        <p className="text-[11px] font-mono-num text-slate-500">Units: {a.reservedVehicleCodes.join(', ')}</p>
                      )}
                    </div>
                  ),
                },
                { key: 'qty', header: 'Allocated Qty', align: 'right', render: (a: any) => <span className="font-mono-num">{a.allocatedQuantity}</span> },
                { key: 'reg', header: 'Region', render: (a: any) => a.allocatedRegion },
                {
                  key: 'vol',
                  header: 'Volunteer / Operator',
                  render: (a: any) => (
                    <span className="text-xs text-slate-600">
                      {a.operatorName || a.assignedVolunteerName
                        ? `${a.operatorName || a.assignedVolunteerName}${a.assignedTaskId ? ` (Task #${a.assignedTaskId})` : ''}`
                        : 'Pending'}
                    </span>
                  ),
                },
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
            />
          </div>
        </div>
      )}

      {section === 'resources' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center gap-4">
            <input
              type="text"
              placeholder="Filter by resource type..."
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-md"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
            >
              <option value="ALL">All Categories</option>
              <option value="CONSUMABLE">Standard Consumables</option>
              <option value="FOOD_PACKETS">Food Packets</option>
              <option value="RESCUE_VEHICLE">Rescue Vehicles</option>
            </select>
            <select
              value={filterOrgId}
              onChange={(e) => setFilterOrgId(e.target.value)}
              className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
            >
              <option value="">All Organizations</option>
              {distinctOrgs.map(([id, name]) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              Show available non-expired stock only
            </label>
          </div>

          <DataTable
            columns={[
              { key: 'id', header: 'Offer', render: (o: any) => <span className="font-mono-num text-xs">#{o.offerId}</span> },
              { key: 'org', header: 'Organization', render: (o: any) => o.organizationName },
              {
                key: 'type',
                header: 'Resource Type & Details',
                render: (o: any) => (
                  <div className="space-y-0.5 max-w-xs">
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
                    {o.remarks && <p className="text-[11px] text-slate-400 italic">{o.remarks}</p>}
                  </div>
                ),
              },
              { key: 'tot', header: 'Total Qty', align: 'right', render: (o: any) => <span className="font-mono-num">{o.totalQuantity} {o.unit}</span> },
              {
                key: 'avail',
                header: 'Available Qty',
                align: 'right',
                render: (o: any) => (
                  <div className="font-mono-num">
                    <p className="font-semibold text-[#1B365D]">{o.availableQuantity} {o.unit}</p>
                    {o.resourceCategory === 'RESCUE_VEHICLE' && (o.reservedCount ?? 0) > 0 && (
                      <p className="text-[11px] text-[#92400E]">{o.reservedCount} reserved</p>
                    )}
                  </div>
                ),
              },
              {
                key: 'exp',
                header: 'Expiry / Location',
                render: (o: any) =>
                  o.resourceCategory === 'RESCUE_VEHICLE' ? (
                    <span className="text-xs text-slate-700">{o.currentLocation || '—'}</span>
                  ) : (
                    <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span>
                  ),
              },
              { key: 'status', header: 'Status', render: (o: any) => <StatusBadge status={o.status} /> },
            ]}
            data={filteredResources}
            rowKey={(o: any) => o.offerId}
            loading={loading}
          />

          {foodPacketOffers.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold text-slate-900">Food Packets Availability</h3>
              <DataTable
                columns={[
                  { key: 'org', header: 'Organization Name', render: (o: any) => o.organizationName },
                  { key: 'tot', header: 'Total Quantity', align: 'right', render: (o: any) => <span className="font-mono-num">{o.totalQuantity} {o.unit}</span> },
                  { key: 'avail', header: 'Available Quantity', align: 'right', render: (o: any) => <span className="font-mono-num font-semibold text-[#1B365D]">{o.availableQuantity} {o.unit}</span> },
                  { key: 'exp', header: 'Expiry Date', render: (o: any) => <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span> },
                  { key: 'loc', header: 'Storage Location', render: (o: any) => <span className="text-xs">{o.storageLocation || '—'}</span> },
                  { key: 'status', header: 'Availability Status', render: (o: any) => <StatusBadge status={o.status} /> },
                ]}
                data={foodPacketOffers}
                rowKey={(o: any) => o.offerId}
              />
            </div>
          )}

          {rescueVehicleOffers.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold text-slate-900">Rescue Vehicles Availability</h3>
              <DataTable
                columns={[
                  { key: 'org', header: 'Organization Name', render: (o: any) => o.organizationName },
                  { key: 'vtype', header: 'Vehicle Type', render: (o: any) => o.vehicleType || o.resourceType },
                  { key: 'tot', header: 'Total Vehicles', align: 'right', render: (o: any) => <span className="font-mono-num">{o.totalQuantity}</span> },
                  { key: 'avail', header: 'Available Vehicles', align: 'right', render: (o: any) => <span className="font-mono-num font-semibold text-[#1B365D]">{o.availableQuantity}</span> },
                  { key: 'cap', header: 'Vehicle Capacity', render: (o: any) => <span className="text-xs">{o.vehicleCapacity || '—'}</span> },
                  { key: 'loc', header: 'Current Location', render: (o: any) => <span className="text-xs">{o.currentLocation || '—'}</span> },
                  { key: 'status', header: 'Availability Status', render: (o: any) => <StatusBadge status={o.status} /> },
                ]}
                data={rescueVehicleOffers}
                rowKey={(o: any) => o.offerId}
              />
            </div>
          )}
        </div>
      )}

      {section === 'coordinators' && (
        <DataTable
          columns={[
            { key: 'area', header: 'Assigned Area', render: (c: any) => <span className="font-medium text-slate-900">{c.assignedArea}</span> },
            { key: 'name', header: 'Field Coordinator', render: (c: any) => <div><p>{c.fullName}</p><p className="text-xs text-slate-500">{c.email}</p></div> },
            { key: 'office', header: 'Field Office', render: (c: any) => <span className="text-xs">{c.officeLocation}</span> },
            { key: 'users', header: 'Residents', align: 'right', render: (c: any) => <span className="font-mono-num">{c.communityUserCount}</span> },
            { key: 'pending', header: 'Pending', align: 'right', render: (c: any) => <span className="font-mono-num">{c.pendingRequests}</span> },
            { key: 'verified', header: 'Verified', align: 'right', render: (c: any) => <span className="font-mono-num">{c.verifiedRequests}</span> },
            { key: 'esc', header: 'Escalated', align: 'right', render: (c: any) => <span className="font-mono-num">{c.escalatedRequests}</span> },
          ]}
          data={coordinators}
          rowKey={(c: any) => c.coordinatorId}
          loading={loading}
        />
      )}

      {section === 'monitoring' && (
        <div className="space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Active &amp; Completed Dispatch Tasks</h2>
            <DataTable
              columns={[
                { key: 'id', header: 'Task / Alloc', render: (t: any) => <div className="font-mono-num text-xs"><p>Task #{t.taskId}</p><p className="text-slate-500">Alloc #{t.allocationId}</p></div> },
                { key: 'vol', header: 'Volunteer / Operator', render: (t: any) => t.operatorName || t.volunteerName },
                {
                  key: 'res',
                  header: 'Resource / Vehicle',
                  render: (t: any) => (
                    <div className="space-y-0.5">
                      <p>
                        {t.vehicleType ? `${t.vehicleType} (${t.assignedQuantity})` : `${t.resourceType} (${t.assignedQuantity})`}
                      </p>
                      {t.vehicleCapacity && <p className="text-[11px] text-slate-500">Capacity: {t.vehicleCapacity}</p>}
                      {t.reservedVehicleCodes && <p className="text-[11px] font-mono-num text-slate-500">{t.reservedVehicleCodes}</p>}
                    </div>
                  ),
                },
                { key: 'loc', header: 'Destination / Location', render: (t: any) => <div className="text-xs">{t.destinationArea && t.destinationArea !== t.deliveryLocation && <p className="text-slate-500">{t.destinationArea}</p>}<p>{t.deliveryLocation}</p></div> },
                {
                  key: 'status',
                  header: 'Dispatch & Return Status',
                  render: (t: any) => (
                    <div className="space-y-1">
                      <StatusBadge status={t.status} />
                      {t.resourceCategory === 'RESCUE_VEHICLE' && t.vehicleReturnStatus && t.vehicleReturnStatus !== 'NOT_APPLICABLE' && (
                        <div><StatusBadge status={t.vehicleReturnStatus} /></div>
                      )}
                    </div>
                  ),
                },
                {
                  key: 'act',
                  header: 'Action',
                  render: (t: any) =>
                    t.resourceCategory === 'RESCUE_VEHICLE' && t.vehicleReturnStatus !== 'RETURNED' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReturnModalTask(t);
                          setReturnLocation('');
                          setReturnRemarks('');
                        }}
                        className="px-2.5 py-1 text-xs font-medium text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded hover:bg-amber-100"
                      >
                        Record Return
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    ),
                },
              ]}
              data={tasks}
              rowKey={(t: any) => t.taskId}
            />
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Delivery Acknowledgements</h2>
            <DataTable
              columns={[
                { key: 'id', header: 'Ack ID', render: (a: any) => <span className="font-mono-num text-xs">#{a.acknowledgementId}</span> },
                { key: 'task', header: 'Task ID', render: (a: any) => <span className="font-mono-num text-xs">Task #{a.taskId}</span> },
                { key: 'res', header: 'Resource', render: (a: any) => a.resourceType || '—' },
                {
                  key: 'outcome',
                  header: 'Completion / Return',
                  render: (a: any) => (
                    <div className="space-y-1 text-xs">
                      {a.completionStatus && <StatusBadge status={a.completionStatus} />}
                      {a.deliveredQuantity != null && (
                        <p className="font-mono-num text-slate-600">Delivered Qty: {a.deliveredQuantity}</p>
                      )}
                      {a.vehicleReturnStatus && a.vehicleReturnStatus !== 'NOT_APPLICABLE' && (
                        <p className="text-slate-600">
                          Return: {a.vehicleReturnStatus}
                          {a.returnLocation ? ` (${a.returnLocation})` : ''}
                        </p>
                      )}
                    </div>
                  ),
                },
                { key: 'vol', header: 'Volunteer', render: (a: any) => a.volunteerName },
                { key: 'rec', header: 'Recipient', render: (a: any) => a.recipientName },
                { key: 'loc', header: 'Location', render: (a: any) => a.deliveryLocation },
                { key: 'rem', header: 'Remarks', render: (a: any) => <span className="text-xs text-slate-600">{a.remarks}</span> },
              ]}
              data={acknowledgements}
              rowKey={(a: any) => a.acknowledgementId}
              emptyMessage="No delivery acknowledgements recorded yet."
            />
          </div>
        </div>
      )}
      {viewingEscalatedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1B365D]">
                  Escalated Request #{viewingEscalatedRequest.requestId}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submitted {new Date(viewingEscalatedRequest.submissionDate).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={viewingEscalatedRequest.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-500">Community User</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingEscalatedRequest.requesterName || '—'}</p>
              </div>
              <div>
                <p className="text-slate-500">Field Coordinator</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingEscalatedRequest.assignedCoordinatorName || '—'}</p>
              </div>
              <div>
                <p className="text-slate-500">Assigned Area</p>
                <p className="text-slate-900 mt-0.5">{viewingEscalatedRequest.assignedArea || viewingEscalatedRequest.location}</p>
              </div>
              <div>
                <p className="text-slate-500">Urgency / Escalation</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <StatusBadge status={viewingEscalatedRequest.urgency} />
                  {viewingEscalatedRequest.escalationStatus && (
                    <StatusBadge status={viewingEscalatedRequest.escalationStatus} />
                  )}
                </div>
              </div>
              <div>
                <p className="text-slate-500">Resource Type</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingEscalatedRequest.resourceType}</p>
              </div>
              <div>
                <p className="text-slate-500">Quantity / Affected</p>
                <p className="font-mono-num text-slate-900 mt-0.5">
                  {viewingEscalatedRequest.requiredQuantity} units ({viewingEscalatedRequest.affectedPeople} people)
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Exact Location</p>
                <p className="text-slate-900 mt-0.5">{viewingEscalatedRequest.location}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Description</p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">{viewingEscalatedRequest.description}</p>
              </div>
              <div>
                <p className="text-slate-500">Verified At</p>
                <p className="font-mono-num text-slate-900 mt-0.5">
                  {viewingEscalatedRequest.verifiedAt ? new Date(viewingEscalatedRequest.verifiedAt).toLocaleString() : '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Escalated At</p>
                <p className="font-mono-num text-slate-900 mt-0.5">
                  {viewingEscalatedRequest.escalatedAt ? new Date(viewingEscalatedRequest.escalatedAt).toLocaleString() : '—'}
                </p>
              </div>
              {viewingEscalatedRequest.fieldNotes && (
                <div className="col-span-2 p-3 rounded bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">Field Coordinator Notes</p>
                  <p className="text-slate-800 mt-0.5">{viewingEscalatedRequest.fieldNotes}</p>
                </div>
              )}
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Coordinator Remarks / Rejection Reason</label>
                <input
                  type="text"
                  placeholder="Enter remarks before approving or rejecting"
                  value={reqRemarksMap[viewingEscalatedRequest.requestId] || ''}
                  onChange={(e) =>
                    setReqRemarksMap({ ...reqRemarksMap, [viewingEscalatedRequest.requestId]: e.target.value })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewingEscalatedRequest(null)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleRequestDecision(viewingEscalatedRequest.requestId, 'REJECTED')}
                className="px-3.5 py-1.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded hover:bg-red-100"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleRequestDecision(viewingEscalatedRequest.requestId, 'APPROVED')}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
              >
                Approve &amp; Create Aid Need
              </button>
            </div>
          </div>
        </div>
      )}

      {returnModalTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleRecordReturn}
            className="bg-white border border-slate-200 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-semibold text-[#1B365D]">
                Record Vehicle Return — Task #{returnModalTask.taskId}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {returnModalTask.vehicleType || returnModalTask.resourceType}
                {returnModalTask.reservedVehicleCodes ? ` · ${returnModalTask.reservedVehicleCodes}` : ''}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Return Location (optional)</label>
              <input
                type="text"
                placeholder="Depot or current parking bay"
                value={returnLocation}
                onChange={(e) => setReturnLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Return Remarks (optional)</label>
              <input
                type="text"
                placeholder="Condition or depot handoff remarks"
                value={returnRemarks}
                onChange={(e) => setReturnRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReturnModalTask(null)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
              >
                Confirm Return
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
