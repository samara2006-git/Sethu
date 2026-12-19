import type { AxiosRequestConfig } from 'axios';

export type UserRole =
  | 'ADMIN'
  | 'ORGANIZATION'
  | 'MAIN_COORDINATOR'
  | 'FIELD_COORDINATOR'
  | 'VOLUNTEER'
  | 'COMMUNITY_USER';

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ResourceStatus = 'AVAILABLE' | 'PARTIALLY_ALLOCATED' | 'FULLY_ALLOCATED' | 'PARTIALLY_RESERVED' | 'RESERVED' | 'EXPIRED';
export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type RequestStatus = 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'VERIFIED_AND_ESCALATED' | 'ESCALATED' | 'APPROVED' | 'REJECTED';
export type EscalationStatus = 'NONE' | 'ESCALATED' | 'APPROVED' | 'REJECTED';
export type AidNeedStatus = 'PENDING' | 'APPROVED' | 'PARTIALLY_ALLOCATED' | 'FULLY_ALLOCATED' | 'REJECTED';
export type AllocationStatus = 'PENDING' | 'CONFIRMED' | 'DISPATCHED' | 'COMPLETED' | 'CANCELLED';
export type DispatchStatus = 'ASSIGNED' | 'ACCEPTED' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'COMPLETED' | 'FAILED';
export type VehicleAvailabilityStatus = 'AVAILABLE' | 'RESERVED' | 'ON_MISSION' | 'MAINTENANCE';
export type VehicleReturnStatus = 'NOT_APPLICABLE' | 'RESERVED' | 'DEPLOYED' | 'RETURNED';
export type ResourceCategory = 'CONSUMABLE' | 'FOOD_PACKETS' | 'RESCUE_VEHICLE';

export interface UserSession {
  token: string | null;
  userId: number;
  fullName: string;
  email: string;
  role: UserRole;
  area: string;
  emailVerified: boolean;
  verificationStatus?: VerificationStatus;
  assignedCoordinatorId?: number;
  assignedCoordinatorName?: string;
}

interface InternalUser {
  userId: number;
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  area: string;
  emailVerified: boolean;
  verificationToken: string | null;
  assignedCoordinatorId: number | null;
  createdAt: string;
}

interface InternalFieldCoord {
  coordinatorId: number;
  userId: number;
  mainCoordinatorId: number;
  assignedArea: string;
  officeLocation: string;
  active: boolean;
}

interface InternalOrg {
  organizationId: number;
  userId: number;
  organizationName: string;
  registrationNumber: string;
  organizationType: string;
  address: string;
  contactPerson: string;
  verificationStatus: VerificationStatus;
  verificationRemarks: string | null;
  verifiedAt: string | null;
}

interface InternalOffer {
  offerId: number;
  organizationId: number;
  resourceType: string;
  resourceCategory: ResourceCategory;
  description: string;
  unit: string;
  totalQuantity: number;
  availableQuantity: number;
  expiryDate: string | null;
  storageLocation: string | null;
  vehicleType: string | null;
  vehicleCapacity: string | null;
  currentLocation: string | null;
  remarks: string | null;
}

interface InternalRescueVehicle {
  vehicleId: number;
  offerId: number;
  vehicleCode: string;
  vehicleType: string;
  capacity: string | null;
  currentLocation: string | null;
  availabilityStatus: VehicleAvailabilityStatus;
  activeAllocationId: number | null;
  remarks: string | null;
}

interface InternalRequest {
  requestId: number;
  userId: number;
  assignedCoordinatorId: number;
  aidNeedId: number | null;
  resourceType: string;
  requiredQuantity: number;
  affectedPeople: number;
  location: string;
  urgency: UrgencyLevel;
  severity: string;
  description: string;
  submissionDate: string;
  status: RequestStatus;
  escalationStatus: EscalationStatus;
  verifiedAt: string | null;
  escalatedAt: string | null;
  rejectionReason: string | null;
  fieldNotes: string | null;
  duplicateWarning: boolean;
  potentialDuplicateOfId: number | null;
}

interface InternalAidNeed {
  needId: number;
  mainCoordinatorId: number;
  fieldCoordinatorId: number;
  sourceRequestId: number | null;
  needDescription: string;
  resourceType: string;
  location: string;
  urgency: UrgencyLevel;
  priorityLevel: UrgencyLevel;
  priorityScore: number;
  affectedPeople: number;
  totalQuantityRequired: number;
  allocatedQuantity: number;
  approvalStatus: AidNeedStatus;
  coordinatorRemarks: string | null;
  approvalDate: string | null;
}

interface InternalAllocation {
  allocationId: number;
  needId: number;
  offerId: number;
  mainCoordinatorId: number;
  allocatedQuantity: number;
  allocatedRegion: string;
  vehicleType: string | null;
  vehicleCapacity: string | null;
  reservedVehicleIds: number[];
  vehiclesReturned: boolean;
  returnedAt: string | null;
  allocationDate: string;
  status: AllocationStatus;
  remarks: string | null;
}

interface InternalVolunteer {
  volunteerId: number;
  userId: number;
  skills: string;
  availabilityStatus: string;
  assignedArea: string;
  vehicleType: string;
  emergencyContact: string;
}

interface InternalDispatchTask {
  taskId: number;
  allocationId: number;
  volunteerId: number;
  deliveryLocation: string;
  assignedQuantity: number;
  status: DispatchStatus;
  vehicleType: string | null;
  vehicleCapacity: string | null;
  operatorName: string | null;
  vehicleReturnStatus: VehicleReturnStatus;
  returnedAt: string | null;
  priority: UrgencyLevel;
  dueDate: string;
  assignedAt: string;
  updatedAt: string;
  notes: string | null;
}

interface InternalAck {
  acknowledgementId: number;
  taskId: number;
  acknowledgedAt: string;
  recipientName: string;
  completionStatus: string;
  deliveredQuantity: number | null;
  vehicleReturned: boolean | null;
  vehicleReturnStatus: string | null;
  remarks: string | null;
  confirmedByCoordinator: boolean;
}

