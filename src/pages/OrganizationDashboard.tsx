import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/Sidebar';
import DataTable, { Column } from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import SimpleBarChart from '../components/SimpleBarChart';
import { organizationService } from '../services/organizationService';
import { resourceService } from '../services/resourceService';
import { allocationService } from '../services/allocationService';

interface RescueVehicleUnit {
  vehicleId: number;
  vehicleCode: string;
  vehicleType: string;
  capacity: string | null;
  currentLocation: string | null;
  availabilityStatus: string;
  activeAllocationId: number | null;
}

interface OfferRow {
  offerId: number;
  resourceType: string;
  resourceCategory?: string;
  description: string;
  unit: string;
  totalQuantity: number;
  availableQuantity: number;
  reservedCount?: number;
  expiryDate: string | null;
  storageLocation?: string | null;
  vehicleType?: string | null;
  vehicleCapacity?: string | null;
  currentLocation?: string | null;
  remarks?: string | null;
  vehicles?: RescueVehicleUnit[];
  status: string;
}

interface AllocationRow {
  allocationId: number;
  needId: number;
  resourceType: string;
  resourceCategory?: string;
  allocatedQuantity: number;
  allocatedRegion: string;
  allocationDate: string;
  status: string;
  vehicleType?: string | null;
  vehicleCapacity?: string | null;
  reservedVehicleCodes?: string[];
  vehiclesReturned?: boolean;
  returnedAt?: string | null;
  vehicleReturnStatus?: string | null;
}

