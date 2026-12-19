-- ReliefLink Optional Academic Demo Seed Data
-- Demo Password for ALL seeded accounts: Relief@2026
-- Note: DemoPasswordMigrationRunner automatically encodes the placeholder hash with BCrypt('Relief@2026') on Spring Boot startup.

USE relieflink_db;

-- 1. Seed Core Accounts
INSERT INTO Users (user_id, full_name, email, password_hash, phone, role, area, email_verified, assigned_coordinator_id) VALUES
(1, 'Dr. Meera Krishnan', 'admin@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0100', 'ADMIN', 'Central HQ', TRUE, NULL),
(2, 'Arjun Sen', 'main.coord@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0101', 'MAIN_COORDINATOR', 'Regional Command', TRUE, NULL),
(3, 'Priya Nair', 'field.north@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0102', 'FIELD_COORDINATOR', 'North River Basin', TRUE, NULL),
(4, 'David Morales', 'field.east@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0103', 'FIELD_COORDINATOR', 'East Valley District', TRUE, NULL),
(5, 'Hannah Brooks', 'field.south@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0104', 'FIELD_COORDINATOR', 'South Valley District', TRUE, NULL),
(6, 'Clara Vance (MercyMed)', 'mercymed@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0201', 'ORGANIZATION', 'Central Depot', TRUE, NULL),
(7, 'Samuel Okafor (AquaAid)', 'aquaaid@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0202', 'ORGANIZATION', 'Harbor Warehouse', TRUE, NULL),
(8, 'Nadia Patel (CivicShelter)', 'civicshelter@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0203', 'ORGANIZATION', 'West Logistics Park', TRUE, NULL),
(9, 'Lucas Meyer', 'volunteer.lucas@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0301', 'VOLUNTEER', 'North River Basin', TRUE, NULL),
(10, 'Sana Al-Mansoor', 'volunteer.sana@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0302', 'VOLUNTEER', 'East Valley District', TRUE, NULL),
(11, 'Elena Rostova', 'community.elena@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0401', 'COMMUNITY_USER', 'North River Basin', TRUE, NULL),
(12, 'Rohan Verma', 'community.rohan@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0402', 'COMMUNITY_USER', 'East Valley District', TRUE, NULL),
(13, 'Grace Lin', 'community.grace@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0403', 'COMMUNITY_USER', 'South Valley District', TRUE, NULL),
(14, 'Marcus Chen', 'field.central@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0105', 'FIELD_COORDINATOR', 'Central District', TRUE, NULL),
(15, 'Amara Osei', 'community.amara@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0404', 'COMMUNITY_USER', 'Central District', TRUE, NULL);

-- 2. Admin
INSERT INTO Admin (admin_id, user_id, department, office_title) VALUES
(1, 1, 'Organization Verification & Governance', 'Chief Verification Officer');

-- 3. Main_Coordinator
INSERT INTO Main_Coordinator (main_coordinator_id, user_id, command_center, jurisdiction) VALUES
(1, 2, 'Regional Emergency Operations Center', 'Metropolitan & Valley Districts');

-- 4. Field_Coordinator
INSERT INTO Field_Coordinator (coordinator_id, user_id, main_coordinator_id, assigned_area, office_location, active) VALUES
(1, 3, 1, 'North River Basin', 'North Civic Annex, Sector 4', TRUE),
(2, 4, 1, 'East Valley District', 'East Valley Community Hall', TRUE),
(3, 5, 1, 'South Valley District', 'South Valley Municipal Station', TRUE),
(4, 14, 1, 'Central District', 'Central District Civic Center', TRUE);

-- Assign Community Users to area Field Coordinators
UPDATE Users SET assigned_coordinator_id = 1 WHERE user_id = 11;
UPDATE Users SET assigned_coordinator_id = 2 WHERE user_id = 12;
UPDATE Users SET assigned_coordinator_id = 3 WHERE user_id = 13;
UPDATE Users SET assigned_coordinator_id = 4 WHERE user_id = 15;

-- 5. Organization
INSERT INTO Organization (organization_id, user_id, organization_name, registration_number, organization_type, address, contact_person, verification_status, verified_by_admin_id, verification_remarks, verified_at) VALUES
(1, 6, 'MercyMed Humanitarian Supply', 'NIT-904812-M', 'Medical & Trauma NGO', '412 Harbor Industrial Way', 'Clara Vance', 'APPROVED', 1, 'Verified against national NGO registry.', NOW()),
(2, 7, 'AquaAid Clean Water Initiative', 'NIT-773190-W', 'WASH & Potable Water NGO', '88 Dockside Road', 'Samuel Okafor', 'APPROVED', 1, 'Active municipal water partner verified.', NOW()),
(3, 8, 'CivicShelter Relief Trust', 'NIT-618204-S', 'Temporary Shelter & Bedding', '19 West Logistics Park', 'Nadia Patel', 'PENDING', NULL, 'Awaiting NIT document cross-check.', NULL);