const daysFromNow = (offset: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const hoursAgo = (offset: number): string => {
  const d = new Date();
  d.setHours(d.getHours() - offset);
  return d.toISOString();
};

const store = {
  users: [
    { userId: 1, fullName: 'Dr. Meera Krishnan', email: 'admin@relieflink.org', password: 'Relief@2026', phone: '+1-555-0100', role: 'ADMIN', area: 'Central HQ', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(120) },
    { userId: 2, fullName: 'Arjun Sen', email: 'main.coord@relieflink.org', password: 'Relief@2026', phone: '+1-555-0101', role: 'MAIN_COORDINATOR', area: 'Regional Command', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(120) },
    { userId: 3, fullName: 'Priya Nair', email: 'field.north@relieflink.org', password: 'Relief@2026', phone: '+1-555-0102', role: 'FIELD_COORDINATOR', area: 'North River Basin', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(110) },
    { userId: 4, fullName: 'David Morales', email: 'field.east@relieflink.org', password: 'Relief@2026', phone: '+1-555-0103', role: 'FIELD_COORDINATOR', area: 'East Valley District', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(110) },
    { userId: 5, fullName: 'Hannah Brooks', email: 'field.south@relieflink.org', password: 'Relief@2026', phone: '+1-555-0104', role: 'FIELD_COORDINATOR', area: 'South Valley District', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(110) },
    { userId: 6, fullName: 'Clara Vance', email: 'mercymed@relieflink.org', password: 'Relief@2026', phone: '+1-555-0201', role: 'ORGANIZATION', area: 'Central Depot', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(96) },
    { userId: 7, fullName: 'Samuel Okafor', email: 'aquaaid@relieflink.org', password: 'Relief@2026', phone: '+1-555-0202', role: 'ORGANIZATION', area: 'Harbor Warehouse', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(96) },
    { userId: 8, fullName: 'Nadia Patel', email: 'civicshelter@relieflink.org', password: 'Relief@2026', phone: '+1-555-0203', role: 'ORGANIZATION', area: 'West Logistics Park', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(40) },
    { userId: 9, fullName: 'Lucas Meyer', email: 'volunteer.lucas@relieflink.org', password: 'Relief@2026', phone: '+1-555-0301', role: 'VOLUNTEER', area: 'North River Basin', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(80) },
    { userId: 10, fullName: 'Sana Al-Mansoor', email: 'volunteer.sana@relieflink.org', password: 'Relief@2026', phone: '+1-555-0302', role: 'VOLUNTEER', area: 'East Valley District', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(80) },
    { userId: 11, fullName: 'Elena Rostova', email: 'community.elena@relieflink.org', password: 'Relief@2026', phone: '+1-555-0401', role: 'COMMUNITY_USER', area: 'North River Basin', emailVerified: true, verificationToken: null, assignedCoordinatorId: 1, createdAt: hoursAgo(60) },
    { userId: 12, fullName: 'Rohan Verma', email: 'community.rohan@relieflink.org', password: 'Relief@2026', phone: '+1-555-0402', role: 'COMMUNITY_USER', area: 'East Valley District', emailVerified: true, verificationToken: null, assignedCoordinatorId: 2, createdAt: hoursAgo(60) },
    { userId: 13, fullName: 'Grace Lin', email: 'community.grace@relieflink.org', password: 'Relief@2026', phone: '+1-555-0403', role: 'COMMUNITY_USER', area: 'South Valley District', emailVerified: true, verificationToken: null, assignedCoordinatorId: 3, createdAt: hoursAgo(48) },
    { userId: 14, fullName: 'Marcus Chen', email: 'field.central@relieflink.org', password: 'Relief@2026', phone: '+1-555-0105', role: 'FIELD_COORDINATOR', area: 'Central District', emailVerified: true, verificationToken: null, assignedCoordinatorId: null, createdAt: hoursAgo(110) },
    { userId: 15, fullName: 'Amara Osei', email: 'community.amara@relieflink.org', password: 'Relief@2026', phone: '+1-555-0404', role: 'COMMUNITY_USER', area: 'Central District', emailVerified: true, verificationToken: null, assignedCoordinatorId: 4, createdAt: hoursAgo(42) },
  ] as InternalUser[],
  fieldCoordinators: [
    { coordinatorId: 1, userId: 3, mainCoordinatorId: 1, assignedArea: 'North River Basin', officeLocation: 'North Civic Annex, Sector 4', active: true },
    { coordinatorId: 2, userId: 4, mainCoordinatorId: 1, assignedArea: 'East Valley District', officeLocation: 'East Valley Community Hall', active: true },
    { coordinatorId: 3, userId: 5, mainCoordinatorId: 1, assignedArea: 'South Valley District', officeLocation: 'South Valley Municipal Station', active: true },
    { coordinatorId: 4, userId: 14, mainCoordinatorId: 1, assignedArea: 'Central District', officeLocation: 'Central District Civic Center', active: true },
  ] as InternalFieldCoord[],
  organizations: [
    { organizationId: 1, userId: 6, organizationName: 'MercyMed Humanitarian Supply', registrationNumber: 'NIT-904812-M', organizationType: 'Medical & Trauma NGO', address: '412 Harbor Industrial Way', contactPerson: 'Clara Vance', verificationStatus: 'APPROVED', verificationRemarks: 'Verified against national NGO registry.', verifiedAt: hoursAgo(72) },
    { organizationId: 2, userId: 7, organizationName: 'AquaAid Clean Water Initiative', registrationNumber: 'NIT-773190-W', organizationType: 'WASH & Potable Water NGO', address: '88 Dockside Road', contactPerson: 'Samuel Okafor', verificationStatus: 'APPROVED', verificationRemarks: 'Active municipal water partner verified.', verifiedAt: hoursAgo(70) },
    { organizationId: 3, userId: 8, organizationName: 'CivicShelter Relief Trust', registrationNumber: 'NIT-618204-S', organizationType: 'Temporary Shelter & Bedding', address: '19 West Logistics Park', contactPerson: 'Nadia Patel', verificationStatus: 'PENDING', verificationRemarks: 'Awaiting NIT document cross-check.', verifiedAt: null },
  ] as InternalOrg[],
  offers: [
    { offerId: 1, organizationId: 1, resourceType: 'Medical Kits', resourceCategory: 'CONSUMABLE', description: 'Trauma and first-aid field kits with sterile dressings', unit: 'Kits', totalQuantity: 400, availableQuantity: 320, expiryDate: daysFromNow(180), storageLocation: 'Central Depot - Bay A', vehicleType: null, vehicleCapacity: null, currentLocation: null, remarks: 'Sterile sealed medical batches.' },
    { offerId: 2, organizationId: 1, resourceType: 'Oral Rehydration Packs', resourceCategory: 'CONSUMABLE', description: 'WHO-grade electrolyte sachets (box of 50)', unit: 'Boxes', totalQuantity: 250, availableQuantity: 250, expiryDate: daysFromNow(240), storageLocation: 'Central Depot - Bay A', vehicleType: null, vehicleCapacity: null, currentLocation: null, remarks: 'Ready for dispatch.' },
    { offerId: 3, organizationId: 2, resourceType: 'Drinking Water', resourceCategory: 'CONSUMABLE', description: 'Sealed 20L potable emergency water jerrycans', unit: 'Jerrycans', totalQuantity: 600, availableQuantity: 480, expiryDate: daysFromNow(90), storageLocation: 'Harbor Warehouse - Bay 2', vehicleType: null, vehicleCapacity: null, currentLocation: null, remarks: 'Municipal potable tested.' },
    { offerId: 4, organizationId: 2, resourceType: 'Water Purification Tablets', resourceCategory: 'CONSUMABLE', description: 'Chlorine purification strips for 1000L per pack', unit: 'Packs', totalQuantity: 300, availableQuantity: 300, expiryDate: daysFromNow(365), storageLocation: 'Harbor Warehouse - Bay 3', vehicleType: null, vehicleCapacity: null, currentLocation: null, remarks: 'Long shelf-life strips.' },
    { offerId: 5, organizationId: 1, resourceType: 'Saline Cartons', resourceCategory: 'CONSUMABLE', description: 'Legacy saline cartons past shelf window', unit: 'Cartons', totalQuantity: 50, availableQuantity: 50, expiryDate: daysFromNow(-10), storageLocation: 'Central Depot - Quarantine', vehicleType: null, vehicleCapacity: null, currentLocation: null, remarks: 'Past expiry; excluded from allocation.' },
    { offerId: 6, organizationId: 1, resourceType: 'Food Packets', resourceCategory: 'FOOD_PACKETS', description: 'Ready-to-eat sealed nutrition meal packets (24h family pack)', unit: 'Packets', totalQuantity: 500, availableQuantity: 500, expiryDate: daysFromNow(120), storageLocation: 'Central Depot - Bay B', vehicleType: null, vehicleCapacity: null, currentLocation: null, remarks: 'Store dry below 30C.' },
    { offerId: 7, organizationId: 2, resourceType: 'Rescue Vehicles', resourceCategory: 'RESCUE_VEHICLE', description: 'All-terrain emergency rescue vans for flood evacuation', unit: 'Vehicles', totalQuantity: 3, availableQuantity: 3, expiryDate: null, storageLocation: null, vehicleType: 'Rescue Van', vehicleCapacity: '10 passengers / 2 stretchers', currentLocation: 'Harbor Warehouse Bay 1', remarks: 'Fueled and crew-ready.' },
    { offerId: 8, organizationId: 1, resourceType: 'Rescue Vehicles', resourceCategory: 'RESCUE_VEHICLE', description: 'Equipped ALS emergency ambulances', unit: 'Vehicles', totalQuantity: 2, availableQuantity: 2, expiryDate: null, storageLocation: null, vehicleType: 'Ambulance', vehicleCapacity: '2 patients / ALS gear', currentLocation: 'Central Depot Ambulance Bay', remarks: '24x7 dispatch standby.' },
  ] as InternalOffer[],
  rescueVehicles: [
    { vehicleId: 1, offerId: 7, vehicleCode: 'RV-7-01', vehicleType: 'Rescue Van', capacity: '10 passengers / 2 stretchers', currentLocation: 'Harbor Warehouse Bay 1', availabilityStatus: 'AVAILABLE', activeAllocationId: null, remarks: '4x4 equipped' },
    { vehicleId: 2, offerId: 7, vehicleCode: 'RV-7-02', vehicleType: 'Rescue Van', capacity: '10 passengers / 2 stretchers', currentLocation: 'Harbor Warehouse Bay 1', availabilityStatus: 'AVAILABLE', activeAllocationId: null, remarks: 'Winch & tow hook' },
    { vehicleId: 3, offerId: 7, vehicleCode: 'RV-7-03', vehicleType: 'Rescue Van', capacity: '10 passengers / 2 stretchers', currentLocation: 'Harbor Warehouse Bay 1', availabilityStatus: 'AVAILABLE', activeAllocationId: null, remarks: 'Radio dispatch unit' },
    { vehicleId: 4, offerId: 8, vehicleCode: 'RV-8-01', vehicleType: 'Ambulance', capacity: '2 patients / ALS gear', currentLocation: 'Central Depot Ambulance Bay', availabilityStatus: 'AVAILABLE', activeAllocationId: null, remarks: 'Oxygen & defibrillator' },
    { vehicleId: 5, offerId: 8, vehicleCode: 'RV-8-02', vehicleType: 'Ambulance', capacity: '2 patients / ALS gear', currentLocation: 'Central Depot Ambulance Bay', availabilityStatus: 'AVAILABLE', activeAllocationId: null, remarks: 'Trauma stabilization kit' },
  ] as InternalRescueVehicle[],
  aidNeeds: [
    { needId: 1, mainCoordinatorId: 1, fieldCoordinatorId: 1, sourceRequestId: 1, needDescription: 'Flooded riverside blocks require immediate potable water supply for 340 displaced residents.', resourceType: 'Drinking Water', location: 'North River Basin', urgency: 'CRITICAL', priorityLevel: 'CRITICAL', priorityScore: 94, affectedPeople: 340, totalQuantityRequired: 180, allocatedQuantity: 120, approvalStatus: 'PARTIALLY_ALLOCATED', coordinatorRemarks: 'Approved for phased water jerrycan dispatch.', approvalDate: hoursAgo(12) },
    { needId: 2, mainCoordinatorId: 1, fieldCoordinatorId: 2, sourceRequestId: 2, needDescription: 'East Valley clinic triage post needs trauma and wound-care kits following storm surge.', resourceType: 'Medical Kits', location: 'East Valley District', urgency: 'HIGH', priorityLevel: 'HIGH', priorityScore: 78, affectedPeople: 120, totalQuantityRequired: 80, allocatedQuantity: 80, approvalStatus: 'FULLY_ALLOCATED', coordinatorRemarks: 'Fully allocated from MercyMed central depot.', approvalDate: hoursAgo(20) },
  ] as InternalAidNeed[],
  requests: [
    { requestId: 1, userId: 11, assignedCoordinatorId: 1, aidNeedId: 1, resourceType: 'Drinking Water', requiredQuantity: 180, affectedPeople: 340, location: 'North River Basin - Block C', urgency: 'CRITICAL', severity: 'SEVERE', description: 'Municipal water mains submerged after levee overflow; 340 residents without clean drinking water.', submissionDate: hoursAgo(18), status: 'APPROVED', escalationStatus: 'APPROVED', verifiedAt: hoursAgo(16), escalatedAt: hoursAgo(16), rejectionReason: null, fieldNotes: 'Confirmed on-site by ward team; consolidated for central escalation.', duplicateWarning: false, potentialDuplicateOfId: null },
    { requestId: 2, userId: 12, assignedCoordinatorId: 2, aidNeedId: 2, resourceType: 'Medical Kits', requiredQuantity: 80, affectedPeople: 120, location: 'East Valley District - Sector 2 Clinic', urgency: 'HIGH', severity: 'HIGH', description: 'East Valley shelter clinic running low on sterile bandages and antiseptic kits.', submissionDate: hoursAgo(24), status: 'APPROVED', escalationStatus: 'APPROVED', verifiedAt: hoursAgo(22), escalatedAt: hoursAgo(22), rejectionReason: null, fieldNotes: 'Verified with clinic nurse station.', duplicateWarning: false, potentialDuplicateOfId: null },
    { requestId: 3, userId: 13, assignedCoordinatorId: 3, aidNeedId: null, resourceType: 'Food Rations', requiredQuantity: 150, affectedPeople: 210, location: 'South Valley District - School Shelter', urgency: 'HIGH', severity: 'HIGH', description: '210 evacuees housed at Valley High School require ready-to-eat dry rations for 48 hours.', submissionDate: hoursAgo(8), status: 'VERIFIED', escalationStatus: 'ESCALATED', verifiedAt: hoursAgo(6), escalatedAt: hoursAgo(6), rejectionReason: null, fieldNotes: 'Field verification complete; ready for Main Coordinator approval and allocation.', duplicateWarning: false, potentialDuplicateOfId: null },
    { requestId: 4, userId: 11, assignedCoordinatorId: 1, aidNeedId: null, resourceType: 'Drinking Water', requiredQuantity: 60, affectedPeople: 95, location: 'North River Basin - Block C', urgency: 'HIGH', severity: 'MODERATE', description: 'Follow-up request for clean drinking water jerrycans near Block C community hall.', submissionDate: hoursAgo(3), status: 'PENDING', escalationStatus: 'NONE', verifiedAt: null, escalatedAt: null, rejectionReason: null, fieldNotes: null, duplicateWarning: true, potentialDuplicateOfId: 1 },
  ] as InternalRequest[],
  allocations: [
    { allocationId: 1, needId: 1, offerId: 3, mainCoordinatorId: 1, allocatedQuantity: 120, allocatedRegion: 'North River Basin', vehicleType: null, vehicleCapacity: null, reservedVehicleIds: [], vehiclesReturned: false, returnedAt: null, allocationDate: hoursAgo(10), status: 'DISPATCHED', remarks: 'Initial 120 jerrycans dispatched to Block C staging point.' },
    { allocationId: 2, needId: 2, offerId: 1, mainCoordinatorId: 1, allocatedQuantity: 80, allocatedRegion: 'East Valley District', vehicleType: null, vehicleCapacity: null, reservedVehicleIds: [], vehiclesReturned: false, returnedAt: null, allocationDate: hoursAgo(19), status: 'COMPLETED', remarks: 'Complete 80 trauma kits allocated to Sector 2 clinic.' },
  ] as InternalAllocation[],
  volunteers: [
    { volunteerId: 1, userId: 9, skills: 'Heavy Utility Driving, First Aid', availabilityStatus: 'ON_DUTY', assignedArea: 'North River Basin', vehicleType: '4x4 Relief Van', emergencyContact: '+1-555-0901' },
    { volunteerId: 2, userId: 10, skills: 'Medical Logistics, Radio Operations', availabilityStatus: 'AVAILABLE', assignedArea: 'East Valley District', vehicleType: 'Cargo Pickup', emergencyContact: '+1-555-0902' },
  ] as InternalVolunteer[],
  dispatchTasks: [
    { taskId: 1, allocationId: 1, volunteerId: 1, deliveryLocation: 'North River Basin - Block C Staging Point', assignedQuantity: 120, status: 'IN_TRANSIT', vehicleType: null, vehicleCapacity: null, operatorName: 'Lucas Meyer', vehicleReturnStatus: 'NOT_APPLICABLE', returnedAt: null, priority: 'CRITICAL', dueDate: daysFromNow(1), assignedAt: hoursAgo(9), updatedAt: hoursAgo(6), notes: 'Departed Harbor Warehouse at 07:30.' },
    { taskId: 2, allocationId: 2, volunteerId: 2, deliveryLocation: 'East Valley District - Sector 2 Clinic', assignedQuantity: 80, status: 'DELIVERED', vehicleType: null, vehicleCapacity: null, operatorName: 'Sana Al-Mansoor', vehicleReturnStatus: 'NOT_APPLICABLE', returnedAt: null, priority: 'HIGH', dueDate: daysFromNow(0), assignedAt: hoursAgo(18), updatedAt: hoursAgo(14), notes: 'Handed over directly to clinic supervisor.' },
  ] as InternalDispatchTask[],
  acknowledgements: [
    { acknowledgementId: 1, taskId: 2, acknowledgedAt: hoursAgo(14), recipientName: 'Nurse Carla Diaz (Pier 2 Triage)', completionStatus: 'DELIVERED', deliveredQuantity: 80, vehicleReturned: null, vehicleReturnStatus: 'NOT_APPLICABLE', remarks: 'All 80 medical kits received intact and logged.', confirmedByCoordinator: true },
  ] as InternalAck[],
};

function resolveResourceCategory(explicitCategory: string | undefined, resourceType: string): ResourceCategory {
  if (explicitCategory) {
    const upper = explicitCategory.trim().toUpperCase();
    if (upper.includes('VEHICLE')) return 'RESCUE_VEHICLE';
    if (upper.includes('FOOD')) return 'FOOD_PACKETS';
  }
  const rt = (resourceType || '').toLowerCase();
  if (rt.includes('rescue vehicle') || rt.includes('ambulance') || rt.includes('rescue van') || rt.includes('rescue boat')) {
    return 'RESCUE_VEHICLE';
  }
  if (rt.includes('food packet')) return 'FOOD_PACKETS';
  return 'CONSUMABLE';
}

function defaultUnitForCategory(unit: string | undefined, category: ResourceCategory): string {
  if (unit && unit.trim()) return unit.trim();
  if (category === 'FOOD_PACKETS') return 'Packets';
  if (category === 'RESCUE_VEHICLE') return 'Vehicles';
  return 'Units';
}

function computeOfferStatus(offer: InternalOffer): ResourceStatus {
  const isVehicle = offer.resourceCategory === 'RESCUE_VEHICLE';
  const today = new Date().toISOString().slice(0, 10);
  if (!isVehicle && offer.expiryDate && offer.expiryDate < today) return 'EXPIRED';
  if (offer.availableQuantity <= 0) return isVehicle ? 'RESERVED' : 'FULLY_ALLOCATED';
  if (offer.availableQuantity < offer.totalQuantity) return isVehicle ? 'PARTIALLY_RESERVED' : 'PARTIALLY_ALLOCATED';
  return 'AVAILABLE';
}

function mapOffer(offer: InternalOffer) {
  const org = store.organizations.find((o) => o.organizationId === offer.organizationId)!;
  const units = offer.resourceCategory === 'RESCUE_VEHICLE'
    ? store.rescueVehicles.filter((v) => v.offerId === offer.offerId)
    : [];
  const reservedCount = units.filter((v) => v.activeAllocationId !== null).length;
  return {
    ...offer,
    organizationName: org.organizationName,
    reservedCount,
    vehicles: units.map((v) => ({ ...v })),
    status: computeOfferStatus(offer),
  };
}

function defaultDueDate(priority: UrgencyLevel): string {
  const days = priority === 'CRITICAL' ? 1 : priority === 'HIGH' ? 2 : priority === 'MEDIUM' ? 4 : 6;
  return daysFromNow(days);
}

function resolveCoordinatorByLocation(location: string | null | undefined, fallbackId: number | null): InternalFieldCoord {
  const active = store.fieldCoordinators.filter((f) => f.active);
  const pool = active.length ? active : store.fieldCoordinators;
  const trimmed = (location || '').trim();
  if (trimmed) {
    const normalized = trimmed.toLowerCase();
    // 1. Exact area match
    const exact = pool.find((f) => f.assignedArea.trim().toLowerCase() === normalized);
    if (exact) return exact;
    // 2. Substring / prefix match (longest area name wins)
    const partial = pool
      .filter((f) => {
        const area = f.assignedArea.trim().toLowerCase();
        return normalized.includes(area) || area.includes(normalized);
      })
      .sort((a, b) => b.assignedArea.length - a.assignedArea.length)[0];
    if (partial) return partial;
  }
  if (fallbackId != null) {
    const fallback = pool.find((f) => f.coordinatorId === fallbackId);
    if (fallback) return fallback;
  }
  return pool[0];
}

function mapRequest(req: InternalRequest) {
  const user = store.users.find((u) => u.userId === req.userId)!;
  const fc = store.fieldCoordinators.find((f) => f.coordinatorId === req.assignedCoordinatorId)!;
  const fcUser = store.users.find((u) => u.userId === fc.userId)!;
  const dup = req.potentialDuplicateOfId
    ? store.requests.find((r) => r.requestId === req.potentialDuplicateOfId)
    : null;
  const need = req.aidNeedId ? store.aidNeeds.find((n) => n.needId === req.aidNeedId) : null;

  let deliveryStatus: string | null = null;
  let assignedVolunteerName: string | null = null;
  let dueDate: string | null = null;
  let acknowledgedAt: string | null = null;
  let acknowledgementRemarks: string | null = null;

  if (need) {
    const allocIds = new Set(store.allocations.filter((a) => a.needId === need.needId).map((a) => a.allocationId));
    const latestTask = store.dispatchTasks
      .filter((t) => allocIds.has(t.allocationId))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    if (latestTask) {
      deliveryStatus = latestTask.status;
      dueDate = latestTask.dueDate;
      const vol = store.volunteers.find((v) => v.volunteerId === latestTask.volunteerId);
      const volUser = vol ? store.users.find((u) => u.userId === vol.userId) : null;
      assignedVolunteerName = volUser?.fullName || null;
      const ack = store.acknowledgements.find((a) => a.taskId === latestTask.taskId);
      if (ack) {
        acknowledgedAt = ack.acknowledgedAt;
        acknowledgementRemarks = ack.remarks;
      }
    }
  }

  return {
    ...req,
    requesterName: user.fullName,
    requesterPhone: user.phone,
    assignedCoordinatorName: fcUser.fullName,
    assignedArea: fc.assignedArea,
    potentialDuplicateSummary: dup
      ? `Req #${dup.requestId} (${dup.location} · ${dup.requiredQuantity} ${dup.resourceType})`
      : null,
    aidNeedStatus: need?.approvalStatus || null,
    totalQuantityRequired: need?.totalQuantityRequired ?? null,
    allocatedQuantity: need?.allocatedQuantity ?? null,
    deliveryStatus,
    assignedVolunteerName,
    dueDate,
    acknowledgedAt,
    acknowledgementRemarks,
  };
}

function mapAidNeed(need: InternalAidNeed) {
  const fc = store.fieldCoordinators.find((f) => f.coordinatorId === need.fieldCoordinatorId);
  const fcUser = fc ? store.users.find((u) => u.userId === fc.userId) : null;
  const linkedRequestIds = store.requests.filter((r) => r.aidNeedId === need.needId).map((r) => r.requestId);
  if (!linkedRequestIds.length && need.sourceRequestId != null) linkedRequestIds.push(need.sourceRequestId);
  return {
    ...need,
    remainingQuantity: Math.max(0, need.totalQuantityRequired - need.allocatedQuantity),
    fieldCoordinatorName: fcUser?.fullName || null,
    fieldCoordinatorArea: fc?.assignedArea || need.location,
    linkedRequestIds,
  };
}

function mapAllocation(alloc: InternalAllocation) {
  const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
  const org = store.organizations.find((o) => o.organizationId === offer.organizationId)!;
  const latestTask = store.dispatchTasks
    .filter((t) => t.allocationId === alloc.allocationId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const vol = latestTask ? store.volunteers.find((v) => v.volunteerId === latestTask.volunteerId) : null;
  const volUser = vol ? store.users.find((u) => u.userId === vol.userId) : null;
  const reservedVehicleCodes = alloc.reservedVehicleIds
    .map((vid) => store.rescueVehicles.find((v) => v.vehicleId === vid)?.vehicleCode)
    .filter(Boolean) as string[];
  return {
    ...alloc,
    reservedVehicleIds: alloc.reservedVehicleIds.join(','),
    reservedVehicleCodes,
    organizationName: org.organizationName,
    resourceType: offer.resourceType,
    resourceCategory: offer.resourceCategory,
    assignedTaskId: latestTask?.taskId || null,
    assignedVolunteerName: volUser?.fullName || null,
    operatorName: latestTask?.operatorName || volUser?.fullName || null,
    dispatchStatus: latestTask?.status || null,
    vehicleReturnStatus: latestTask?.vehicleReturnStatus || null,
  };
}

function mapTask(task: InternalDispatchTask) {
  const alloc = store.allocations.find((a) => a.allocationId === task.allocationId)!;
  const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
  const org = store.organizations.find((o) => o.organizationId === offer.organizationId)!;
  const vol = store.volunteers.find((v) => v.volunteerId === task.volunteerId)!;
  const volUser = store.users.find((u) => u.userId === vol.userId)!;
  const ack = store.acknowledgements.find((a) => a.taskId === task.taskId);
  const reservedVehicleCodes = alloc.reservedVehicleIds
    .map((vid) => store.rescueVehicles.find((v) => v.vehicleId === vid)?.vehicleCode)
    .filter(Boolean)
    .join(', ');
  return {
    ...task,
    volunteerName: volUser.fullName,
    operatorName: task.operatorName || volUser.fullName,
    resourceType: offer.resourceType,
    resourceCategory: offer.resourceCategory,
    destinationArea: alloc.allocatedRegion,
    organizationName: org.organizationName,
    reservedVehicleCodes,
    acknowledged: Boolean(ack),
    acknowledgedAt: ack?.acknowledgedAt || null,
    acknowledgementRemarks: ack?.remarks || null,
    deliveredQuantity: ack?.deliveredQuantity ?? null,
  };
}

function getCaller(config: AxiosRequestConfig): InternalUser | null {
  const auth = (config.headers?.Authorization || config.headers?.authorization) as string | undefined;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  const match = token.match(/^rl-preview-(\d+)-/);
  if (!match) return null;
  const id = Number(match[1]);
  return store.users.find((u) => u.userId === id) || null;
}

function computePriorityScore(urgency: UrgencyLevel, affectedPeople: number, qty: number, availableStock: number): number {
  const base = urgency === 'CRITICAL' ? 45 : urgency === 'HIGH' ? 30 : urgency === 'MEDIUM' ? 18 : 8;
  const pop = Math.min(25, Math.floor(affectedPeople / 10));
  const volume = Math.min(15, Math.floor(qty / 20));
  const scarcity = availableStock < qty ? 15 : 5;
  return Math.min(100, base + pop + volume + scarcity);
}

function scoreToLevel(score: number): UrgencyLevel {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 30) return 'MEDIUM';
  return 'LOW';
}

function tokenize(str: string): Set<string> {
  return new Set(
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  a.forEach((w) => {
    if (b.has(w)) inter += 1;
  });
  return inter / (a.size + b.size - inter);
}

function err(message: string, status = 400): never {
  const error: any = new Error(message);
  error.response = { status, data: { message } };
  throw error;
}

export async function handlePreviewRequest(config: AxiosRequestConfig): Promise<any> {
  const method = (config.method || 'get').toLowerCase();
  const rawUrl = config.url || '';
  const [pathOnly, queryStr] = rawUrl.split('?');
  const path = pathOnly.startsWith('/api') ? pathOnly.slice(4) : pathOnly;
  const params = new URLSearchParams(queryStr || '');
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
  const caller = getCaller(config);

  // AUTH
  if (method === 'post' && path === '/auth/register') {
    const email = (body.email || '').trim().toLowerCase();
    if (store.users.some((u) => u.email === email)) err('An account with this email already exists.');
    if (['ADMIN', 'MAIN_COORDINATOR', 'FIELD_COORDINATOR'].includes(body.role)) {
      err('Coordinator and Admin accounts are provisioned by system administrators.');
    }
    const nextId = Math.max(...store.users.map((u) => u.userId)) + 1;
    let assignedCoordId: number | null = null;
    if (body.role === 'COMMUNITY_USER') {
      const fc = resolveCoordinatorByLocation(body.area, null);
      assignedCoordId = fc.coordinatorId;
    }
    const token = `verify-${nextId}-${Date.now()}`;
    store.users.push({
      userId: nextId,
      fullName: body.fullName,
      email,
      password: body.password,
      phone: body.phone || '',
      role: body.role,
      area: body.area || '',
      emailVerified: false,
      verificationToken: token,
      assignedCoordinatorId: assignedCoordId,
      createdAt: new Date().toISOString(),
    });
    if (body.role === 'ORGANIZATION') {
      if (!body.registrationNumber) err('Official registration number (NIT / Govt ID) is required.');
      if (store.organizations.some((o) => o.registrationNumber === body.registrationNumber.trim())) {
        err('An organization with this registration number is already registered.');
      }
      store.organizations.push({
        organizationId: Math.max(...store.organizations.map((o) => o.organizationId)) + 1,
        userId: nextId,
        organizationName: body.organizationName || body.fullName,
        registrationNumber: body.registrationNumber.trim(),
        organizationType: body.organizationType || 'Relief NGO',
        address: body.address || 'Not provided',
        contactPerson: body.contactPerson || body.fullName,
        verificationStatus: 'PENDING',
        verificationRemarks: 'Pending admin verification.',
        verifiedAt: null,
      });
    } else if (body.role === 'VOLUNTEER') {
      store.volunteers.push({
        volunteerId: Math.max(...store.volunteers.map((v) => v.volunteerId)) + 1,
        userId: nextId,
        skills: body.skills || 'General Relief Logistics',
        availabilityStatus: 'AVAILABLE',
        assignedArea: body.area || '',
        vehicleType: body.vehicleType || 'Utility Vehicle',
        emergencyContact: body.emergencyContact || body.phone || '',
      });
    }
    return { message: 'Registration successful. Verify your email to activate sign-in.', email, verificationToken: token, role: body.role };
  }

  if (method === 'post' && path === '/auth/verify-email') {
    const key = (body.token || body.email || '').trim().toLowerCase();
    const user = store.users.find((u) => (u.verificationToken || '').toLowerCase() === key || u.email === key);
    if (!user) err('Verification token or email not found.', 404);
    user.emailVerified = true;
    user.verificationToken = null;
    return { message: 'Email verified successfully.', email: user.email, emailVerified: true };
  }

  if (method === 'post' && path === '/auth/login') {
    const email = (body.email || '').trim().toLowerCase();
    const user = store.users.find((u) => u.email === email && u.password === body.password);
    if (!user) err('Invalid email or password.', 401);
    if (!user.emailVerified) err('Email address is not verified yet. Complete email verification first.');
    const org = user.role === 'ORGANIZATION' ? store.organizations.find((o) => o.userId === user.userId) : undefined;
    const fc = user.assignedCoordinatorId ? store.fieldCoordinators.find((f) => f.coordinatorId === user.assignedCoordinatorId) : undefined;
    const fcUser = fc ? store.users.find((u) => u.userId === fc.userId) : undefined;
    return {
      token: `rl-preview-${user.userId}-${user.role}`,
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      area: user.area,
      emailVerified: user.emailVerified,
      verificationStatus: org?.verificationStatus,
      assignedCoordinatorId: fc?.coordinatorId,
      assignedCoordinatorName: fcUser?.fullName,
    };
  }

  if (method === 'get' && path === '/auth/me') {
    if (!caller) err('Authentication required.', 401);
    const org = caller.role === 'ORGANIZATION' ? store.organizations.find((o) => o.userId === caller.userId) : undefined;
    const fc = caller.assignedCoordinatorId ? store.fieldCoordinators.find((f) => f.coordinatorId === caller.assignedCoordinatorId) : undefined;
    const fcUser = fc ? store.users.find((u) => u.userId === fc.userId) : undefined;
    return {
      userId: caller.userId,
      fullName: caller.fullName,
      email: caller.email,
      role: caller.role,
      area: caller.area,
      emailVerified: caller.emailVerified,
      verificationStatus: org?.verificationStatus,
      assignedCoordinatorId: fc?.coordinatorId,
      assignedCoordinatorName: fcUser?.fullName,
    };
  }

  if (!caller && !(method === 'get' && path === '/resources/available')) {
    err('Authentication required.', 401);
  }

  // ADMIN
  if (method === 'get' && path === '/admin/organizations') {
    return store.organizations.map((o) => {
      const u = store.users.find((x) => x.userId === o.userId)!;
      return { ...o, email: u.email, phone: u.phone, emailVerified: u.emailVerified };
    });
  }
  const orgApproveMatch = path.match(/^\/admin\/organizations\/(\d+)\/(approve|reject)$/);
  if (method === 'put' && orgApproveMatch) {
    const id = Number(orgApproveMatch[1]);
    const action = orgApproveMatch[2];
    const org = store.organizations.find((o) => o.organizationId === id);
    if (!org) err('Organization not found.', 404);
    org.verificationStatus = action === 'approve' ? 'APPROVED' : 'REJECTED';
    org.verificationRemarks = body.remarks || body.reason || (action === 'approve' ? 'Official registration verified.' : 'Rejected by administrator.');
    org.verifiedAt = new Date().toISOString();
    const u = store.users.find((x) => x.userId === org.userId)!;
    return { ...org, email: u.email, phone: u.phone, emailVerified: u.emailVerified };
  }
  if (method === 'get' && path === '/admin/users') {
    return store.users.map((u) => {
      const fc = u.assignedCoordinatorId ? store.fieldCoordinators.find((f) => f.coordinatorId === u.assignedCoordinatorId) : null;
      const fcUser = fc ? store.users.find((x) => x.userId === fc.userId) : null;
      return {
        userId: u.userId,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        role: u.role,
        area: u.area,
        emailVerified: u.emailVerified,
        assignedCoordinatorId: u.assignedCoordinatorId,
        assignedCoordinatorName: fcUser?.fullName || null,
        createdAt: u.createdAt,
      };
    });
  }

  // ORGANIZATION
  if (method === 'get' && path === '/organizations/profile') {
    const org = store.organizations.find((o) => o.userId === caller!.userId);
    if (!org) err('Organization not found.', 404);
    return { ...org, email: caller!.email, phone: caller!.phone, emailVerified: caller!.emailVerified };
  }
  if (method === 'put' && path === '/organizations/profile') {
    const org = store.organizations.find((o) => o.userId === caller!.userId);
    if (!org) err('Organization not found.', 404);
    if (body.organizationName) org.organizationName = body.organizationName;
    if (body.organizationType) org.organizationType = body.organizationType;
    if (body.address) org.address = body.address;
    if (body.contactPerson) org.contactPerson = body.contactPerson;
    if (body.phone) caller!.phone = body.phone;
    return { ...org, email: caller!.email, phone: caller!.phone, emailVerified: caller!.emailVerified };
  }

  // RESOURCE OFFERS
  if (method === 'get' && path === '/resources/available') {
    const typeFilter = params.get('resourceType');
    const orgFilter = params.get('organizationId');
    return store.offers
      .map(mapOffer)
      .filter((o) => {
        const org = store.organizations.find((x) => x.organizationId === o.organizationId)!;
        return org.verificationStatus === 'APPROVED' && o.availableQuantity > 0 && o.status !== 'EXPIRED';
      })
      .filter((o) => !typeFilter || o.resourceType.toLowerCase() === typeFilter.toLowerCase())
      .filter((o) => !orgFilter || o.organizationId === Number(orgFilter));
  }
  if (method === 'get' && path === '/resources') {
    if (caller!.role === 'ORGANIZATION') {
      const org = store.organizations.find((o) => o.userId === caller!.userId)!;
      return store.offers.filter((o) => o.organizationId === org.organizationId).map(mapOffer);
    }
    return store.offers.map(mapOffer);
  }
  if (method === 'post' && path === '/resources') {
    const org = store.organizations.find((o) => o.userId === caller!.userId);
    if (!org) err('Organization not found.', 404);
    if (org.verificationStatus !== 'APPROVED') {
      err('Only Admin-approved organizations can publish resource offers.');
    }
    const resourceType = (body.resourceType || '').trim();
    if (!resourceType) err('Resource type is required.');
    const resourceCategory = resolveResourceCategory(body.resourceCategory, resourceType);
    const totalQuantity = Number(body.totalQuantity);
    if (!totalQuantity || totalQuantity < 1) err('Total quantity must be at least 1.');
    const availableQuantity = body.availableQuantity !== undefined ? Number(body.availableQuantity) : totalQuantity;
    if (availableQuantity < 0 || availableQuantity > totalQuantity) {
      err('Available quantity must be between 0 and total quantity.');
    }
    const nextOfferId = Math.max(0, ...store.offers.map((o) => o.offerId)) + 1;
    const vehicleType = resourceCategory === 'RESCUE_VEHICLE' ? (body.vehicleType || 'Rescue Van').trim() : (body.vehicleType || null);
    const newOffer: InternalOffer = {
      offerId: nextOfferId,
      organizationId: org.organizationId,
      resourceType,
      resourceCategory,
      description: body.description || '',
      unit: defaultUnitForCategory(body.unit, resourceCategory),
      totalQuantity,
      availableQuantity,
      expiryDate: resourceCategory === 'RESCUE_VEHICLE' ? null : (body.expiryDate || null),
      storageLocation: body.storageLocation || null,
      vehicleType,
      vehicleCapacity: body.vehicleCapacity || null,
      currentLocation: body.currentLocation || null,
      remarks: body.remarks || null,
    };
    store.offers.unshift(newOffer);

    if (resourceCategory === 'RESCUE_VEHICLE') {
      let nextVid = Math.max(0, ...store.rescueVehicles.map((v) => v.vehicleId)) + 1;
      for (let i = 1; i <= totalQuantity; i++) {
        store.rescueVehicles.push({
          vehicleId: nextVid++,
          offerId: nextOfferId,
          vehicleCode: `RV-${nextOfferId}-${String(i).padStart(2, '0')}`,
          vehicleType: vehicleType || 'Rescue Van',
          capacity: newOffer.vehicleCapacity,
          currentLocation: newOffer.currentLocation,
          availabilityStatus: i <= availableQuantity ? 'AVAILABLE' : 'MAINTENANCE',
          activeAllocationId: null,
          remarks: newOffer.remarks,
        });
      }
    }
    return mapOffer(newOffer);
  }
  const resVehiclesMatch = path.match(/^\/resources\/(\d+)\/vehicles$/);
  if (resVehiclesMatch && method === 'get') {
    const id = Number(resVehiclesMatch[1]);
    if (!store.offers.some((o) => o.offerId === id)) err('Resource offer not found.', 404);
    return store.rescueVehicles.filter((v) => v.offerId === id).map((v) => ({ ...v }));
  }
  const resIdMatch = path.match(/^\/resources\/(\d+)$/);
  if (resIdMatch && method === 'put') {
    const id = Number(resIdMatch[1]);
    const offer = store.offers.find((o) => o.offerId === id);
    if (!offer) err('Resource offer not found.', 404);
    const isVehicle = offer.resourceCategory === 'RESCUE_VEHICLE';
    if (body.totalQuantity !== undefined) {
      const units = isVehicle ? store.rescueVehicles.filter((v) => v.offerId === id) : [];
      const inUse = isVehicle
        ? units.filter((v) => v.activeAllocationId !== null).length
        : offer.totalQuantity - offer.availableQuantity;
      if (Number(body.totalQuantity) < inUse) err(`Total quantity cannot be less than allocated/reserved stock (${inUse}).`);
      offer.totalQuantity = Number(body.totalQuantity);
      if (body.availableQuantity === undefined) offer.availableQuantity = offer.totalQuantity - inUse;
    }
    if (body.availableQuantity !== undefined) {
      const nextAvail = Number(body.availableQuantity);
      if (nextAvail < 0 || nextAvail > offer.totalQuantity) err('Available quantity must be between 0 and total quantity.');
      if (isVehicle) {
        const reserved = store.rescueVehicles.filter((v) => v.offerId === id && v.activeAllocationId !== null).length;
        if (nextAvail > offer.totalQuantity - reserved) {
          err(`Cannot mark actively reserved vehicles (${reserved}) as available until returned.`);
        }
      }
      offer.availableQuantity = nextAvail;
    }
    if (body.expiryDate !== undefined) offer.expiryDate = body.expiryDate;
    if (body.description !== undefined) offer.description = body.description;
    if (body.storageLocation !== undefined) offer.storageLocation = body.storageLocation;
    if (body.vehicleType !== undefined && String(body.vehicleType).trim()) offer.vehicleType = String(body.vehicleType).trim();
    if (body.vehicleCapacity !== undefined) offer.vehicleCapacity = body.vehicleCapacity;
    if (body.currentLocation !== undefined) offer.currentLocation = body.currentLocation;
    if (body.remarks !== undefined) offer.remarks = body.remarks;

    if (isVehicle) {
      const units = store.rescueVehicles.filter((v) => v.offerId === id);
      if (units.length < offer.totalQuantity) {
        let nextVid = Math.max(0, ...store.rescueVehicles.map((v) => v.vehicleId)) + 1;
        let idx = units.length + 1;
        while (store.rescueVehicles.filter((v) => v.offerId === id).length < offer.totalQuantity) {
          store.rescueVehicles.push({
            vehicleId: nextVid++,
            offerId: id,
            vehicleCode: `RV-${id}-${String(idx++).padStart(2, '0')}`,
            vehicleType: offer.vehicleType || 'Rescue Van',
            capacity: offer.vehicleCapacity,
            currentLocation: offer.currentLocation,
            availabilityStatus: 'AVAILABLE',
            activeAllocationId: null,
            remarks: offer.remarks,
          });
        }
      }
      store.rescueVehicles
        .filter((v) => v.offerId === id && v.activeAllocationId === null)
        .forEach((v) => {
          if (body.currentLocation !== undefined) v.currentLocation = offer.currentLocation;
          if (body.vehicleType !== undefined && String(body.vehicleType).trim()) v.vehicleType = offer.vehicleType || v.vehicleType;
          if (body.vehicleCapacity !== undefined) v.capacity = offer.vehicleCapacity;
          if (body.remarks !== undefined) v.remarks = offer.remarks;
        });
    }
    return mapOffer(offer);
  }
  if (resIdMatch && method === 'delete') {
    const id = Number(resIdMatch[1]);
    if (store.allocations.some((a) => a.offerId === id)) err('Cannot delete an offer with existing allocations.');
    store.rescueVehicles = store.rescueVehicles.filter((v) => v.offerId !== id);
    store.offers = store.offers.filter((o) => o.offerId !== id);
    return {};
  }

  // COMMUNITY REQUESTS
  if (method === 'post' && (path === '/requests' || path === '/community-requests')) {
    const fc = resolveCoordinatorByLocation(body.location, caller!.assignedCoordinatorId);

    const newReq: InternalRequest = {
      requestId: Math.max(0, ...store.requests.map((r) => r.requestId)) + 1,
      userId: caller!.userId,
      assignedCoordinatorId: fc.coordinatorId,
      aidNeedId: null,
      resourceType: (body.resourceType || '').trim(),
      requiredQuantity: Number(body.requiredQuantity),
      affectedPeople: Number(body.affectedPeople || 1),
      location: (body.location || '').trim(),
      urgency: body.urgency || 'MEDIUM',
      severity: body.severity || body.urgency || 'MODERATE',
      description: (body.description || '').trim(),
      submissionDate: new Date().toISOString(),
      status: 'PENDING',
      escalationStatus: 'NONE',
      verifiedAt: null,
      escalatedAt: null,
      rejectionReason: null,
      fieldNotes: null,
      duplicateWarning: false,
      potentialDuplicateOfId: null,
    };

    // Duplicate detection within 48h window
    const tokens = tokenize(newReq.description);
    const locNorm = newReq.location.toLowerCase();
    const match = store.requests.find((existing) => {
      if (existing.status === 'REJECTED') return false;
      if (existing.resourceType.toLowerCase() !== newReq.resourceType.toLowerCase()) return false;
      const exLoc = existing.location.toLowerCase();
      const simLoc = exLoc === locNorm || exLoc.includes(locNorm) || locNorm.includes(exLoc);
      const sameUser = existing.userId === newReq.userId;
      const simDesc = jaccard(tokens, tokenize(existing.description));
      return (sameUser && simLoc) || (simLoc && simDesc >= 0.35) || simDesc >= 0.65;
    });
    if (match) {
      newReq.duplicateWarning = true;
      newReq.potentialDuplicateOfId = match.requestId;
    }
    store.requests.unshift(newReq);
    return mapRequest(newReq);
  }
  if (method === 'get' && path === '/requests/my-requests') {
    return store.requests.filter((r) => r.userId === caller!.userId).map(mapRequest);
  }
  if (method === 'get' && path === '/requests/area') {
    const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
    return store.requests.filter((r) => r.assignedCoordinatorId === fc.coordinatorId).map(mapRequest);
  }
  const fcVerifyMatch = path.match(/^\/field-coordinator\/requests\/(\d+)\/verify$/);
  if ((method === 'post' || method === 'put' || method === 'patch') && fcVerifyMatch) {
    const id = Number(fcVerifyMatch[1]);
    const req = store.requests.find((r) => r.requestId === id);
    if (!req) err('Request not found.', 404);
    const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId);
    if (!fc || req.assignedCoordinatorId !== fc.coordinatorId) {
      err('You can only verify requests assigned to your area.', 403);
    }
    if (req.status === 'REJECTED' || req.status === 'APPROVED') {
      err(`Cannot verify a request in ${req.status} state.`);
    }
    const now = new Date().toISOString();
    req.assignedCoordinatorId = fc.coordinatorId;
    req.status = 'VERIFIED';
    req.escalationStatus = 'ESCALATED';
    req.verifiedAt = req.verifiedAt || now;
    req.escalatedAt = now;
    req.fieldNotes = body.remarks || body.notes || req.fieldNotes || 'Verified on-site and forwarded to Main Coordinator.';
    return mapRequest(req);
  }
  const reqActionMatch = path.match(/^\/requests\/(\d+)\/(under-review|verify|reject)$/);
  if ((method === 'put' || method === 'patch') && reqActionMatch) {
    const id = Number(reqActionMatch[1]);
    const action = reqActionMatch[2];
    const req = store.requests.find((r) => r.requestId === id);
    if (!req) err('Request not found.', 404);
    if (action === 'under-review') {
      if (req.status !== 'PENDING') err('Only PENDING requests can be marked UNDER_REVIEW.');
      req.status = 'UNDER_REVIEW';
      if (body.remarks) req.fieldNotes = body.remarks;
    } else if (action === 'verify') {
      const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId);
      if (!fc || req.assignedCoordinatorId !== fc.coordinatorId) {
        err('You can only verify requests assigned to your area.', 403);
      }
      if (req.status === 'REJECTED' || req.status === 'APPROVED') {
        err(`Cannot verify a request in ${req.status} state.`);
      }
      const now = new Date().toISOString();
      req.assignedCoordinatorId = fc.coordinatorId;
      req.status = 'VERIFIED';
      req.escalationStatus = 'ESCALATED';
      req.verifiedAt = req.verifiedAt || now;
      req.escalatedAt = now;
      req.fieldNotes = body.remarks || body.notes || req.fieldNotes || 'Verified on-site and forwarded to Main Coordinator.';
    } else {
      const reason = body.reason || body.remarks;
      if (!reason) err('A rejection reason is required.');
      req.status = 'REJECTED';
      req.escalationStatus = 'REJECTED';
      req.rejectionReason = reason;
    }
    return mapRequest(req);
  }

  // FIELD COORDINATOR
  if (method === 'get' && path === '/field-coordinator/dashboard') {
    const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
    const reqs = store.requests.filter((r) => r.assignedCoordinatorId === fc.coordinatorId);
    const users = store.users.filter((u) => u.assignedCoordinatorId === fc.coordinatorId);
    return {
      assignedArea: fc.assignedArea,
      officeLocation: fc.officeLocation,
      totalCommunityUsers: users.length,
      pendingRequests: reqs.filter((r) => r.status === 'PENDING' || r.status === 'UNDER_REVIEW').length,
      verifiedRequests: reqs.filter((r) => r.status === 'VERIFIED' || r.status === 'VERIFIED_AND_ESCALATED' || r.status === 'APPROVED').length,
      escalatedRequests: reqs.filter((r) => r.status === 'VERIFIED_AND_ESCALATED' || r.status === 'ESCALATED' || r.status === 'APPROVED').length,
      rejectedRequests: reqs.filter((r) => r.status === 'REJECTED').length,
    };
  }
  if (method === 'get' && path === '/field-coordinator/users') {
    const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
    return store.users.filter((u) => u.assignedCoordinatorId === fc.coordinatorId);
  }
  if (method === 'get' && path === '/field-coordinator/requests') {
    const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
    return store.requests.filter((r) => r.assignedCoordinatorId === fc.coordinatorId).map(mapRequest);
  }
  if (method === 'get' && path === '/field-coordinator/available-resources') {
    return store.offers
      .map(mapOffer)
      .filter((o) => {
        const org = store.organizations.find((x) => x.organizationId === o.organizationId)!;
        return org.verificationStatus === 'APPROVED' && o.availableQuantity > 0 && o.status !== 'EXPIRED';
      });
  }
  if (method === 'post' && path === '/field-coordinator/escalate') {
    const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
    const ids: number[] = body.requestIds || [];
    const targetReqs = store.requests.filter((r) => ids.includes(r.requestId));
    if (!targetReqs.length) err('Select at least one verified request to escalate.');
    if (targetReqs.some((r) => (r.status !== 'VERIFIED' && r.status !== 'VERIFIED_AND_ESCALATED') || r.aidNeedId !== null)) {
      err('All selected requests must be verified and not yet linked to an Aid Need.');
    }

    const rank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    const highestUrgency = targetReqs.reduce((best, r) => (rank[r.urgency] < rank[best] ? r.urgency : best), 'LOW' as UrgencyLevel);
    const totalQty = targetReqs.reduce((s, r) => s + r.requiredQuantity, 0);
    const totalAffected = targetReqs.reduce((s, r) => s + r.affectedPeople, 0);
    const primaryResource = targetReqs[0].resourceType;
    const availStock = store.offers
      .map(mapOffer)
      .filter((o) => o.resourceType.toLowerCase() === primaryResource.toLowerCase() && o.status !== 'EXPIRED')
      .reduce((s, o) => s + o.availableQuantity, 0);

    const score = computePriorityScore(highestUrgency, totalAffected, totalQty, availStock);
    const newNeed: InternalAidNeed = {
      needId: Math.max(0, ...store.aidNeeds.map((n) => n.needId)) + 1,
      mainCoordinatorId: fc.mainCoordinatorId,
      fieldCoordinatorId: fc.coordinatorId,
      sourceRequestId: targetReqs[0].requestId,
      needDescription: body.consolidatedDescription || targetReqs[0].description,
      resourceType: primaryResource,
      location: fc.assignedArea,
      urgency: highestUrgency,
      priorityLevel: scoreToLevel(score),
      priorityScore: score,
      affectedPeople: totalAffected,
      totalQuantityRequired: totalQty,
      allocatedQuantity: 0,
      approvalStatus: 'PENDING',
      coordinatorRemarks: body.remarks || null,
      approvalDate: null,
    };
    store.aidNeeds.unshift(newNeed);
    const now = new Date().toISOString();
    targetReqs.forEach((r) => {
      r.status = 'ESCALATED';
      r.escalationStatus = 'ESCALATED';
      r.escalatedAt = r.escalatedAt || now;
      r.aidNeedId = newNeed.needId;
    });
    return mapAidNeed(newNeed);
  }

  // MAIN COORDINATOR
  if (method === 'get' && path === '/main-coordinator/dashboard') {
    const pendingAidNeeds = store.aidNeeds.filter((n) => n.approvalStatus === 'PENDING').length;
    const pendingEscalatedRequests = store.requests.filter(
      (r) =>
        (r.status === 'VERIFIED' || r.status === 'VERIFIED_AND_ESCALATED' || r.status === 'ESCALATED') &&
        r.aidNeedId === null
    ).length;
    return {
      totalFieldCoordinators: store.fieldCoordinators.length,
      totalAffectedAreas: new Set(store.fieldCoordinators.map((f) => f.assignedArea)).size,
      pendingEscalations: pendingAidNeeds + pendingEscalatedRequests,
      pendingAidNeeds,
      pendingEscalatedRequests,
      criticalEmergencies: store.aidNeeds.filter((n) => n.priorityLevel === 'CRITICAL' && n.approvalStatus !== 'REJECTED').length,
      highPriorityEmergencies: store.aidNeeds.filter((n) => n.priorityLevel === 'HIGH' && n.approvalStatus !== 'REJECTED').length,
      availableResourceOffers: store.offers.map(mapOffer).filter((o) => {
        const org = store.organizations.find((x) => x.organizationId === o.organizationId);
        return org?.verificationStatus === 'APPROVED' && o.availableQuantity > 0 && o.status !== 'EXPIRED';
      }).length,
      approvedAidNeeds: store.aidNeeds.filter((n) =>
        ['APPROVED', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED'].includes(n.approvalStatus)
      ).length,
      totalAllocations: store.allocations.length,
    };
  }
  if (method === 'get' && path === '/main-coordinator/field-coordinators') {
    return store.fieldCoordinators.map((fc) => {
      const u = store.users.find((x) => x.userId === fc.userId)!;
      const reqs = store.requests.filter((r) => r.assignedCoordinatorId === fc.coordinatorId);
      return {
        coordinatorId: fc.coordinatorId,
        userId: fc.userId,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        assignedArea: fc.assignedArea,
        officeLocation: fc.officeLocation,
        active: fc.active,
        communityUserCount: store.users.filter((x) => x.assignedCoordinatorId === fc.coordinatorId).length,
        pendingRequests: reqs.filter((r) => r.status === 'PENDING' || r.status === 'UNDER_REVIEW').length,
        verifiedRequests: reqs.filter((r) => r.status === 'VERIFIED' || r.status === 'VERIFIED_AND_ESCALATED' || r.status === 'APPROVED').length,
        escalatedRequests: reqs.filter((r) => r.status === 'VERIFIED_AND_ESCALATED' || r.status === 'ESCALATED' || r.status === 'APPROVED').length,
      };
    });
  }
  if (method === 'get' && (path === '/main-coordinator/escalated-requests' || path === '/main-coordinator/verified-requests')) {
    return store.requests
      .filter((r) => {
        if (!['VERIFIED', 'VERIFIED_AND_ESCALATED', 'ESCALATED'].includes(r.status)) return false;
        if (r.escalationStatus === 'REJECTED') return false;
        if (r.aidNeedId !== null) {
          const linkedNeed = store.aidNeeds.find((n) => n.needId === r.aidNeedId);
          if (linkedNeed && linkedNeed.approvalStatus !== 'PENDING') return false;
        }
        return true;
      })
      .sort((a, b) => (b.verifiedAt || b.submissionDate).localeCompare(a.verifiedAt || a.submissionDate))
      .map(mapRequest);
  }
  if (method === 'get' && (path === '/main-coordinator/aid-needs' || path === '/aid-needs')) {
    return [...store.aidNeeds].sort((a, b) => b.priorityScore - a.priorityScore).map(mapAidNeed);
  }
  if (method === 'get' && (path === '/main-coordinator/aid-needs/approved' || path === '/aid-needs/approved')) {
    return [...store.aidNeeds]
      .filter((n) =>
        (n.approvalStatus === 'APPROVED' || n.approvalStatus === 'PARTIALLY_ALLOCATED') &&
        n.allocatedQuantity < n.totalQuantityRequired
      )
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .map(mapAidNeed);
  }
  if (method === 'get' && path === '/main-coordinator/resources') {
    const typeFilter = params.get('resourceType');
    const orgFilter = params.get('organizationId');
    const onlyAvail = params.get('onlyAvailable') === 'true';
    return store.offers
      .map(mapOffer)
      .filter((o) => store.organizations.find((x) => x.organizationId === o.organizationId)?.verificationStatus === 'APPROVED')
      .filter((o) => !onlyAvail || (o.availableQuantity > 0 && o.status !== 'EXPIRED'))
      .filter((o) => !typeFilter || o.resourceType.toLowerCase() === typeFilter.toLowerCase())
      .filter((o) => !orgFilter || o.organizationId === Number(orgFilter));
  }
  if (method === 'post' && path === '/main-coordinator/aid-needs/approve') {
    const need = store.aidNeeds.find((n) => n.needId === Number(body.needId));
    if (!need) err('Aid Need not found.', 404);
    const approve = !body.status || body.status.toUpperCase() !== 'REJECTED';
    need.approvalStatus = approve ? 'APPROVED' : 'REJECTED';
    need.coordinatorRemarks = body.remarks || body.reason || null;
    need.approvalDate = new Date().toISOString();
    store.requests
      .filter((r) => r.aidNeedId === need.needId)
      .forEach((r) => {
        r.status = approve ? 'APPROVED' : 'REJECTED';
        r.escalationStatus = approve ? 'APPROVED' : 'REJECTED';
        if (!approve && need.coordinatorRemarks) r.rejectionReason = need.coordinatorRemarks;
      });
    return mapAidNeed(need);
  }
  const needDecideMatch = path.match(/^\/main-coordinator\/aid-needs\/(\d+)\/(approve|reject)$/);
  if ((method === 'put' || method === 'patch') && needDecideMatch) {
    const need = store.aidNeeds.find((n) => n.needId === Number(needDecideMatch[1]));
    if (!need) err('Aid Need not found.', 404);
    const approve = needDecideMatch[2] === 'approve';
    need.approvalStatus = approve ? 'APPROVED' : 'REJECTED';
    need.coordinatorRemarks = body.remarks || body.reason || null;
    need.approvalDate = new Date().toISOString();
    store.requests
      .filter((r) => r.aidNeedId === need.needId)
      .forEach((r) => {
        r.status = approve ? 'APPROVED' : 'REJECTED';
        r.escalationStatus = approve ? 'APPROVED' : 'REJECTED';
        if (!approve && need.coordinatorRemarks) r.rejectionReason = need.coordinatorRemarks;
      });
    return mapAidNeed(need);
  }
  const mcReqDecideMatch = path.match(/^\/main-coordinator\/requests\/(\d+)\/(approve|reject)$/);
  if ((method === 'post' || method === 'put' || method === 'patch') && mcReqDecideMatch) {
    const requestId = Number(mcReqDecideMatch[1]);
    const approve = mcReqDecideMatch[2] === 'approve';
    const req = store.requests.find((r) => r.requestId === requestId);
    if (!req) err('Community request not found.', 404);
    if (req.status === 'REJECTED') err(`Request #${requestId} has already been rejected.`);
    if (req.status === 'APPROVED') err(`Request #${requestId} has already been approved.`);
    if (!['VERIFIED', 'VERIFIED_AND_ESCALATED', 'ESCALATED'].includes(req.status)) {
      err('Only verified and escalated requests can be processed by the Main Coordinator.');
    }

    const remarks = (body.remarks || body.reason || '').trim();
    const now = new Date().toISOString();

    if (approve) {
      let need = req.aidNeedId ? store.aidNeeds.find((n) => n.needId === req.aidNeedId) : null;
      if (!need) {
        need = store.aidNeeds.find((n) => n.sourceRequestId === req.requestId) || null;
      }
      if (need) {
        if (need.approvalStatus !== 'PENDING') {
          err(`An Aid Need (#${need.needId}) already exists for Request #${requestId}.`);
        }
        need.approvalStatus = 'APPROVED';
        need.coordinatorRemarks = remarks || need.coordinatorRemarks || 'Approved by Main Coordinator.';
        need.approvalDate = now;
        req.aidNeedId = need.needId;
      } else {
        const fc = store.fieldCoordinators.find((f) => f.coordinatorId === req.assignedCoordinatorId)!;
        const availStock = store.offers
          .map(mapOffer)
          .filter((o) => {
            const org = store.organizations.find((x) => x.organizationId === o.organizationId);
            return (
              org?.verificationStatus === 'APPROVED' &&
              o.status !== 'EXPIRED' &&
              o.resourceType.toLowerCase() === req.resourceType.toLowerCase()
            );
          })
          .reduce((s, o) => s + o.availableQuantity, 0);
        const score = computePriorityScore(req.urgency, req.affectedPeople, req.requiredQuantity, availStock);
        need = {
          needId: Math.max(0, ...store.aidNeeds.map((n) => n.needId)) + 1,
          mainCoordinatorId: fc.mainCoordinatorId,
          fieldCoordinatorId: fc.coordinatorId,
          sourceRequestId: req.requestId,
          needDescription: req.description,
          resourceType: req.resourceType,
          location: req.location || fc.assignedArea,
          urgency: req.urgency,
          priorityLevel: scoreToLevel(score),
          priorityScore: score,
          affectedPeople: req.affectedPeople,
          totalQuantityRequired: req.requiredQuantity,
          allocatedQuantity: 0,
          approvalStatus: 'APPROVED',
          coordinatorRemarks: remarks || `Approved from Community Request #${req.requestId}.`,
          approvalDate: now,
        };
        store.aidNeeds.unshift(need);
        req.aidNeedId = need.needId;
      }
      req.status = 'APPROVED';
      req.escalationStatus = 'APPROVED';
      if (remarks) req.fieldNotes = remarks;
      return mapAidNeed(need);
    } else {
      if (!remarks) err('A rejection reason is required.');
      req.status = 'REJECTED';
      req.escalationStatus = 'REJECTED';
      req.rejectionReason = remarks;
      if (req.aidNeedId) {
        const need = store.aidNeeds.find((n) => n.needId === req.aidNeedId);
        if (need && need.approvalStatus === 'PENDING') {
          need.approvalStatus = 'REJECTED';
          need.coordinatorRemarks = remarks;
          need.approvalDate = now;
        }
        return need ? mapAidNeed(need) : mapRequest(req);
      }
      return mapRequest(req);
    }
  }

  // ALLOCATIONS
  if (method === 'post' && path === '/allocations') {
    const need = store.aidNeeds.find((n) => n.needId === Number(body.needId));
    const offer = store.offers.find((o) => o.offerId === Number(body.offerId));
    if (!need) err('Aid Need not found.', 404);
    if (!offer) err('Resource Offer not found.', 404);
    if (need.approvalStatus === 'FULLY_ALLOCATED' || need.allocatedQuantity >= need.totalQuantityRequired) {
      err(`Aid Need #${need.needId} is already FULLY_ALLOCATED.`);
    }
    if (need.approvalStatus !== 'APPROVED' && need.approvalStatus !== 'PARTIALLY_ALLOCATED') {
      err(`Aid Need #${need.needId} must be APPROVED before allocating resources.`);
    }
    const org = store.organizations.find((o) => o.organizationId === offer.organizationId)!;
    if (org.verificationStatus !== 'APPROVED') err('Resource Offer belongs to an unapproved organization.');
    if (computeOfferStatus(offer) === 'EXPIRED') err('Cannot allocate from an expired Resource Offer.');
    let qty = Number(body.allocatedQuantity);
    if (qty <= 0) err('Allocated quantity must be greater than zero.');

    const isVehicle = offer.resourceCategory === 'RESCUE_VEHICLE';
    let vehiclesToReserve: InternalRescueVehicle[] = [];
    if (isVehicle) {
      const requestedIds: number[] = Array.isArray(body.vehicleIds) ? body.vehicleIds.map(Number).filter(Boolean) : [];
      if (requestedIds.length > 0) {
        vehiclesToReserve = requestedIds.map((vid) => {
          const v = store.rescueVehicles.find((rv) => rv.vehicleId === vid);
          if (!v) err(`Vehicle #${vid} not found.`, 404);
          if (v.offerId !== offer.offerId) err(`Vehicle ${v.vehicleCode} does not belong to Offer #${offer.offerId}.`);
          if (v.availabilityStatus !== 'AVAILABLE' || v.activeAllocationId !== null) {
            err(`Vehicle ${v.vehicleCode} is already reserved or unavailable.`);
          }
          return v;
        });
        qty = vehiclesToReserve.length;
      } else {
        const availUnits = store.rescueVehicles.filter(
          (v) => v.offerId === offer.offerId && v.availabilityStatus === 'AVAILABLE' && v.activeAllocationId === null
        );
        if (availUnits.length < qty) {
          err(`Requested vehicles (${qty}) exceeds available unreserved vehicles (${availUnits.length}).`);
        }
        vehiclesToReserve = availUnits.slice(0, qty);
      }
    } else if (qty > offer.availableQuantity) {
      err(`Allocated quantity (${qty}) exceeds available stock (${offer.availableQuantity}).`);
    }

    offer.availableQuantity -= qty;
    need.allocatedQuantity += qty;
    need.approvalStatus = need.allocatedQuantity >= need.totalQuantityRequired ? 'FULLY_ALLOCATED' : 'PARTIALLY_ALLOCATED';

    const region = (body.allocatedRegion || need.location).trim();
    const allocId = Math.max(0, ...store.allocations.map((a) => a.allocationId)) + 1;
    const alloc: InternalAllocation = {
      allocationId: allocId,
      needId: need.needId,
      offerId: offer.offerId,
      mainCoordinatorId: 1,
      allocatedQuantity: qty,
      allocatedRegion: region,
      vehicleType: isVehicle ? ((body.vehicleType || offer.vehicleType || 'Rescue Van').trim()) : null,
      vehicleCapacity: isVehicle ? ((body.vehicleCapacity || offer.vehicleCapacity || '').trim() || null) : null,
      reservedVehicleIds: vehiclesToReserve.map((v) => v.vehicleId),
      vehiclesReturned: false,
      returnedAt: null,
      allocationDate: new Date().toISOString(),
      status: 'CONFIRMED',
      remarks: body.remarks || null,
    };
    store.allocations.unshift(alloc);

    vehiclesToReserve.forEach((v) => {
      v.availabilityStatus = 'RESERVED';
      v.activeAllocationId = allocId;
    });

    // Auto-create Dispatch Task assigned to an available volunteer (matching area preferred)
    let selectedVol: InternalVolunteer | undefined;
    if (body.volunteerId) {
      selectedVol = store.volunteers.find((v) => v.volunteerId === Number(body.volunteerId));
      if (!selectedVol) err('Selected volunteer not found.', 404);
    } else {
      const availVols = store.volunteers.filter((v) => v.availabilityStatus.toUpperCase() === 'AVAILABLE');
      const pool = availVols.length ? availVols : store.volunteers;
      selectedVol =
        pool.find((v) => v.assignedArea && region.toLowerCase().includes(v.assignedArea.toLowerCase())) || pool[0];
    }

    if (selectedVol) {
      const volUser = store.users.find((u) => u.userId === selectedVol!.userId);
      const task: InternalDispatchTask = {
        taskId: Math.max(0, ...store.dispatchTasks.map((t) => t.taskId)) + 1,
        allocationId: alloc.allocationId,
        volunteerId: selectedVol.volunteerId,
        deliveryLocation: region,
        assignedQuantity: qty,
        status: 'ASSIGNED',
        vehicleType: alloc.vehicleType,
        vehicleCapacity: alloc.vehicleCapacity,
        operatorName: (body.operatorName || '').trim() || volUser?.fullName || null,
        vehicleReturnStatus: isVehicle ? 'RESERVED' : 'NOT_APPLICABLE',
        returnedAt: null,
        priority: need.priorityLevel,
        dueDate: defaultDueDate(need.priorityLevel),
        assignedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: body.remarks || `Auto-dispatched from Allocation #${alloc.allocationId}`,
      };
      store.dispatchTasks.unshift(task);
      alloc.status = 'DISPATCHED';
    }

    return mapAllocation(alloc);
  }
  if (method === 'get' && path === '/allocations') {
    if (caller!.role === 'ORGANIZATION') {
      const org = store.organizations.find((o) => o.userId === caller!.userId)!;
      return store.allocations
        .filter((a) => store.offers.find((o) => o.offerId === a.offerId)?.organizationId === org.organizationId)
        .map(mapAllocation);
    }
    if (caller!.role === 'FIELD_COORDINATOR') {
      const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
      return store.allocations
        .filter((a) => store.aidNeeds.find((n) => n.needId === a.needId)?.fieldCoordinatorId === fc.coordinatorId)
        .map(mapAllocation);
    }
    return store.allocations.map(mapAllocation);
  }

  function releaseVehicles(alloc: InternalAllocation, task: InternalDispatchTask, returnLocation?: string, remarks?: string) {
    if (alloc.vehiclesReturned) return;
    const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
    const units = store.rescueVehicles.filter(
      (v) => v.activeAllocationId === alloc.allocationId || alloc.reservedVehicleIds.includes(v.vehicleId)
    );
    units.forEach((v) => {
      v.availabilityStatus = 'AVAILABLE';
      v.activeAllocationId = null;
      if (returnLocation && returnLocation.trim()) v.currentLocation = returnLocation.trim();
    });
    const restored = units.length || alloc.allocatedQuantity;
    offer.availableQuantity = Math.min(offer.totalQuantity, offer.availableQuantity + restored);
    if (returnLocation && returnLocation.trim()) offer.currentLocation = returnLocation.trim();

    const now = new Date().toISOString();
    alloc.vehiclesReturned = true;
    alloc.returnedAt = now;
    alloc.status = 'COMPLETED';
    task.vehicleReturnStatus = 'RETURNED';
    task.returnedAt = now;
    task.status = 'COMPLETED';
    task.updatedAt = now;
    if (remarks && remarks.trim()) task.notes = remarks.trim();
  }

  function markVehiclesOnMission(task: InternalDispatchTask) {
    const alloc = store.allocations.find((a) => a.allocationId === task.allocationId);
    if (!alloc || alloc.vehiclesReturned) return;
    const offer = store.offers.find((o) => o.offerId === alloc.offerId);
    if (offer?.resourceCategory !== 'RESCUE_VEHICLE') return;
    task.vehicleReturnStatus = 'DEPLOYED';
    store.rescueVehicles
      .filter((v) => v.activeAllocationId === alloc.allocationId)
      .forEach((v) => {
        v.availabilityStatus = 'ON_MISSION';
      });
  }

  // VOLUNTEER & DISPATCH
  if (method === 'get' && path === '/volunteer/dashboard') {
    const vol = store.volunteers.find((v) => v.userId === caller!.userId)!;
    const tasks = store.dispatchTasks.filter((t) => t.volunteerId === vol.volunteerId);
    return {
      volunteerId: vol.volunteerId,
      fullName: caller!.fullName,
      skills: vol.skills,
      vehicleType: vol.vehicleType,
      assignedArea: vol.assignedArea,
      assignedTasks: tasks.length,
      pendingTasks: tasks.filter((t) => t.status === 'ASSIGNED').length,
      acceptedTasks: tasks.filter((t) => t.status === 'ACCEPTED' || t.status === 'PICKED_UP').length,
      inTransitTasks: tasks.filter((t) => t.status === 'IN_TRANSIT').length,
      completedDeliveries: tasks.filter((t) => t.status === 'DELIVERED' || t.status === 'COMPLETED').length,
    };
  }
  if (method === 'get' && path === '/volunteer/directory') {
    return store.volunteers.map((v) => {
      const u = store.users.find((x) => x.userId === v.userId)!;
      return { ...v, fullName: u.fullName, email: u.email, phone: u.phone };
    });
  }
  if (method === 'get' && path === '/volunteer/tasks') {
    const vol = store.volunteers.find((v) => v.userId === caller!.userId)!;
    return store.dispatchTasks.filter((t) => t.volunteerId === vol.volunteerId).map(mapTask);
  }
  const volAcceptMatch = path.match(/^\/volunteer\/tasks\/(\d+)\/accept$/);
  if ((method === 'put' || method === 'patch') && volAcceptMatch) {
    const id = Number(volAcceptMatch[1]);
    const task = store.dispatchTasks.find((t) => t.taskId === id);
    if (!task) err('Dispatch task not found.', 404);
    task.status = 'ACCEPTED';
    task.updatedAt = new Date().toISOString();
    markVehiclesOnMission(task);
    return mapTask(task);
  }
  if (method === 'post' && path === '/dispatch-tasks') {
    const alloc = store.allocations.find((a) => a.allocationId === Number(body.allocationId));
    if (!alloc) err('Allocation not found.', 404);
    const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
    const isVehicle = offer.resourceCategory === 'RESCUE_VEHICLE';
    const need = store.aidNeeds.find((n) => n.needId === alloc.needId);
    const priority: UrgencyLevel = body.priority || need?.priorityLevel || 'MEDIUM';
    const vol = store.volunteers.find((v) => v.volunteerId === Number(body.volunteerId));
    const volUser = vol ? store.users.find((u) => u.userId === vol.userId) : null;
    alloc.status = 'DISPATCHED';
    const task: InternalDispatchTask = {
      taskId: Math.max(0, ...store.dispatchTasks.map((t) => t.taskId)) + 1,
      allocationId: alloc.allocationId,
      volunteerId: Number(body.volunteerId),
      deliveryLocation: body.deliveryLocation,
      assignedQuantity: Number(body.assignedQuantity),
      status: 'ASSIGNED',
      vehicleType: alloc.vehicleType || offer.vehicleType,
      vehicleCapacity: alloc.vehicleCapacity || offer.vehicleCapacity,
      operatorName: (body.operatorName || '').trim() || volUser?.fullName || null,
      vehicleReturnStatus: isVehicle ? (alloc.vehiclesReturned ? 'RETURNED' : 'RESERVED') : 'NOT_APPLICABLE',
      returnedAt: null,
      priority,
      dueDate: body.dueDate || defaultDueDate(priority),
      assignedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: body.notes || null,
    };
    store.dispatchTasks.unshift(task);
    return mapTask(task);
  }
  if (method === 'get' && path === '/dispatch-tasks') {
    if (caller!.role === 'VOLUNTEER') {
      const vol = store.volunteers.find((v) => v.userId === caller!.userId)!;
      return store.dispatchTasks.filter((t) => t.volunteerId === vol.volunteerId).map(mapTask);
    }
    if (caller!.role === 'FIELD_COORDINATOR') {
      const fc = store.fieldCoordinators.find((f) => f.userId === caller!.userId)!;
      return store.dispatchTasks
        .filter((t) => {
          const alloc = store.allocations.find((a) => a.allocationId === t.allocationId);
          const need = alloc ? store.aidNeeds.find((n) => n.needId === alloc.needId) : null;
          return need?.fieldCoordinatorId === fc.coordinatorId;
        })
        .map(mapTask);
    }
    return store.dispatchTasks.map(mapTask);
  }
  const taskStatusMatch = path.match(/^\/dispatch-tasks\/(\d+)\/status$/);
  if ((method === 'put' || method === 'patch') && taskStatusMatch) {
    const id = Number(taskStatusMatch[1]);
    const task = store.dispatchTasks.find((t) => t.taskId === id);
    if (!task) err('Dispatch task not found.', 404);
    task.status = body.status.toUpperCase();
    if (body.remarks) task.notes = body.remarks;
    task.updatedAt = new Date().toISOString();
    if (['ACCEPTED', 'PICKED_UP', 'IN_TRANSIT'].includes(task.status)) {
      markVehiclesOnMission(task);
    }
    if (task.status === 'DELIVERED' || task.status === 'COMPLETED') {
      const alloc = store.allocations.find((a) => a.allocationId === task.allocationId);
      const offer = alloc ? store.offers.find((o) => o.offerId === alloc.offerId) : null;
      const isVehicle = offer?.resourceCategory === 'RESCUE_VEHICLE';
      const hasAck = store.acknowledgements.some((a) => a.taskId === task.taskId);
      if (alloc) {
        alloc.status = isVehicle ? (alloc.vehiclesReturned && hasAck ? 'COMPLETED' : 'DISPATCHED') : (hasAck ? 'COMPLETED' : 'DISPATCHED');
      }
    }
    return mapTask(task);
  }
  const taskReturnMatch = path.match(/^\/dispatch-tasks\/(\d+)\/return$/);
  if ((method === 'post' || method === 'put' || method === 'patch') && taskReturnMatch) {
    const id = Number(taskReturnMatch[1]);
    const task = store.dispatchTasks.find((t) => t.taskId === id);
    if (!task) err('Dispatch task not found.', 404);
    const alloc = store.allocations.find((a) => a.allocationId === task.allocationId)!;
    const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
    if (offer.resourceCategory !== 'RESCUE_VEHICLE') {
      err('Vehicle return tracking applies only to Rescue Vehicle allocations.');
    }
    releaseVehicles(alloc, task, body.returnLocation, body.remarks);
    return mapTask(task);
  }

  // DELIVERY ACKNOWLEDGEMENTS
  if (method === 'post' && path === '/delivery-acknowledgements') {
    const task = store.dispatchTasks.find((t) => t.taskId === Number(body.taskId));
    if (!task) err('Dispatch task not found.', 404);
    if (store.acknowledgements.some((a) => a.taskId === task.taskId)) {
      err(`Delivery acknowledgement already exists for Task #${task.taskId}.`);
    }
    const alloc = store.allocations.find((a) => a.allocationId === task.allocationId)!;
    const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
    const isVehicle = offer.resourceCategory === 'RESCUE_VEHICLE';

    task.status = isVehicle ? 'COMPLETED' : 'DELIVERED';
    task.updatedAt = new Date().toISOString();

    const returned = isVehicle ? Boolean(body.vehicleReturned || body.vehicleReturnStatus === 'RETURNED') : null;
    if (isVehicle && returned) {
      releaseVehicles(alloc, task, body.returnLocation, body.remarks);
    } else if (!isVehicle) {
      alloc.status = 'COMPLETED';
    }

    const ack: InternalAck = {
      acknowledgementId: Math.max(0, ...store.acknowledgements.map((a) => a.acknowledgementId)) + 1,
      taskId: task.taskId,
      acknowledgedAt: new Date().toISOString(),
      recipientName: body.recipientName,
      completionStatus: isVehicle ? 'RESCUE_COMPLETED' : (body.completionStatus || 'DELIVERED'),
      deliveredQuantity: isVehicle ? null : (body.deliveredQuantity !== undefined ? Number(body.deliveredQuantity) : task.assignedQuantity),
      vehicleReturned: returned,
      vehicleReturnStatus: isVehicle ? (returned ? 'RETURNED' : 'PENDING_RETURN') : 'NOT_APPLICABLE',
      remarks: body.remarks || null,
      confirmedByCoordinator: true,
    };
    store.acknowledgements.unshift(ack);
    const vol = store.volunteers.find((v) => v.volunteerId === task.volunteerId)!;
    const volUser = store.users.find((u) => u.userId === vol.userId)!;
    return {
      ...ack,
      returnLocation: isVehicle && returned ? (body.returnLocation?.trim() || offer.currentLocation || null) : null,
      deliveryLocation: task.deliveryLocation,
      volunteerName: volUser.fullName,
      resourceType: offer.resourceType,
      resourceCategory: offer.resourceCategory,
    };
  }
  if (method === 'get' && path === '/delivery-acknowledgements') {
    return store.acknowledgements.map((ack) => {
      const task = store.dispatchTasks.find((t) => t.taskId === ack.taskId)!;
      const alloc = store.allocations.find((a) => a.allocationId === task.allocationId)!;
      const offer = store.offers.find((o) => o.offerId === alloc.offerId)!;
      const vol = store.volunteers.find((v) => v.volunteerId === task.volunteerId)!;
      const volUser = store.users.find((u) => u.userId === vol.userId)!;
      return {
        ...ack,
        returnLocation: offer.resourceCategory === 'RESCUE_VEHICLE' && ack.vehicleReturned ? (offer.currentLocation || null) : null,
        deliveryLocation: task.deliveryLocation,
        volunteerName: volUser.fullName,
        resourceType: offer.resourceType,
        resourceCategory: offer.resourceCategory,
      };
    });
  }

  err(`Endpoint not found: ${method.toUpperCase()} ${path}`, 404);
}