export default function OrganizationDashboard() {
  const [section, setSection] = useState('inventory');
  const [profile, setProfile] = useState<any>(null);
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // New resource offer form
  const [resourceCategory, setResourceCategory] = useState<'CONSUMABLE' | 'FOOD_PACKETS' | 'RESCUE_VEHICLE'>('CONSUMABLE');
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

  // Inline offer edits
  const [editQty, setEditQty] = useState<Record<number, string>>({});
  const [editLocation, setEditLocation] = useState<Record<number, string>>({});
  const [editRemarks, setEditRemarks] = useState<Record<number, string>>({});

  // Profile edit
  const [address, setAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prof, offerList, allocList] = await Promise.all([
        organizationService.getProfile(),
        resourceService.getAll(),
        allocationService.getAll(),
      ]);
      setProfile(prof);
      setAddress(prof.address || '');
      setContactPerson(prof.contactPerson || '');
      setPhone(prof.phone || '');
      setOffers(offerList);
      setAllocations(allocList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCategoryChange = (cat: 'CONSUMABLE' | 'FOOD_PACKETS' | 'RESCUE_VEHICLE') => {
    setResourceCategory(cat);
    if (cat === 'FOOD_PACKETS') {
      setResourceType('Food Packets');
      setUnit('Packets');
    } else if (cat === 'RESCUE_VEHICLE') {
      setResourceType('Rescue Vehicles');
      setUnit('Vehicles');
      setExpiryDate('');
    } else {
      if (resourceType === 'Food Packets' || resourceType === 'Rescue Vehicles') {
        setResourceType('');
      }
      setUnit('Units');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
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
      setResourceCategory('CONSUMABLE');
      setResourceType('');
      setDescription('');
      setUnit('Units');
      setTotalQuantity('');
      setInitialAvailableQty('');
      setExpiryDate('');
      setStorageLocation('');
      setVehicleType('');
      setVehicleCapacity('');
      setCurrentLocation('');
      setRemarks('');
      setMessage('Resource offer published and visible to coordination teams.');
      await loadData();
      setSection('inventory');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not publish resource offer.');
    }
  };

  const handleUpdateStock = async (offer: OfferRow) => {
    const qtyRaw = editQty[offer.offerId];
    const hasQty = qtyRaw !== undefined && qtyRaw !== '';
    const val = hasQty ? Number(qtyRaw) : offer.availableQuantity;
    if (Number.isNaN(val) || val < 0) return;

    const payload: Record<string, any> = { availableQuantity: val };
    const locVal = editLocation[offer.offerId];
    if (offer.resourceCategory === 'RESCUE_VEHICLE' && locVal !== undefined) {
      payload.currentLocation = locVal.trim();
    } else if (offer.resourceCategory !== 'RESCUE_VEHICLE' && locVal !== undefined) {
      payload.storageLocation = locVal.trim();
    }
    const remVal = editRemarks[offer.offerId];
    if (remVal !== undefined) {
      payload.remarks = remVal.trim();
    }

    setError('');
    setMessage('');
    try {
      await resourceService.update(offer.offerId, payload);
      setMessage(`Updated ${offer.resourceType} (#${offer.offerId}).`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update resource offer.');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await organizationService.updateProfile({ address, contactPerson, phone });
      setMessage('Organization profile updated.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not update profile.');
    }
  };

  const totalStock = offers.reduce((s, o) => s + o.totalQuantity, 0);
  const availableStock = offers.filter((o) => o.status !== 'EXPIRED').reduce((s, o) => s + o.availableQuantity, 0);
  const allocatedStock = offers.reduce((s, o) => s + (o.totalQuantity - o.availableQuantity), 0);
  const expiredCount = offers.filter((o) => o.status === 'EXPIRED').length;
  const isApproved = profile?.verificationStatus === 'APPROVED';

  const filteredOffers =
    categoryFilter === 'ALL'
      ? offers
      : offers.filter((o) => (o.resourceCategory || 'CONSUMABLE') === categoryFilter);

  const offerColumns: Column<OfferRow>[] = [
    { key: 'id', header: 'Offer ID', render: (o) => <span className="font-mono-num text-xs">#{o.offerId}</span> },
    {
      key: 'type',
      header: 'Resource & Details',
      render: (o) => {
        const isVehicle = o.resourceCategory === 'RESCUE_VEHICLE';
        const isFood = o.resourceCategory === 'FOOD_PACKETS';
        return (
          <div className="space-y-0.5 max-w-xs">
            <p className="font-medium text-slate-900">
              {o.resourceType}
              {isVehicle && o.vehicleType ? ` — ${o.vehicleType}` : ''}
            </p>
            <p className="text-xs text-slate-500">{o.description || 'Standard relief batch'}</p>
            {isVehicle && (
              <p className="text-[11px] text-slate-600">
                {o.vehicleCapacity ? `Capacity: ${o.vehicleCapacity}` : ''}
                {o.vehicleCapacity && o.currentLocation ? ' · ' : ''}
                {o.currentLocation ? `Location: ${o.currentLocation}` : ''}
              </p>
            )}
            {isVehicle && o.vehicles && o.vehicles.length > 0 && (
              <p className="text-[11px] font-mono-num text-slate-500">
                Units: {o.vehicles.map((v) => `${v.vehicleCode} (${v.availabilityStatus})`).join(', ')}
              </p>
            )}
            {!isVehicle && o.storageLocation && (
              <p className="text-[11px] text-slate-600">
                Storage: {o.storageLocation}
              </p>
            )}
            {isFood && !o.storageLocation && (
              <p className="text-[11px] text-slate-400">Food Packets batch</p>
            )}
            {o.remarks && (
              <p className="text-[11px] text-slate-500 italic">{o.remarks}</p>
            )}
          </div>
        );
      },
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (o) => <span className="font-mono-num">{o.totalQuantity} {o.unit}</span>,
    },
    {
      key: 'avail',
      header: 'Available',
      align: 'right',
      render: (o) => (
        <div className="font-mono-num">
          <p className="font-medium text-[#1B365D]">{o.availableQuantity} {o.unit}</p>
          {o.resourceCategory === 'RESCUE_VEHICLE' && (o.reservedCount ?? 0) > 0 && (
            <p className="text-[11px] text-[#92400E]">{o.reservedCount} reserved</p>
          )}
        </div>
      ),
    },
    {
      key: 'expiry',
      header: 'Expiry / Location',
      render: (o) =>
        o.resourceCategory === 'RESCUE_VEHICLE' ? (
          <span className="text-xs text-slate-700">{o.currentLocation || '—'}</span>
        ) : (
          <span className="font-mono-num text-xs">{o.expiryDate || 'No expiry'}</span>
        ),
    },
    { key: 'status', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
    {
      key: 'update',
      header: 'Update Offer',
      render: (o) => {
        const isVehicle = o.resourceCategory === 'RESCUE_VEHICLE';
        return (
          <div className="space-y-1.5 min-w-[190px]">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={o.totalQuantity}
                placeholder={String(o.availableQuantity)}
                value={editQty[o.offerId] ?? ''}
                onChange={(e) => setEditQty({ ...editQty, [o.offerId]: e.target.value })}
                className="w-20 px-2 py-1 text-xs font-mono-num border border-slate-200 rounded"
              />
              <button
                onClick={() => handleUpdateStock(o)}
                className="px-2.5 py-1 text-xs font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded hover:bg-[#DBEAFE]"
              >
                Save
              </button>
            </div>
            {(isVehicle || o.resourceCategory === 'FOOD_PACKETS') && (
              <input
                type="text"
                placeholder={isVehicle ? (o.currentLocation || 'Current location') : (o.storageLocation || 'Storage location')}
                value={editLocation[o.offerId] ?? ''}
                onChange={(e) => setEditLocation({ ...editLocation, [o.offerId]: e.target.value })}
                className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded"
              />
            )}
            {(isVehicle || o.resourceCategory === 'FOOD_PACKETS') && (
              <input
                type="text"
                placeholder={o.remarks || 'Remarks'}
                value={editRemarks[o.offerId] ?? ''}
                onChange={(e) => setEditRemarks({ ...editRemarks, [o.offerId]: e.target.value })}
                className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded"
              />
            )}
          </div>
        );
      },
    },
  ];

  const allocColumns: Column<AllocationRow>[] = [
    { key: 'id', header: 'Allocation', render: (a) => <span className="font-mono-num text-xs">#{a.allocationId}</span> },
    { key: 'need', header: 'Aid Need', render: (a) => <span className="font-mono-num text-xs">Need #{a.needId}</span> },
    {
      key: 'res',
      header: 'Resource / Vehicle',
      render: (a) => (
        <div>
          <p className="text-slate-900">
            {a.resourceType}
            {a.vehicleType ? ` — ${a.vehicleType}` : ''}
          </p>
          {a.reservedVehicleCodes && a.reservedVehicleCodes.length > 0 && (
            <p className="text-[11px] font-mono-num text-slate-500">
              Units: {a.reservedVehicleCodes.join(', ')}
            </p>
          )}
        </div>
      ),
    },
    { key: 'qty', header: 'Allocated Qty', align: 'right', render: (a) => <span className="font-mono-num">{a.allocatedQuantity}</span> },
    { key: 'region', header: 'Destination Region', render: (a) => a.allocatedRegion },
    {
      key: 'status',
      header: 'Dispatch State',
      render: (a) => (
        <div className="space-y-1">
          <StatusBadge status={a.status} />
          {a.resourceCategory === 'RESCUE_VEHICLE' && a.vehicleReturnStatus && a.vehicleReturnStatus !== 'NOT_APPLICABLE' && (
            <div><StatusBadge status={a.vehicleReturnStatus} /></div>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      roleLabel="Partner Organization"
      pageTitle={profile?.organizationName || 'Organization Workspace'}
      sections={[
        { id: 'inventory', label: 'Resource Offers' },
        { id: 'publish', label: 'Publish Resource Offer' },
        { id: 'history', label: 'Allocation History' },
        { id: 'profile', label: 'Organization Profile' },
      ]}
      activeSection={section}
      onSelectSection={setSection}
      primaryAction={
        isApproved ? (
          <button
            onClick={() => setSection('publish')}
            className="px-4 py-2 text-xs font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847]"
          >
            Add Resource Offer
          </button>
        ) : undefined
      }
    >
      {/* Approval Banner */}
      {profile && !isApproved && (
        <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]">
          Admin Verification Status: <strong>{profile.verificationStatus}</strong>. Only Admin-approved organizations
          can publish new resource offers. {profile.verificationRemarks}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Total Published Stock</p>
          <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums mt-1">{totalStock}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Available Stock</p>
          <p className="font-display text-2xl font-semibold text-[#1E7A56] tabular-nums mt-1">{availableStock}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Allocated Stock</p>
          <p className="font-display text-2xl font-semibold text-[#3B6998] tabular-nums mt-1">{allocatedStock}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs text-slate-500">Expired Offers</p>
          <p className="font-display text-2xl font-semibold text-[#991B1B] tabular-nums mt-1">{expiredCount}</p>
        </div>
      </div>

      {message && (
        <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#1E7A56]">{message}</div>
      )}
      {error && (
        <div className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">{error}</div>
      )}

      {section === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Manage consumable supplies, Food Packets, and Rescue Vehicles from a unified inventory.
            </p>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            >
              <option value="ALL">All Resource Categories</option>
              <option value="CONSUMABLE">Standard Consumables</option>
              <option value="FOOD_PACKETS">Food Packets</option>
              <option value="RESCUE_VEHICLE">Rescue Vehicles</option>
            </select>
          </div>
          <DataTable
            columns={offerColumns}
            data={filteredOffers}
            rowKey={(o) => o.offerId}
            loading={loading}
            emptyMessage="No resource offers published for this category yet."
          />
          {filteredOffers.length > 0 && (
            <SimpleBarChart
              title="Available Stock by Resource Offer"
              subtitle="Remaining units eligible for central allocation or reservation"
              items={filteredOffers
                .filter((o) => o.status !== 'EXPIRED')
                .map((o) => ({
                  label: `${o.resourceType}${o.vehicleType ? ` - ${o.vehicleType}` : ''} (#${o.offerId})`,
                  value: o.availableQuantity,
                  max: o.totalQuantity,
                  tone: o.availableQuantity > 0 ? 'green' : 'navy',
                }))}
            />
          )}
        </div>
      )}

      {section === 'publish' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-2xl">
          <h2 className="font-display text-base font-semibold text-slate-900">Publish New Resource Offer</h2>
          <p className="text-xs text-slate-500 mt-1">
            Published inventory becomes visible to Field Coordinators and Main Command immediately.
          </p>
          <form onSubmit={handlePublish} className="mt-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Resource Category</label>
                <select
                  value={resourceCategory}
                  onChange={(e) => handleCategoryChange(e.target.value as 'CONSUMABLE' | 'FOOD_PACKETS' | 'RESCUE_VEHICLE')}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                >
                  <option value="CONSUMABLE">Standard Consumable (Water, Medical Kits, Tablets)</option>
                  <option value="FOOD_PACKETS">Food Packets</option>
                  <option value="RESCUE_VEHICLE">Rescue Vehicles</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Resource Type</label>
                <input
                  type="text"
                  required
                  placeholder={
                    resourceCategory === 'FOOD_PACKETS'
                      ? 'Food Packets'
                      : resourceCategory === 'RESCUE_VEHICLE'
                      ? 'Rescue Vehicles'
                      : 'e.g. Drinking Water, Medical Kits'
                  }
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Unit of Measure</label>
                <input
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>

              {resourceCategory === 'RESCUE_VEHICLE' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Vehicle Type</label>
                    <input
                      type="text"
                      required
                      list="vehicle-type-suggestions"
                      placeholder="Ambulance, Rescue Van, Boat, Truck"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                    <datalist id="vehicle-type-suggestions">
                      <option value="Ambulance" />
                      <option value="Rescue Van" />
                      <option value="Boat" />
                      <option value="Truck" />
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Vehicle Capacity</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 10 passengers / 2 stretchers"
                      value={vehicleCapacity}
                      onChange={(e) => setVehicleCapacity(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {resourceCategory === 'RESCUE_VEHICLE' ? 'Total Number of Vehicles' : 'Total Quantity'}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={totalQuantity}
                  onChange={(e) => setTotalQuantity(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {resourceCategory === 'RESCUE_VEHICLE' ? 'Available Vehicles (optional)' : 'Available Quantity (optional)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={totalQuantity ? Number(totalQuantity) : undefined}
                  placeholder="Defaults to total"
                  value={initialAvailableQty}
                  onChange={(e) => setInitialAvailableQty(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                />
              </div>

              {resourceCategory !== 'RESCUE_VEHICLE' ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Expiry Date {resourceCategory === 'FOOD_PACKETS' ? '(Recommended)' : ''}
                    </label>
                    <input
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Storage Location</label>
                    <input
                      type="text"
                      required={resourceCategory === 'FOOD_PACKETS'}
                      placeholder="e.g. Central Depot - Bay B"
                      value={storageLocation}
                      onChange={(e) => setStorageLocation(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                    />
                  </div>
                </>
              ) : (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Current Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Harbor Warehouse Bay 1"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Batch / Vehicle Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  resourceCategory === 'RESCUE_VEHICLE'
                    ? 'Equipment onboard, traction capability, or mission suitability'
                    : 'Packaging, dietary details, or handling instructions'
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Remarks</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder={
                  resourceCategory === 'RESCUE_VEHICLE'
                    ? 'e.g. Fueled and crew-ready'
                    : 'e.g. Store dry below 30C'
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1B365D]"
              />
            </div>
            <button
              type="submit"
              disabled={!isApproved}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] disabled:opacity-50"
            >
              Publish Offer
            </button>
          </form>
        </div>
      )}

      {section === 'history' && (
        <DataTable
          columns={allocColumns}
          data={allocations}
          rowKey={(a) => a.allocationId}
          loading={loading}
          emptyMessage="None of your stock has been allocated yet."
        />
      )}

      {section === 'profile' && profile && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">{profile.organizationName}</h2>
              <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                {profile.registrationNumber} · {profile.organizationType}
              </p>
            </div>
            <StatusBadge status={profile.verificationStatus} />
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Contact Person</label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Registered Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847]"
            >
              Update Profile
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
