import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { requestService } from '../services/requestService.js';
import { resourceService } from '../services/resourceService.js';

export default function CommunityDashboard() {
  const { user } = useAuth();
  const [section, setSection] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const AREAS = ['North River Basin', 'South Valley District', 'East Valley District', 'Central District'];
  const [resourceType, setResourceType] = useState('Drinking Water');
  const [requiredQuantity, setRequiredQuantity] = useState('');
  const [affectedPeople, setAffectedPeople] = useState('1');
  const [selectedArea, setSelectedArea] = useState(AREAS.includes(user?.area) ? user.area : AREAS[0]);
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState('HIGH');
  const [description, setDescription] = useState('');
  const [availableResourceTypes, setAvailableResourceTypes] = useState([]);
  const [message, setMessage] = useState('');
  const [dupNotice, setDupNotice] = useState('');
  const [error, setError] = useState('');

  const loadRequests = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      setRequests(await requestService.getMyRequests());
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    resourceService
      .getAvailable()
      .then((offers) => {
        if (Array.isArray(offers)) {
          const unique = Array.from(new Set(offers.map((o) => String(o.resourceType || '').trim()).filter(Boolean)));
          setAvailableResourceTypes(unique);
        }
      })
      .catch(() => {});
    const timer = window.setInterval(() => loadRequests(true), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); setDupNotice(''); setError('');
    try {
      const fullLocation = location.trim()
        ? (location.toLowerCase().includes(selectedArea.toLowerCase()) ? location.trim() : `${selectedArea} - ${location.trim()}`)
        : selectedArea;
      const created = await requestService.create({
        resourceType,
        requiredQuantity: Number(requiredQuantity),
        affectedPeople: Number(affectedPeople || 1),
        location: fullLocation,
        urgency,
        description,
      });
      setRequiredQuantity(''); setLocation(''); setDescription('');
      const routedTo = created.assignedCoordinatorName
        ? `${created.assignedCoordinatorName} (${created.assignedArea || selectedArea})`
        : `${selectedArea} Field Coordinator`;
      setMessage(`Request #${created.requestId} routed to ${routedTo}.`);
      if (created.duplicateWarning) {
        setDupNotice(`Potential duplicate detected (${created.potentialDuplicateSummary || 'matching area and resource'}).`);
      }
      await loadRequests();
      setSection('requests');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit request.');
    }
  };

  return (
    <DashboardLayout
      roleLabel="Community Resident"
      pageTitle="My Relief Requests"
      sections={[
        { id: 'requests', label: 'My Requests' },
        { id: 'submit', label: 'Submit Emergency Request' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      <div className="rl-card p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Assigned Geographical Area & Field Coordinator</p>
          <p className="font-display text-base font-semibold text-[#1B365D] mt-0.5">
            {user?.area || 'Assigned Ward'} — {user?.assignedCoordinatorName || 'Area Field Coordinator'}
          </p>
        </div>
      </div>

      {message && <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{message}</div>}
      {dupNotice && <div className="p-3.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]">{dupNotice}</div>}
      {error && <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>}

      {section === 'requests' && (
        <DataTable
          columns={[
            { key: 'id', header: 'Req', render: (r) => <span className="font-mono-num text-xs">#{r.requestId}</span> },
            { key: 'res', header: 'Requirement', render: (r) => <div><p className="font-medium">{r.resourceType}</p><p className="text-xs text-slate-500">{r.description}</p></div> },
            { key: 'qty', header: 'Qty', align: 'right', render: (r) => <span className="font-mono-num">{r.requiredQuantity}</span> },
            { key: 'loc', header: 'Location', render: (r) => <span className="text-xs">{r.location}</span> },
            { key: 'urg', header: 'Urgency', render: (r) => <StatusBadge status={r.urgency} /> },
            {
              key: 'st',
              header: 'Status',
              render: (r) => (
                <div className="space-y-1">
                  <StatusBadge status={r.status} />
                  {r.aidNeedStatus && (
                    <p className="text-[11px] text-slate-500 font-mono-num">
                      Need #{r.aidNeedId}: {r.allocatedQuantity ?? 0}/{r.totalQuantityRequired ?? r.requiredQuantity}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: 'delivery',
              header: 'Delivery Tracking',
              render: (r) => (
                <div className="text-xs space-y-1">
                  {r.deliveryStatus ? (
                    <>
                      <StatusBadge status={r.deliveryStatus} />
                      {r.assignedVolunteerName && <p className="text-slate-600">{r.assignedVolunteerName}</p>}
                      {r.dueDate && <p className="text-slate-400 font-mono-num">ETA: {r.dueDate}</p>}
                      {r.acknowledgedAt && <p className="text-[#1E7A56]">Received {new Date(r.acknowledgedAt).toLocaleDateString()}</p>}
                    </>
                  ) : (
                    <span className="text-slate-400">Not dispatched</span>
                  )}
                </div>
              ),
            },
            { key: 'notes', header: 'Feedback', render: (r) => <span className="text-xs">{r.rejectionReason || r.fieldNotes || 'Awaiting review'}</span> },
          ]}
          data={requests}
          rowKey={(r) => r.requestId}
          loading={loading}
        />
      )}

      {section === 'submit' && (
        <form onSubmit={handleSubmit} className="rl-card p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-base font-semibold">Report Emergency Requirement</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <input type="text" required list="available-resource-types" placeholder="Resource Type" value={resourceType} onChange={(e) => setResourceType(e.target.value)} className="rl-input" />
              <datalist id="available-resource-types">
                {availableResourceTypes.map((typeName) => <option key={typeName} value={typeName} />)}
              </datalist>
            </div>
            <input type="number" min={1} required placeholder="Required Quantity" value={requiredQuantity} onChange={(e) => setRequiredQuantity(e.target.value)} className="rl-input" />
            <input type="number" min={1} required placeholder="Affected People" value={affectedPeople} onChange={(e) => setAffectedPeople(e.target.value)} className="rl-input" />
            <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className="rl-input">
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <select value={selectedArea} onChange={(e) => setSelectedArea(e.target.value)} className="rl-input">
              {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <input type="text" placeholder="Specific Location / Block" value={location} onChange={(e) => setLocation(e.target.value)} className="rl-input" />
          </div>
          <textarea rows={4} required placeholder="Situation description" value={description} onChange={(e) => setDescription(e.target.value)} className="rl-input" />
          <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B365D] rounded-md">Submit Request</button>
        </form>
      )}
    </DashboardLayout>
  );
}