-- 6. Resource_Offer (5 resource categories preserved & extended)
INSERT INTO Resource_Offer (offer_id, organization_id, resource_type, resource_category, description, unit, total_quantity, available_quantity, expiry_date, storage_location, vehicle_type, vehicle_capacity, current_location, remarks, status) VALUES
(1, 1, 'Medical Kits', 'CONSUMABLE', 'Trauma & first-aid field kits with sterile dressings', 'Kits', 400, 320, DATE_ADD(CURDATE(), INTERVAL 180 DAY), 'Central Depot - Bay A', NULL, NULL, NULL, 'Sterile sealed medical batches.', 'PARTIALLY_ALLOCATED'),
(2, 1, 'Oral Rehydration Packs', 'CONSUMABLE', 'WHO-grade electrolyte sachets (box of 50)', 'Boxes', 250, 250, DATE_ADD(CURDATE(), INTERVAL 240 DAY), 'Central Depot - Bay A', NULL, NULL, NULL, 'Ready for dispatch.', 'AVAILABLE'),
(3, 2, 'Drinking Water', 'CONSUMABLE', 'Sealed 20L potable emergency water jerrycans', 'Jerrycans', 600, 480, DATE_ADD(CURDATE(), INTERVAL 90 DAY), 'Harbor Warehouse - Bay 2', NULL, NULL, NULL, 'Municipal potable tested.', 'PARTIALLY_ALLOCATED'),
(4, 2, 'Water Purification Tablets', 'CONSUMABLE', 'Chlorine purification strips for 1000L per pack', 'Packs', 300, 300, DATE_ADD(CURDATE(), INTERVAL 365 DAY), 'Harbor Warehouse - Bay 3', NULL, NULL, NULL, 'Long shelf-life strips.', 'AVAILABLE'),
(5, 1, 'Expired Saline Batch', 'CONSUMABLE', 'Legacy saline cartons past shelf window', 'Cartons', 50, 50, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'Central Depot - Quarantine', NULL, NULL, NULL, 'Past expiry; excluded from allocation.', 'EXPIRED'),
(6, 1, 'Food Packets', 'FOOD_PACKETS', 'Ready-to-eat sealed nutrition meal packets (24h family pack)', 'Packets', 500, 500, DATE_ADD(CURDATE(), INTERVAL 120 DAY), 'Central Depot - Bay B', NULL, NULL, NULL, 'Store dry below 30C.', 'AVAILABLE'),
(7, 2, 'Rescue Vehicles', 'RESCUE_VEHICLE', 'All-terrain emergency rescue vans for flood evacuation', 'Vehicles', 3, 3, NULL, NULL, 'Rescue Van', '10 passengers / 2 stretchers', 'Harbor Warehouse Bay 1', 'Fueled and crew-ready.', 'AVAILABLE'),
(8, 1, 'Rescue Vehicles', 'RESCUE_VEHICLE', 'Equipped ALS emergency ambulances', 'Vehicles', 2, 2, NULL, NULL, 'Ambulance', '2 patients / ALS gear', 'Central Depot Ambulance Bay', '24x7 dispatch standby.', 'AVAILABLE');

-- 6b. Rescue_Vehicle individual unit tracking
INSERT INTO Rescue_Vehicle (vehicle_id, offer_id, vehicle_code, vehicle_type, capacity, current_location, availability_status, active_allocation_id, remarks) VALUES
(1, 7, 'RV-7-01', 'Rescue Van', '10 passengers / 2 stretchers', 'Harbor Warehouse Bay 1', 'AVAILABLE', NULL, '4x4 equipped'),
(2, 7, 'RV-7-02', 'Rescue Van', '10 passengers / 2 stretchers', 'Harbor Warehouse Bay 1', 'AVAILABLE', NULL, 'Winch & tow hook'),
(3, 7, 'RV-7-03', 'Rescue Van', '10 passengers / 2 stretchers', 'Harbor Warehouse Bay 1', 'AVAILABLE', NULL, 'Radio dispatch unit'),
(4, 8, 'RV-8-01', 'Ambulance', '2 patients / ALS gear', 'Central Depot Ambulance Bay', 'AVAILABLE', NULL, 'Oxygen & defibrillator'),
(5, 8, 'RV-8-02', 'Ambulance', '2 patients / ALS gear', 'Central Depot Ambulance Bay', 'AVAILABLE', NULL, 'Trauma stabilization kit');

