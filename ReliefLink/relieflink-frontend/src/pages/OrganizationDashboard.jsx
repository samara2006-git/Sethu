import { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { organizationService } from '../services/organizationService.js';
import { resourceService } from '../services/resourceService.js';
import { allocationService } from '../services/allocationService.js';

export default function OrganizationDashboard() {
  const [section, setSection] = useState('inventory');
  const [profile, setProfile] = useState(null);
  const [offers, setOffers] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resourceCategory, setResourceCategory] = useState('CONSUMABLE');
  const [resourceType, setResourceType] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('Units');
  const [totalQuantity, setTotalQuantity] = useState('');
  const [initialAvailableQty, setInitialAvailableQty] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [storageLocation, setStorageLocation] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [vehicleCapacity, setVehicleCapacity] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [remarks, setRemarks] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [editQty, setEditQty] = useState({});
  const [editLocation, setEditLocation] = useState({});
  const [editRemarks, setEditRemarks] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prof, offerList, allocList] = await Promise.all([
        organizationService.getProfile(),
        resourceService.getAll(),
        allocationService.getAll(),
      ]);
      setProfile(prof);
      setOffers(offerList);
      setAllocations(allocList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCategoryChange = (cat) => {
    setResourceCategory(cat);
    if (cat === 'FOOD_PACKETS') { setResourceType('Food Packets'); setUnit('Packets'); }
    else if (cat === 'RESCUE_VEHICLE') { setResourceType('Rescue Vehicles'); setUnit('Vehicles'); setExpiryDate(''); }
    else { if (resourceType === 'Food Packets' || resourceType === 'Rescue Vehicles') setResourceType(''); setUnit('Units'); }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const total = Number(totalQuantity);
      const avail = initialAvailableQty.trim() !== '' ? Number(initialAvailableQty) : total;
      await resourceService.create({
        resourceCategory,
        resourceType,
        description,
        unit,
        totalQuantity: total,
        availableQuantity: avail,
        expiryDate: resourceCategory === 'RESCUE_VEHICLE' ? null : (expiryDate || null),
        storageLocation: resourceCategory === 'RESCUE_VEHICLE' ? null : (storageLocation.trim() || null),
        vehicleType: resourceCategory === 'RESCUE_VEHICLE' ? (vehicleType.trim() || null) : null,
        vehicleCapacity: resourceCategory === 'RESCUE_VEHICLE' ? (vehicleCapacity.trim() || null) : null,
        currentLocation: resourceCategory === 'RESCUE_VEHICLE' ? (currentLocation.trim() || null) : null,
        remarks: remarks.trim() || null,
      });
      setResourceCategory('CONSUMABLE'); setResourceType(''); setDescription(''); setUnit('Units');
      setTotalQuantity(''); setInitialAvailableQty(''); setExpiryDate(''); setStorageLocation('');
      setVehicleType(''); setVehicleCapacity(''); setCurrentLocation(''); setRemarks('');
      setMessage('Resource offer published.');
      await loadData();
      setSection('inventory');
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not publish offer.');
    }
  };

  const handleUpdateStock = async (offer) => {
    const qtyRaw = editQty[offer.offerId];
    const hasQty = qtyRaw !== undefined && qtyRaw !== '';
    const val = hasQty ? Number(qtyRaw) : offer.availableQuantity;
    if (Number.isNaN(val) || val < 0) return;
    const payload = { availableQuantity: val };
    const locVal = editLocation[offer.offerId];
    if (offer.resourceCategory === 'RESCUE_VEHICLE' && locVal !== undefined) payload.currentLocation = locVal.trim();
    else if (offer.resourceCategory !== 'RESCUE_VEHICLE' && locVal !== undefined) payload.storageLocation = locVal.trim();
    if (editRemarks[offer.offerId] !== undefined) payload.remarks = editRemarks[offer.offerId].trim();
    setError(''); setMessage('');
    try {
      await resourceService.update(offer.offerId, payload);
      setMessage(`Updated ${offer.resourceType} (#${offer.offerId}).`);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update resource offer.');
    }
  };

  const isApproved = profile?.verificationStatus === 'APPROVED';
  const filteredOffers = categoryFilter === 'ALL' ? offers : offers.filter((o) => (o.resourceCategory || 'CONSUMABLE') === categoryFilter);

  return (
    <DashboardLayout
      roleLabel="Partner Organization"
      pageTitle={profile?.organizationName || 'Organization Workspace'}
      sections={[
        { id: 'inventory', label: 'Resource Offers' },
        { id: 'publish', label: 'Publish Resource Offer' },
        { id: 'history', label: 'Allocation History' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
    >
      {profile && !isApproved && (
        <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]">
          Verification Status: <strong>{profile.verificationStatus}</strong>. Only Admin-approved organizations can publish resource offers.
        </div>
      )}
      {message && <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{message}</div>}
      {error && <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>}

      {section === 'inventory' && (
        <div className="space-y-4">
          <div className="rl-card p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">Manage standard consumables, Food Packets, and Rescue Vehicles.</p>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md">
              <option value="ALL">All Categories</option>
              <option value="CONSUMABLE">Standard Consumables</option>
              <option value="FOOD_PACKETS">Food Packets</option>
              <option value="RESCUE_VEHICLE">Rescue Vehicles</option>
            </select>
          </div>
          <DataTable
            columns={[
              { key: 'id', header: 'Offer', render: (o) => <span className="font-mono-num text-xs">#{o.offerId}</span> },
              {
                key: 'type',
                header: 'Resource & Details',
                render: (o) => {
                  const isVeh = o.resourceCategory === 'RESCUE_VEHICLE';
                  return (
                    <div className="space-y-0.5 max-w-xs">
                      <p className="font-medium">{o.resourceType}{isVeh && o.vehicleType ? ` — ${o.vehicleType}` : ''}</p>
                      <p className="text-xs text-slate-500">{o.description || 'Standard relief batch'}</p>
                      {isVeh && <p className="text-[11px] text-slate-600">{o.vehicleCapacity ? `Cap: ${o.vehicleCapacity}` : ''}{o.vehicleCapacity && o.currentLocation ? ' · ' : ''}{o.currentLocation ? `Loc: ${o.currentLocation}` : ''}</p>}
                      {isVeh && Array.isArray(o.vehicles) && o.vehicles.length > 0 && <p className="text-[11px] font-mono-num text-slate-500">Units: {o.vehicles.map((v) => `${v.vehicleCode} (${v.availabilityStatus})`).join(', ')}</p>}
                      {!isVeh && o.storageLocation && <p className="text-[11px] text-slate-600">Storage: {o.storageLocation}</p>}
                      {o.remarks && <p className="text-[11px] text-slate-500 italic">{o.remarks}</p>}
                    </div>
                  );
                },
              },
              { key: 'tot', header: 'Total', align: 'right', render: (o) => <span className="font-mono-num">{o.totalQuantity} {o.unit}</span> },
              {
                key: 'avail',
                header: 'Available',
                align: 'right',
                render: (o) => (
                  <div className="font-mono-num">
                    <p>{o.availableQuantity} {o.unit}</p>
                    {o.resourceCategory === 'RESCUE_VEHICLE' && (o.reservedCount ?? 0) > 0 && <p className="text-[11px] text-[#92400E]">{o.reservedCount} reserved</p>}
                  </div>
                ),
              },
              { key: 'exp', header: 'Expiry / Location', render: (o) => o.resourceCategory === 'RESCUE_VEHICLE' ? <span className="text-xs">{o.currentLocation || '—'}</span> : <span className="font-mono-num text-xs">{o.expiryDate || '—'}</span> },
              { key: 'status', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
              {
                key: 'upd',
                header: 'Update Offer',
                render: (o) => {
                  const isVeh = o.resourceCategory === 'RESCUE_VEHICLE';
                  return (
                    <div className="space-y-1.5 min-w-[180px]">
                      <div className="flex gap-2">
                        <input type="number" className="w-20 px-2 py-1 text-xs border border-slate-200 rounded" placeholder={String(o.availableQuantity)} onChange={(e) => setEditQty({ ...editQty, [o.offerId]: e.target.value })} />
                        <button onClick={() => handleUpdateStock(o)} className="px-2 py-1 text-xs bg-[#EFF6FF] text-[#1B365D] rounded">Save</button>
                      </div>
                      {(isVeh || o.resourceCategory === 'FOOD_PACKETS') && (
                        <>
                          <input type="text" className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded" placeholder={isVeh ? (o.currentLocation || 'Current location') : (o.storageLocation || 'Storage location')} onChange={(e) => setEditLocation({ ...editLocation, [o.offerId]: e.target.value })} />
                          <input type="text" className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded" placeholder={o.remarks || 'Remarks'} onChange={(e) => setEditRemarks({ ...editRemarks, [o.offerId]: e.target.value })} />
                        </>
                      )}
                    </div>
                  );
                },
              },
            ]}
            data={filteredOffers}
            rowKey={(o) => o.offerId}
            loading={loading}
          />
        </div>
      )}

      {section === 'publish' && (
        <form onSubmit={handlePublish} className="rl-card p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-base font-semibold">Publish Resource Offer</h2>
          <select value={resourceCategory} onChange={(e) => handleCategoryChange(e.target.value)} className="rl-input">
            <option value="CONSUMABLE">Standard Consumable</option>
            <option value="FOOD_PACKETS">Food Packets</option>
            <option value="RESCUE_VEHICLE">Rescue Vehicles</option>
          </select>
          <div className="grid sm:grid-cols-2 gap-4">
            <input type="text" required placeholder="Resource Type" value={resourceType} onChange={(e) => setResourceType(e.target.value)} className="rl-input" />
            <input type="text" required placeholder="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} className="rl-input" />
            {resourceCategory === 'RESCUE_VEHICLE' && (
              <>
                <input type="text" required list="vehicle-type-suggestions" placeholder="Vehicle Type (Ambulance, Rescue Van, Boat, Truck)" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="rl-input" />
                <datalist id="vehicle-type-suggestions">
                  <option value="Ambulance" />
                  <option value="Rescue Van" />
                  <option value="Boat" />
                  <option value="Truck" />
                </datalist>
                <input type="text" required placeholder="Vehicle Capacity" value={vehicleCapacity} onChange={(e) => setVehicleCapacity(e.target.value)} className="rl-input" />
              </>
            )}
            <input type="number" min={1} required placeholder={resourceCategory === 'RESCUE_VEHICLE' ? 'Total Vehicles' : 'Total Quantity'} value={totalQuantity} onChange={(e) => setTotalQuantity(e.target.value)} className="rl-input" />
            <input type="number" min={0} placeholder={resourceCategory === 'RESCUE_VEHICLE' ? 'Available Vehicles (optional)' : 'Available Qty (optional)'} value={initialAvailableQty} onChange={(e) => setInitialAvailableQty(e.target.value)} className="rl-input" />
            {resourceCategory !== 'RESCUE_VEHICLE' ? (
              <>
                <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="rl-input" />
                <input type="text" required={resourceCategory === 'FOOD_PACKETS'} placeholder="Storage Location" value={storageLocation} onChange={(e) => setStorageLocation(e.target.value)} className="rl-input" />
              </>
            ) : (
              <input type="text" required placeholder="Current Location" value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value)} className="rl-input sm:col-span-2" />
            )}
          </div>
          <textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="rl-input" />
          <input type="text" placeholder="Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="rl-input" />
          <button type="submit" disabled={!isApproved} className="px-5 py-2 text-sm font-medium text-white bg-[#1B365D] rounded-md disabled:opacity-50">Publish Offer</button>
        </form>
      )}

      {section === 'history' && (
        <DataTable
          columns={[
            { key: 'id', header: 'Allocation', render: (a) => <span className="font-mono-num text-xs">#{a.allocationId}</span> },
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
      )}
    </DashboardLayout>
  );
}
