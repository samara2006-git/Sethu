import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { volunteerService } from '../services/volunteerService.js';

export default function VolunteerDashboard() {
  const [section, setSection] = useState('tasks');
  const [stats, setStats] = useState({});
  const [tasks, setTasks] = useState([]);
  const [acknowledgements, setAcknowledgements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ackTaskId, setAckTaskId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [ackRemarks, setAckRemarks] = useState('');
  const [ackDeliveredQty, setAckDeliveredQty] = useState('');
  const [ackVehicleReturned, setAckVehicleReturned] = useState(false);
  const [ackReturnLocation, setAckReturnLocation] = useState('');
  const [returnModalTask, setReturnModalTask] = useState(null);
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
      setStats(dash); setTasks(myTasks); setAcknowledgements(acks);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleAccept = async (taskId) => {
    setFeedback(''); setError('');
    try { await volunteerService.acceptTask(taskId); setFeedback(`Task #${taskId} accepted.`); await loadData(); }
    catch (err) { setError(err?.response?.data?.message || 'Unable to accept task.'); }
  };

  const handleStatusUpdate = async (taskId, status) => {
    setFeedback(''); setError('');
    try { await volunteerService.updateTaskStatus(taskId, status); setFeedback(`Task #${taskId} updated to ${status}.`); await loadData(); }
    catch (err) { setError(err?.response?.data?.message || 'Unable to update status.'); }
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
      await loadData();
    } catch (err) { setError(err?.response?.data?.message || 'Unable to record vehicle return.'); }
  };

  const handleSubmitAck = async (e) => {
    e.preventDefault();
    setFeedback(''); setError('');
    const chosen = tasks.find((t) => String(t.taskId) === ackTaskId);
    const isVeh = chosen?.resourceCategory === 'RESCUE_VEHICLE';
    try {
      const ack = await volunteerService.submitAcknowledgement({
        taskId: Number(ackTaskId),
        recipientName,
        remarks: ackRemarks,
        completionStatus: isVeh ? 'RESCUE_COMPLETED' : 'DELIVERED',
        deliveredQuantity: !isVeh && ackDeliveredQty !== '' ? Number(ackDeliveredQty) : undefined,
        vehicleReturned: isVeh ? ackVehicleReturned : undefined,
        vehicleReturnStatus: isVeh ? (ackVehicleReturned ? 'RETURNED' : 'DEPLOYED') : 'NOT_APPLICABLE',
        returnLocation: isVeh && ackVehicleReturned && ackReturnLocation.trim() ? ackReturnLocation.trim() : undefined,
      });
      setAckTaskId(''); setRecipientName(''); setAckRemarks('');
      setAckDeliveredQty(''); setAckVehicleReturned(false); setAckReturnLocation('');
      setFeedback(`Acknowledgement #${ack.acknowledgementId} recorded.`);
      await loadData();
      setSection('history');
    } catch (err) { setError(err?.response?.data?.message || 'Failed to record acknowledgement.'); }
  };

  const selectedAckTask = tasks.find((t) => String(t.taskId) === ackTaskId) || null;
  const isAckVehicle = selectedAckTask?.resourceCategory === 'RESCUE_VEHICLE';

  return (
    <DashboardLayout
      roleLabel="Field Volunteer"
      pageTitle="Dispatch & Delivery Operations"
      sections={[
        { id: 'tasks', label: 'Assigned Dispatch Tasks' },
        { id: 'acknowledge', label: 'Delivery Acknowledgement' },
        { id: 'history', label: 'Completed History' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Assigned</p><p className="font-display text-2xl font-semibold tabular-nums mt-1">{stats.assignedTasks ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Pending</p><p className="font-display text-2xl font-semibold text-[#92400E] tabular-nums mt-1">{stats.pendingTasks ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Accepted</p><p className="font-display text-2xl font-semibold text-[#3B6998] tabular-nums mt-1">{stats.acceptedTasks ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">In Transit</p><p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{stats.inTransitTasks ?? 0}</p></div>
        <div className="rl-card p-5"><p className="text-xs text-slate-500">Completed</p><p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{stats.completedDeliveries ?? 0}</p></div>
      </div>

      {feedback && <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{feedback}</div>}
      {error && <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>}

      {section === 'tasks' && (
        <DataTable
          columns={[
            { key: 'id', header: 'Task / Alloc', render: (t) => <div className="font-mono-num text-xs"><p>#{t.taskId}</p><p className="text-slate-500">Alloc #{t.allocationId}</p></div> },
            {
              key: 'res',
              header: 'Cargo / Vehicle',
              render: (t) => {
                const isVeh = t.resourceCategory === 'RESCUE_VEHICLE';
                return (
                  <div className="space-y-0.5 max-w-xs">
                    <p className="font-medium">{isVeh ? `${t.vehicleType || t.resourceType} (${t.assignedQuantity})` : `${t.resourceType} (${t.assignedQuantity})`}</p>
                    {isVeh && t.vehicleCapacity && <p className="text-[11px] text-slate-600">Capacity: {t.vehicleCapacity}</p>}
                    {isVeh && t.reservedVehicleCodes && <p className="text-[11px] font-mono-num text-slate-500">Units: {t.reservedVehicleCodes}</p>}
                    {isVeh && t.operatorName && <p className="text-[11px] text-slate-600">Operator: {t.operatorName}</p>}
                  </div>
                );
              },
            },
            { key: 'loc', header: 'Location', render: (t) => <div className="text-xs">{t.destinationArea && t.destinationArea !== t.deliveryLocation && <p className="text-slate-500">{t.destinationArea}</p>}<p>{t.deliveryLocation}</p></div> },
            { key: 'pri', header: 'Priority / Due', render: (t) => <div className="space-y-1">{t.priority && <StatusBadge status={t.priority} />}<p className="font-mono-num text-[11px] text-slate-500">{t.dueDate || '—'}</p></div> },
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
              header: 'Actions',
              render: (t) => {
                const isVeh = t.resourceCategory === 'RESCUE_VEHICLE';
                return (
                  <div className="flex flex-wrap gap-2">
                    {t.status === 'ASSIGNED' && <button onClick={() => handleAccept(t.taskId)} className="px-2.5 py-1 text-xs text-white bg-[#1B365D] rounded">Accept</button>}
                    {!isVeh && t.status === 'ACCEPTED' && <button onClick={() => handleStatusUpdate(t.taskId, 'PICKED_UP')} className="px-2.5 py-1 text-xs bg-[#EFF6FF] text-[#1B365D] rounded">Picked Up</button>}
                    {(t.status === 'PICKED_UP' || (isVeh && t.status === 'ACCEPTED')) && <button onClick={() => handleStatusUpdate(t.taskId, 'IN_TRANSIT')} className="px-2.5 py-1 text-xs bg-[#EFF6FF] text-[#1B365D] rounded">In Transit</button>}
                    {!isVeh && (t.status === 'IN_TRANSIT' || t.status === 'PICKED_UP' || t.status === 'ACCEPTED') && <button onClick={() => handleStatusUpdate(t.taskId, 'DELIVERED')} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Delivered</button>}
                    {isVeh && (t.status === 'IN_TRANSIT' || t.status === 'ACCEPTED') && <button onClick={() => handleStatusUpdate(t.taskId, 'COMPLETED')} className="px-2.5 py-1 text-xs text-white bg-[#1E7A56] rounded">Complete Rescue</button>}
                    {isVeh && t.vehicleReturnStatus !== 'RETURNED' && t.status !== 'ASSIGNED' && <button onClick={() => { setReturnModalTask(t); setReturnLocation(''); setReturnRemarks(''); }} className="px-2.5 py-1 text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded">Record Return</button>}
                    {(t.status === 'DELIVERED' || t.status === 'COMPLETED') && !t.acknowledged && (
                      <button onClick={() => { setAckTaskId(String(t.taskId)); setAckDeliveredQty(isVeh ? '' : String(t.assignedQuantity)); setAckVehicleReturned(t.vehicleReturnStatus === 'RETURNED'); setSection('acknowledge'); }} className="px-2.5 py-1 text-xs bg-[#ECFDF5] text-[#1E7A56] border border-[#A7F3D0] rounded">Acknowledge</button>
                    )}
                  </div>
                );
              },
            },
          ]}
          data={tasks}
          rowKey={(t) => t.taskId}
          loading={loading}
        />
      )}

      {section === 'acknowledge' && (
        <form onSubmit={handleSubmitAck} className="rl-card p-6 max-w-xl space-y-4">
          <h2 className="font-display text-base font-semibold">Record Delivery / Rescue Acknowledgement</h2>
          <select
            required
            value={ackTaskId}
            onChange={(e) => {
              setAckTaskId(e.target.value);
              const f = tasks.find((t) => String(t.taskId) === e.target.value);
              if (f) { setAckDeliveredQty(f.resourceCategory === 'RESCUE_VEHICLE' ? '' : String(f.assignedQuantity)); setAckVehicleReturned(f.vehicleReturnStatus === 'RETURNED'); }
            }}
            className="rl-input"
          >
            <option value="">Select dispatch task</option>
            {tasks.filter((t) => !t.acknowledged).map((t) => <option key={t.taskId} value={t.taskId}>Task #{t.taskId} — {t.vehicleType ? `${t.vehicleType} (${t.assignedQuantity})` : `${t.resourceType} (${t.assignedQuantity})`} to {t.deliveryLocation}</option>)}
          </select>
          <input type="text" required placeholder="Recipient / Officer Name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="rl-input" />
          {selectedAckTask && !isAckVehicle && (
            <input type="number" min={0} max={selectedAckTask.assignedQuantity} required placeholder={`Delivered Quantity (assigned ${selectedAckTask.assignedQuantity})`} value={ackDeliveredQty} onChange={(e) => setAckDeliveredQty(e.target.value)} className="rl-input" />
          )}
          {selectedAckTask && isAckVehicle && (
            <div className="p-3 rounded-md bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={ackVehicleReturned} onChange={(e) => setAckVehicleReturned(e.target.checked)} />
                Vehicle returned to depot / available pool
              </label>
              {ackVehicleReturned && <input type="text" placeholder="Return Location (optional)" value={ackReturnLocation} onChange={(e) => setAckReturnLocation(e.target.value)} className="rl-input" />}
            </div>
          )}
          <textarea rows={3} placeholder="Remarks" value={ackRemarks} onChange={(e) => setAckRemarks(e.target.value)} className="rl-input" />
          <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E7A56] rounded-md">Submit Acknowledgement</button>
        </form>
      )}

      {section === 'history' && (
        <DataTable
          columns={[
            { key: 'id', header: 'Ack ID', render: (a) => <span className="font-mono-num text-xs">#{a.acknowledgementId}</span> },
            { key: 'task', header: 'Task ID', render: (a) => <span className="font-mono-num text-xs">#{a.taskId}</span> },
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