-- 7. Aid_Need
INSERT INTO Aid_Need (need_id, main_coordinator_id, field_coordinator_id, need_description, resource_type, location, urgency, priority_level, priority_score, affected_people, total_quantity_required, allocated_quantity, approval_status, coordinator_remarks, approval_date) VALUES
(1, 1, 1, 'Flooded riverside blocks require immediate potable water supply for 340 displaced residents.', 'Drinking Water', 'North River Basin', 'CRITICAL', 'CRITICAL', 94, 340, 180, 120, 'PARTIALLY_ALLOCATED', 'Approved for phased water jerrycan dispatch.', NOW()),
(2, 1, 2, 'East Valley clinic triage post needs trauma and wound-care kits following storm surge.', 'Medical Kits', 'East Valley District', 'HIGH', 'HIGH', 78, 120, 80, 80, 'FULLY_ALLOCATED', 'Fully allocated from MercyMed central depot.', NOW());

-- 8. Community_Request
INSERT INTO Community_Request (request_id, user_id, assigned_coordinator_id, aid_need_id, resource_type, required_quantity, affected_people, location, urgency, severity, description, status, escalation_status, field_notes, duplicate_warning, verified_at, escalated_at) VALUES
(1, 11, 1, 1, 'Drinking Water', 180, 340, 'North River Basin - Block C', 'CRITICAL', 'SEVERE', 'Municipal water mains submerged after levee overflow; 340 residents without clean drinking water.', 'APPROVED', 'APPROVED', 'Confirmed on-site by ward team; consolidated for central escalation.', FALSE, NOW(), NOW()),
(2, 12, 2, 2, 'Medical Kits', 80, 120, 'East Valley District - Sector 2 Clinic', 'HIGH', 'HIGH', 'East Valley shelter clinic running low on sterile bandages and antiseptic kits.', 'APPROVED', 'APPROVED', 'Verified with clinic nurse station.', FALSE, NOW(), NOW()),
(3, 13, 3, NULL, 'Food Rations', 150, 210, 'South Valley District - School Shelter', 'HIGH', 'HIGH', '210 evacuees housed at Valley High School require ready-to-eat dry rations for 48 hours.', 'VERIFIED', 'ESCALATED', 'Field verification complete; ready for Main Coordinator approval and allocation.', FALSE, NOW(), NOW()),
(4, 11, 1, NULL, 'Drinking Water', 60, 95, 'North River Basin - Block C', 'HIGH', 'MODERATE', 'Follow-up request for clean drinking water jerrycans near Block C community hall.', 'PENDING', 'NONE', NULL, TRUE, NULL, NULL);

UPDATE Community_Request SET potential_duplicate_of_id = 1 WHERE request_id = 4;
UPDATE Aid_Need SET source_request_id = 1 WHERE need_id = 1;
UPDATE Aid_Need SET source_request_id = 2 WHERE need_id = 2;

-- 9. Allocation
INSERT INTO Allocation (allocation_id, need_id, offer_id, main_coordinator_id, allocated_quantity, allocated_region, status, remarks) VALUES
(1, 1, 3, 1, 120, 'North River Basin', 'DISPATCHED', 'Initial 120 jerrycans dispatched to Block C staging point.'),
(2, 2, 1, 1, 80, 'East Valley District', 'COMPLETED', 'Complete 80 trauma kits allocated to Sector 2 clinic.');

-- 10. Volunteer
INSERT INTO Volunteer (volunteer_id, user_id, skills, availability_status, assigned_area, vehicle_type, emergency_contact) VALUES
(1, 9, 'Heavy Utility Driving, First Aid', 'ON_DUTY', 'North River Basin', '4x4 Relief Van', '+1-555-0901'),
(2, 10, 'Medical Logistics, Radio Operations', 'AVAILABLE', 'East Valley District', 'Cargo Pickup', '+1-555-0902');

-- 11. Dispatch_Task
INSERT INTO Dispatch_Task (task_id, allocation_id, volunteer_id, delivery_location, assigned_quantity, priority, due_date, status, notes) VALUES
(1, 1, 1, 'North River Basin - Block C Staging Point', 120, 'CRITICAL', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'IN_TRANSIT', 'Departed Harbor Warehouse at 07:30.'),
(2, 2, 2, 'East Valley District - Sector 2 Clinic', 80, 'HIGH', CURDATE(), 'DELIVERED', 'Handed over directly to clinic supervisor.');

-- 12. Delivery_Acknowledgement
INSERT INTO Delivery_Acknowledgement (acknowledgement_id, task_id, recipient_name, completion_status, delivered_quantity, vehicle_returned, vehicle_return_status, remarks, confirmed_by_coordinator) VALUES
(1, 2, 'Nurse Carla Diaz (Pier 2 Triage)', 'DELIVERED', 80, NULL, 'NOT_APPLICABLE', 'All 80 medical kits received intact and logged.', TRUE);
