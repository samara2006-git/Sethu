-- Optional Spring Boot Demo Data (All seeded roles; Password: Relief@2026)
INSERT IGNORE INTO Users (user_id, full_name, email, password_hash, phone, role, area, email_verified, assigned_coordinator_id) VALUES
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

INSERT IGNORE INTO Admin (admin_id, user_id, department, office_title) VALUES
(1, 1, 'Organization Verification & Governance', 'Chief Verification Officer');

INSERT IGNORE INTO Main_Coordinator (main_coordinator_id, user_id, command_center, jurisdiction) VALUES
(1, 2, 'Regional Emergency Operations Center', 'Metropolitan & Valley Districts');

INSERT IGNORE INTO Field_Coordinator (coordinator_id, user_id, main_coordinator_id, assigned_area, office_location, active) VALUES
(1, 3, 1, 'North River Basin', 'North Civic Annex, Sector 4', TRUE),
(2, 4, 1, 'East Valley District', 'East Valley Community Hall', TRUE),
(3, 5, 1, 'South Valley District', 'South Valley Municipal Station', TRUE),
(4, 14, 1, 'Central District', 'Central District Civic Center', TRUE);

UPDATE Users SET assigned_coordinator_id = 1 WHERE user_id = 11 AND assigned_coordinator_id IS NULL;
UPDATE Users SET assigned_coordinator_id = 2 WHERE user_id = 12 AND assigned_coordinator_id IS NULL;
UPDATE Users SET assigned_coordinator_id = 3 WHERE user_id = 13 AND assigned_coordinator_id IS NULL;
UPDATE Users SET assigned_coordinator_id = 4 WHERE user_id = 15 AND assigned_coordinator_id IS NULL;

INSERT IGNORE INTO Organization (organization_id, user_id, organization_name, registration_number, organization_type, address, contact_person, verification_status, verified_by_admin_id, verification_remarks, verified_at) VALUES
(1, 6, 'MercyMed Humanitarian Supply', 'NIT-904812-M', 'Medical & Trauma NGO', '412 Harbor Industrial Way', 'Clara Vance', 'APPROVED', 1, 'Verified against national NGO registry.', NOW()),
(2, 7, 'AquaAid Clean Water Initiative', 'NIT-773190-W', 'WASH & Potable Water NGO', '88 Dockside Road', 'Samuel Okafor', 'APPROVED', 1, 'Active municipal water partner verified.', NOW()),
(3, 8, 'CivicShelter Relief Trust', 'NIT-618204-S', 'Temporary Shelter & Bedding', '19 West Logistics Park', 'Nadia Patel', 'PENDING', NULL, 'Awaiting NIT document cross-check.', NULL);

INSERT IGNORE INTO Volunteer (volunteer_id, user_id, skills, availability_status, assigned_area, vehicle_type, emergency_contact) VALUES
(1, 9, 'Heavy Utility Driving, First Aid', 'AVAILABLE', 'North River Basin', '4x4 Relief Van', '+1-555-0901'),
(2, 10, 'Medical Logistics, Radio Operations', 'AVAILABLE', 'East Valley District', 'Cargo Pickup', '+1-555-0902');
