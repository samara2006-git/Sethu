import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar';
import DataTable, { Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { volunteerService } from '../services/volunteerService';

interface TaskRow {
  taskId: number;
  allocationId: number;
  resourceType: string;
  resourceCategory?: string;
  organizationName: string;
  destinationArea?: string;
  deliveryLocation: string;
  assignedQuantity: number;
  vehicleType?: string | null;
  vehicleCapacity?: string | null;
  reservedVehicleCodes?: string;
  operatorName?: string | null;
  vehicleReturnStatus?: string | null;
  returnedAt?: string | null;
  status: string;
  priority?: string;
  dueDate?: string;
  notes: string | null;
  acknowledged: boolean;
  acknowledgedAt?: string | null;
  acknowledgementRemarks?: string | null;
  deliveredQuantity?: number | null;
}

export default function VolunteerDashboard() {
  const [section, setSection] = useState('tasks');
  const [stats, setStats] = useState<any>({});
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [acknowledgements, setAcknowledgements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [ackTaskId, setAckTaskId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [ackRemarks, setAckRemarks] = useState('');
  const [ackDeliveredQty, setAckDeliveredQty] = useState('');
  const [ackVehicleReturned, setAckVehicleReturned] = useState(false);
  const [ackReturnLocation, setAckReturnLocation] = useState('');

  const [returnModalTask, setReturnModalTask] = useState<TaskRow | null>(null);
  const [returnLocation, setReturnLocation] = useState('');
  const [returnRemarks, setReturnRemarks] = useState('');

  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [dash, myTasks, acks] = await Promise.all([
        volunteerService.getDashboard(),
        volunteerService.getMyTasks(),
        volunteerService.getAcknowledgements(),
      ]);
      setStats(dash);
      setTasks(myTasks);
      setAcknowledgements(acks);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (taskId: number) => {
    setFeedback('');
    setError('');
    try {
      await volunteerService.acceptTask(taskId);
      setFeedback(`Task #${taskId} accepted.`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to accept task.');
    }
  };

  const handleStatusUpdate = async (taskId: number, status: string) => {
    setFeedback('');
    setError('');
    try {
      await volunteerService.updateTaskStatus(taskId, status);
      setFeedback(`Task #${taskId} updated to ${status}.`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to update task status.');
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
      setFeedback(`Vehicle return recorded for Task #${returnModalTask.taskId}. Units released back to available pool.`);
      setReturnModalTask(null);
      setReturnLocation('');
      setReturnRemarks('');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to record vehicle return.');
    }
  };

  const handleSubmitAck = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    const chosen = tasks.find((t) => String(t.taskId) === ackTaskId);
    const isVehicle = chosen?.resourceCategory === 'RESCUE_VEHICLE';
    try {
      const ack = await volunteerService.submitAcknowledgement({
        taskId: Number(ackTaskId),
        recipientName,
        remarks: ackRemarks || undefined,
        completionStatus: isVehicle ? 'RESCUE_COMPLETED' : 'DELIVERED',
        deliveredQuantity: !isVehicle && ackDeliveredQty !== '' ? Number(ackDeliveredQty) : undefined,
        vehicleReturned: isVehicle ? ackVehicleReturned : undefined,
        vehicleReturnStatus: isVehicle ? (ackVehicleReturned ? 'RETURNED' : 'DEPLOYED') : 'NOT_APPLICABLE',
        returnLocation: isVehicle && ackVehicleReturned && ackReturnLocation.trim() ? ackReturnLocation.trim() : undefined,
      });
      setAckTaskId('');
      setRecipientName('');
      setAckRemarks('');
      setAckDeliveredQty('');
      setAckVehicleReturned(false);
      setAckReturnLocation('');
      setFeedback(`Acknowledgement #${ack.acknowledgementId} recorded for Task #${ack.taskId}.`);
      await loadData();
      setSection('history');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not record acknowledgement.');
    }
  };

  const activeTasks = tasks.filter((t) => {
    const isVehicle = t.resourceCategory === 'RESCUE_VEHICLE';
    if (isVehicle) return t.vehicleReturnStatus !== 'RETURNED' || !t.acknowledged;
    return t.status !== 'DELIVERED' || !t.acknowledged;
  });
  const completedTasks = tasks.filter((t) => t.status === 'DELIVERED' || t.status === 'COMPLETED');
  const unacknowledgedTasks = tasks.filter((t) => !t.acknowledged);
  const selectedAckTask = tasks.find((t) => String(t.taskId) === ackTaskId) || null;
  const isAckVehicle = selectedAckTask?.resourceCategory === 'RESCUE_VEHICLE';

  const taskColumns: Column<TaskRow>[] = [
    {
      key: 'id',
      header: 'Task / Alloc',
      render: (t) => (
        <div className="font-mono-num text-xs">
          <p className="font-medium text-slate-900">Task #{t.taskId}</p>
          <p className="text-slate-500">Alloc #{t.allocationId}</p>
        </div>
      ),
    },
    {
      key: 'cargo',
      header: 'Allocated Cargo / Vehicle',
      render: (t) => {
        const isVehicle = t.resourceCategory === 'RESCUE_VEHICLE';
        return (
          <div className="space-y-0.5 max-w-xs">
            <p className="font-medium text-slate-900">
              {isVehicle ? `${t.vehicleType || t.resourceType} (${t.assignedQuantity} vehicle${t.assignedQuantity === 1 ? '' : 's'})` : `${t.resourceType} (${t.assignedQuantity})`}
            </p>
            <p className="text-xs text-slate-500">From: {t.organizationName}</p>
            {isVehicle && t.vehicleCapacity && (
              <p className="text-[11px] text-slate-600">Capacity: {t.vehicleCapacity}</p>
            )}
            {isVehicle && t.reservedVehicleCodes && (
              <p className="text-[11px] font-mono-num text-slate-500">Units: {t.reservedVehicleCodes}</p>
            )}
            {isVehicle && t.operatorName && (
              <p className="text-[11px] text-slate-600">Operator: {t.operatorName}</p>
            )}
          </div>
        );
      },
    },
    {
      key: 'loc',
      header: 'Destination / Location',
      render: (t) => (
        <div className="text-xs">
          {t.destinationArea && t.destinationArea !== t.deliveryLocation && (
            <p className="text-slate-500">{t.destinationArea}</p>
          )}
          <p className="text-slate-800">{t.deliveryLocation}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority / Due',
      render: (t) => (
        <div className="space-y-1">
          {t.priority && <StatusBadge status={t.priority} />}
          <p className="font-mono-num text-[11px] text-slate-500">{t.dueDate || '—'}</p>
        </div>
      ),
    },
    {
      key: 'status',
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
    {
      key: 'actions',
      header: 'Update Progress',
      render: (t) => {
        const isVehicle = t.resourceCategory === 'RESCUE_VEHICLE';
        return (
          <div className="flex flex-wrap items-center gap-2">
            {t.status === 'ASSIGNED' && (
              <button
                onClick={() => handleAccept(t.taskId)}
                className="px-2.5 py-1 text-xs font-medium text-white bg-[#1B365D] rounded hover:bg-[#142847]"
              >
                Accept Task
              </button>
            )}
            {!isVehicle && t.status === 'ACCEPTED' && (
              <button
                onClick={() => handleStatusUpdate(t.taskId, 'PICKED_UP')}
                className="px-2.5 py-1 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded"
              >
                Mark Picked Up
              </button>
            )}
            {(t.status === 'PICKED_UP' || (isVehicle && t.status === 'ACCEPTED')) && (
              <button
                onClick={() => handleStatusUpdate(t.taskId, 'IN_TRANSIT')}
                className="px-2.5 py-1 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded"
              >
                Mark In Transit
              </button>
            )}
            {!isVehicle && (t.status === 'IN_TRANSIT' || t.status === 'PICKED_UP' || t.status === 'ACCEPTED') && (
              <button
                onClick={() => handleStatusUpdate(t.taskId, 'DELIVERED')}
                className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
              >
                Mark Delivered
              </button>
            )}
            {isVehicle && (t.status === 'IN_TRANSIT' || t.status === 'ACCEPTED') && (
              <button
                onClick={() => handleStatusUpdate(t.taskId, 'COMPLETED')}
                className="px-2.5 py-1 text-xs font-medium text-white bg-[#1E7A56] rounded hover:bg-[#176144]"
              >
                Complete Rescue Operation
              </button>
            )}
            {isVehicle && t.vehicleReturnStatus !== 'RETURNED' && t.status !== 'ASSIGNED' && (
              <button
                onClick={() => {
                  setReturnModalTask(t);
                  setReturnLocation('');
                  setReturnRemarks('');
                }}
                className="px-2.5 py-1 text-xs font-medium text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded hover:bg-amber-100"
              >
                Record Vehicle Return
              </button>
            )}
            {(t.status === 'DELIVERED' || t.status === 'COMPLETED') && !t.acknowledged && (
              <button
                onClick={() => {
                  setAckTaskId(String(t.taskId));
                  setAckDeliveredQty(isVehicle ? '' : String(t.assignedQuantity));
                  setAckVehicleReturned(t.vehicleReturnStatus === 'RETURNED');
                  setAckReturnLocation('');
                  setSection('acknowledge');
                }}
                className="px-2.5 py-1 text-xs font-medium text-[#1E7A56] bg-[#ECFDF5] border border-[#A7F3D0] rounded"
              >
                Submit Acknowledgement
              </button>
            )}
            {t.acknowledged && <span className="text-xs text-slate-500">Acknowledged</span>}
          </div>
        );
      },
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Field Volunteer"
      pageTitle="Dispatch & Delivery Operations"
      sections={[
        { id: 'tasks', label: 'Assigned Dispatch Tasks' },
        { id: 'acknowledge', label: 'Delivery Acknowledgement' },
        { id: 'history', label: 'Completed History' },
        { id: 'profile', label: 'Volunteer Profile' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Total Assigned</p>
          <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{stats.assignedTasks ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Pending Acceptance</p>
          <p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{stats.pendingTasks ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Accepted / Picked Up</p>
          <p className="font-display text-2xl font-semibold text-[#3B6998] tabular-nums mt-1">{stats.acceptedTasks ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">In Transit</p>
          <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{stats.inTransitTasks ?? 0}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Completed Deliveries</p>
          <p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{stats.completedDeliveries ?? 0}</p>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{feedback}</div>
      )}
      {error && (
        <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>
      )}

      {section === 'tasks' && (
        <DataTable
          columns={taskColumns}
          data={activeTasks}
          rowKey={(t) => t.taskId}
          loading={loading}
          emptyMessage="All assigned dispatch tasks have been completed and acknowledged."
        />
      )}

      {section === 'acknowledge' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-xl">
          <h2 className="font-display text-base font-semibold text-slate-900">Record Delivery / Operation Acknowledgement</h2>
          <p className="text-xs text-slate-500 mt-1">
            Confirm delivered quantity for supplies or rescue completion and vehicle return status for rescue vehicles.
          </p>
          <form onSubmit={handleSubmitAck} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Dispatch Task</label>
              <select
                required
                value={ackTaskId}
                onChange={(e) => {
                  const id = e.target.value;
                  setAckTaskId(id);
                  const found = tasks.find((t) => String(t.taskId) === id);
                  if (found) {
                    setAckDeliveredQty(found.resourceCategory === 'RESCUE_VEHICLE' ? '' : String(found.assignedQuantity));
                    setAckVehicleReturned(found.vehicleReturnStatus === 'RETURNED');
                  } else {
                    setAckDeliveredQty('');
                    setAckVehicleReturned(false);
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              >
                <option value="">Select dispatch task</option>
                {unacknowledgedTasks.map((t) => (
                  <option key={t.taskId} value={t.taskId}>
                    Task #{t.taskId} — {t.vehicleType ? `${t.vehicleType} (${t.assignedQuantity})` : `${t.resourceType} (${t.assignedQuantity})`} to {t.deliveryLocation}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Site Recipient / Officer Name</label>
              <input
                type="text"
                required
                placeholder="Name and role of receiving person or site coordinator"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>

            {selectedAckTask && !isAckVehicle && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Delivered Quantity (Assigned: {selectedAckTask.assignedQuantity})
                </label>
                <input
                  type="number"
                  min={0}
                  max={selectedAckTask.assignedQuantity}
                  required
                  value={ackDeliveredQty}
                  onChange={(e) => setAckDeliveredQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            )}

            {selectedAckTask && isAckVehicle && (
              <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <p className="font-medium text-slate-800">
                  Rescue Vehicle: {selectedAckTask.vehicleType || selectedAckTask.resourceType}
                  {selectedAckTask.reservedVehicleCodes ? ` · Units: ${selectedAckTask.reservedVehicleCodes}` : ''}
                </p>
                <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ackVehicleReturned}
                    onChange={(e) => setAckVehicleReturned(e.target.checked)}
                  />
                  Vehicle returned to depot / available pool
                </label>
                {ackVehicleReturned && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Return Location (optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Harbor Warehouse Bay 1"
                      value={ackReturnLocation}
                      onChange={(e) => setAckReturnLocation(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Delivery / Operation Remarks</label>
              <textarea
                rows={3}
                value={ackRemarks}
                onChange={(e) => setAckRemarks(e.target.value)}
                placeholder="Condition of cargo, rescue outcome, and handoff confirmation"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E7A56] rounded-md hover:bg-[#176144]"
            >
              {isAckVehicle ? 'Confirm Rescue Acknowledgement' : 'Confirm Delivery Acknowledgement'}
            </button>
          </form>
        </div>
      )}

      {section === 'history' && (
        <div className="space-y-6">
          <DataTable
            columns={[
              { key: 'id', header: 'Task ID', render: (t) => <span className="font-mono-num text-xs">#{t.taskId}</span> },
              {
                key: 'res',
                header: 'Cargo / Vehicle',
                render: (t) => (
                  <div>
                    <p>{t.vehicleType ? `${t.vehicleType} (${t.assignedQuantity})` : `${t.resourceType} (${t.assignedQuantity})`}</p>
                    {t.reservedVehicleCodes && (
                      <p className="text-[11px] font-mono-num text-slate-500">{t.reservedVehicleCodes}</p>
                    )}
                  </div>
                ),
              },
              { key: 'loc', header: 'Location', render: (t) => t.deliveryLocation },
              {
                key: 'status',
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
              {
                key: 'ack',
                header: 'Acknowledgement',
                render: (t) => (
                  <div className="text-xs">
                    {t.acknowledged ? (
                      <>
                        <p className="text-[#1E7A56] font-medium">
                          Recorded {t.acknowledgedAt ? new Date(t.acknowledgedAt).toLocaleDateString() : ''}
                        </p>
                        {t.deliveredQuantity != null && (
                          <p className="font-mono-num text-slate-600">Delivered Qty: {t.deliveredQuantity}</p>
                        )}
                        {t.acknowledgementRemarks && (
                          <p className="text-slate-500">{t.acknowledgementRemarks}</p>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-400">Pending</span>
                    )}
                  </div>
                ),
              },
            ]}
            data={completedTasks}
            rowKey={(t) => t.taskId}
            emptyMessage="No completed deliveries or rescue operations yet."
          />

          {acknowledgements.length > 0 && (
            <DataTable
              columns={[
                { key: 'id', header: 'Ack ID', render: (a: any) => <span className="font-mono-num text-xs">#{a.acknowledgementId}</span> },
                { key: 'task', header: 'Task', render: (a: any) => <span className="font-mono-num text-xs">#{a.taskId}</span> },
                { key: 'res', header: 'Resource', render: (a: any) => a.resourceType || '—' },
                {
                  key: 'outcome',
                  header: 'Completion / Return',
                  render: (a: any) => (
                    <div className="space-y-1 text-xs">
                      {a.completionStatus && <StatusBadge status={a.completionStatus} />}
                      {a.deliveredQuantity != null && (
                        <p className="font-mono-num text-slate-600">Delivered: {a.deliveredQuantity}</p>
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
                { key: 'rec', header: 'Recipient', render: (a: any) => a.recipientName },
                { key: 'rem', header: 'Remarks', render: (a: any) => <span className="text-xs">{a.remarks}</span> },
              ]}
              data={acknowledgements}
              rowKey={(a: any) => a.acknowledgementId}
            />
          )}
        </div>
      )}

      {section === 'profile' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-xl space-y-3 text-sm">
          <h2 className="font-display text-base font-semibold text-slate-900">Volunteer Credentials</h2>
          <p><span className="text-slate-500">Full Name:</span> {stats.fullName}</p>
          <p><span className="text-slate-500">Assigned Area:</span> {stats.assignedArea || 'Regional Pool'}</p>
          <p><span className="text-slate-500">Skills:</span> {stats.skills}</p>
          <p><span className="text-slate-500">Vehicle Type:</span> {stats.vehicleType}</p>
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
                placeholder="Fuel level, condition, inspection note"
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
