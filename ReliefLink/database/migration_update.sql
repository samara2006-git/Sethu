-- ReliefLink Safe Migration Script for Existing MySQL Databases
-- Run this in MySQL Workbench if relieflink_db already exists with older ENUM definitions.

USE relieflink_db;

-- 1. Expand Aid_Need.approval_status ENUM and migrate FULFILLED -> FULLY_ALLOCATED
ALTER TABLE Aid_Need
  MODIFY COLUMN approval_status ENUM(
    'PENDING',
    'APPROVED',
    'PARTIALLY_ALLOCATED',
    'FULLY_ALLOCATED',
    'FULFILLED',
    'REJECTED'
  ) NOT NULL DEFAULT 'PENDING';

UPDATE Aid_Need
  SET approval_status = 'FULLY_ALLOCATED'
  WHERE approval_status = 'FULFILLED'
     OR (approval_status IN ('APPROVED', 'PARTIALLY_ALLOCATED') AND allocated_quantity >= total_quantity_required);

UPDATE Aid_Need
  SET approval_status = 'PARTIALLY_ALLOCATED'
  WHERE approval_status = 'APPROVED'
    AND allocated_quantity > 0
    AND allocated_quantity < total_quantity_required;

ALTER TABLE Aid_Need
  MODIFY COLUMN approval_status ENUM(
    'PENDING',
    'APPROVED',
    'PARTIALLY_ALLOCATED',
    'FULLY_ALLOCATED',
    'REJECTED'
  ) NOT NULL DEFAULT 'PENDING';

-- 2. Expand Allocation.status ENUM and migrate ALLOCATED/DELIVERED -> CONFIRMED/COMPLETED
ALTER TABLE Allocation
  MODIFY COLUMN status ENUM(
    'PENDING',
    'ALLOCATED',
    'CONFIRMED',
    'DISPATCHED',
    'DELIVERED',
    'COMPLETED',
    'CANCELLED'
  ) NOT NULL DEFAULT 'CONFIRMED';

UPDATE Allocation SET status = 'CONFIRMED' WHERE status = 'ALLOCATED';
UPDATE Allocation SET status = 'COMPLETED' WHERE status = 'DELIVERED';

ALTER TABLE Allocation
  MODIFY COLUMN status ENUM(
    'PENDING',
    'CONFIRMED',
    'DISPATCHED',
    'COMPLETED',
    'CANCELLED'
  ) NOT NULL DEFAULT 'CONFIRMED';

-- 3. Add priority and due_date columns to Dispatch_Task if missing
ALTER TABLE Dispatch_Task
  ADD COLUMN IF NOT EXISTS priority ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL DEFAULT 'MEDIUM' AFTER assigned_quantity,
  ADD COLUMN IF NOT EXISTS due_date DATE NULL AFTER priority;

-- 4. Standardize East Valley District area name and ensure all 4 Field Coordinators exist
UPDATE Users SET area = 'East Valley District' WHERE area = 'East Coastal Ward';
UPDATE Field_Coordinator SET assigned_area = 'East Valley District', office_location = 'East Valley Community Hall' WHERE assigned_area = 'East Coastal Ward';
UPDATE Aid_Need SET location = 'East Valley District' WHERE location = 'East Coastal Ward';
UPDATE Community_Request SET location = REPLACE(location, 'East Coastal Ward', 'East Valley District') WHERE location LIKE '%East Coastal Ward%';
UPDATE Allocation SET allocated_region = 'East Valley District' WHERE allocated_region = 'East Coastal Ward';
UPDATE Volunteer SET assigned_area = 'East Valley District' WHERE assigned_area = 'East Coastal Ward';
UPDATE Dispatch_Task SET delivery_location = REPLACE(delivery_location, 'East Coastal Ward', 'East Valley District') WHERE delivery_location LIKE '%East Coastal Ward%';

-- Insert missing Field Coordinator accounts (passwords are BCrypt-encoded by DemoPasswordMigrationRunner on startup)
INSERT IGNORE INTO Users (full_name, email, password_hash, phone, role, area, email_verified, assigned_coordinator_id) VALUES
('Priya Nair', 'field.north@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0102', 'FIELD_COORDINATOR', 'North River Basin', TRUE, NULL),
('David Morales', 'field.east@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0103', 'FIELD_COORDINATOR', 'East Valley District', TRUE, NULL),
('Hannah Brooks', 'field.south@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0104', 'FIELD_COORDINATOR', 'South Valley District', TRUE, NULL),
('Marcus Chen', 'field.central@relieflink.org', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0105', 'FIELD_COORDINATOR', 'Central District', TRUE, NULL);

INSERT IGNORE INTO Field_Coordinator (user_id, main_coordinator_id, assigned_area, office_location, active)
SELECT u.user_id, mc.main_coordinator_id, 'North River Basin', 'North Civic Annex, Sector 4', TRUE
FROM Users u CROSS JOIN (SELECT main_coordinator_id FROM Main_Coordinator ORDER BY main_coordinator_id LIMIT 1) mc
WHERE u.email = 'field.north@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM Field_Coordinator fc WHERE fc.user_id = u.user_id OR LOWER(fc.assigned_area) = 'north river basin');

INSERT IGNORE INTO Field_Coordinator (user_id, main_coordinator_id, assigned_area, office_location, active)
SELECT u.user_id, mc.main_coordinator_id, 'East Valley District', 'East Valley Community Hall', TRUE
FROM Users u CROSS JOIN (SELECT main_coordinator_id FROM Main_Coordinator ORDER BY main_coordinator_id LIMIT 1) mc
WHERE u.email = 'field.east@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM Field_Coordinator fc WHERE fc.user_id = u.user_id OR LOWER(fc.assigned_area) = 'east valley district');

INSERT IGNORE INTO Field_Coordinator (user_id, main_coordinator_id, assigned_area, office_location, active)
SELECT u.user_id, mc.main_coordinator_id, 'South Valley District', 'South Valley Municipal Station', TRUE
FROM Users u CROSS JOIN (SELECT main_coordinator_id FROM Main_Coordinator ORDER BY main_coordinator_id LIMIT 1) mc
WHERE u.email = 'field.south@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM Field_Coordinator fc WHERE fc.user_id = u.user_id OR LOWER(fc.assigned_area) = 'south valley district');

INSERT IGNORE INTO Field_Coordinator (user_id, main_coordinator_id, assigned_area, office_location, active)
SELECT u.user_id, mc.main_coordinator_id, 'Central District', 'Central District Civic Center', TRUE
FROM Users u CROSS JOIN (SELECT main_coordinator_id FROM Main_Coordinator ORDER BY main_coordinator_id LIMIT 1) mc
WHERE u.email = 'field.central@relieflink.org'
  AND NOT EXISTS (SELECT 1 FROM Field_Coordinator fc WHERE fc.user_id = u.user_id OR LOWER(fc.assigned_area) = 'central district');

-- 5. Add VERIFIED_AND_ESCALATED / APPROVED statuses and escalation_status column on Community_Request
ALTER TABLE Community_Request
  MODIFY COLUMN status ENUM('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'VERIFIED_AND_ESCALATED', 'ESCALATED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN IF NOT EXISTS escalation_status ENUM('NONE', 'ESCALATED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'NONE' AFTER status;

-- Ensure any existing VERIFIED requests remain visible to the Main Coordinator
UPDATE Community_Request
  SET escalation_status = 'ESCALATED',
      verified_at = COALESCE(verified_at, NOW()),
      escalated_at = COALESCE(escalated_at, verified_at, NOW())
  WHERE status = 'VERIFIED' AND aid_need_id IS NULL AND escalation_status = 'NONE';

UPDATE Community_Request
  SET escalation_status = 'ESCALATED',
      escalated_at = COALESCE(escalated_at, verified_at, NOW())
  WHERE status IN ('ESCALATED', 'VERIFIED_AND_ESCALATED') AND escalation_status = 'NONE';

UPDATE Community_Request
  SET escalation_status = 'REJECTED'
  WHERE status = 'REJECTED' AND escalation_status = 'NONE';

-- 6. Add source_request_id reference column on Aid_Need to link back to original Community_Request and prevent duplicates
ALTER TABLE Aid_Need
  ADD COLUMN IF NOT EXISTS source_request_id BIGINT NULL UNIQUE AFTER field_coordinator_id;

UPDATE Aid_Need n
  JOIN (
    SELECT aid_need_id, MIN(request_id) AS first_request_id
    FROM Community_Request
    WHERE aid_need_id IS NOT NULL
    GROUP BY aid_need_id
  ) cr ON cr.aid_need_id = n.need_id
  SET n.source_request_id = cr.first_request_id
  WHERE n.source_request_id IS NULL;

-- Note: Run once on existing databases if fk_need_source_request does not yet exist:
-- ALTER TABLE Aid_Need ADD CONSTRAINT fk_need_source_request FOREIGN KEY (source_request_id) REFERENCES Community_Request(request_id) ON DELETE SET NULL;

-- 7. Support Food Packets & Rescue Vehicles categories plus Rescue_Vehicle unit tracking
ALTER TABLE Resource_Offer
  ADD COLUMN IF NOT EXISTS resource_category VARCHAR(40) NOT NULL DEFAULT 'CONSUMABLE' AFTER resource_type,
  ADD COLUMN IF NOT EXISTS storage_location VARCHAR(180) NULL AFTER expiry_date,
  ADD COLUMN IF NOT EXISTS vehicle_type VARCHAR(80) NULL AFTER storage_location,
  ADD COLUMN IF NOT EXISTS vehicle_capacity VARCHAR(120) NULL AFTER vehicle_type,
  ADD COLUMN IF NOT EXISTS current_location VARCHAR(180) NULL AFTER vehicle_capacity,
  ADD COLUMN IF NOT EXISTS remarks VARCHAR(400) NULL AFTER current_location,
  MODIFY COLUMN status ENUM('AVAILABLE', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED', 'PARTIALLY_RESERVED', 'RESERVED', 'EXPIRED') NOT NULL DEFAULT 'AVAILABLE';

UPDATE Resource_Offer
  SET resource_category = 'FOOD_PACKETS'
  WHERE LOWER(resource_type) LIKE '%food packet%';

UPDATE Resource_Offer
  SET resource_category = 'RESCUE_VEHICLE'
  WHERE LOWER(resource_type) LIKE '%rescue vehicle%'
     OR LOWER(resource_type) LIKE '%ambulance%'
     OR LOWER(resource_type) LIKE '%rescue van%';

ALTER TABLE Allocation
  ADD COLUMN IF NOT EXISTS vehicle_type VARCHAR(80) NULL AFTER allocated_region,
  ADD COLUMN IF NOT EXISTS vehicle_capacity VARCHAR(120) NULL AFTER vehicle_type,
  ADD COLUMN IF NOT EXISTS reserved_vehicle_ids VARCHAR(255) NULL AFTER vehicle_capacity,
  ADD COLUMN IF NOT EXISTS vehicles_returned BOOLEAN NOT NULL DEFAULT FALSE AFTER reserved_vehicle_ids,
  ADD COLUMN IF NOT EXISTS returned_at TIMESTAMP NULL AFTER vehicles_returned;

CREATE TABLE IF NOT EXISTS Rescue_Vehicle (
    vehicle_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    offer_id BIGINT NOT NULL,
    vehicle_code VARCHAR(80) NOT NULL UNIQUE,
    vehicle_type VARCHAR(80) NOT NULL,
    capacity VARCHAR(120) NULL,
    current_location VARCHAR(180) NULL,
    availability_status ENUM('AVAILABLE', 'RESERVED', 'ON_MISSION', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
    active_allocation_id BIGINT NULL,
    remarks VARCHAR(300) NULL,
    CONSTRAINT fk_rv_offer FOREIGN KEY (offer_id) REFERENCES Resource_Offer(offer_id) ON DELETE CASCADE,
    CONSTRAINT fk_rv_alloc FOREIGN KEY (active_allocation_id) REFERENCES Allocation(allocation_id) ON DELETE SET NULL,
    INDEX idx_rv_offer_status (offer_id, availability_status)
) ENGINE=InnoDB;

ALTER TABLE Dispatch_Task
  MODIFY COLUMN status ENUM('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'ASSIGNED',
  ADD COLUMN IF NOT EXISTS vehicle_type VARCHAR(80) NULL AFTER status,
  ADD COLUMN IF NOT EXISTS vehicle_capacity VARCHAR(120) NULL AFTER vehicle_type,
  ADD COLUMN IF NOT EXISTS operator_name VARCHAR(120) NULL AFTER vehicle_capacity,
  ADD COLUMN IF NOT EXISTS vehicle_return_status ENUM('NOT_APPLICABLE', 'RESERVED', 'DEPLOYED', 'RETURNED') NOT NULL DEFAULT 'NOT_APPLICABLE' AFTER operator_name,
  ADD COLUMN IF NOT EXISTS returned_at TIMESTAMP NULL AFTER vehicle_return_status;

ALTER TABLE Delivery_Acknowledgement
  ADD COLUMN IF NOT EXISTS completion_status VARCHAR(40) NOT NULL DEFAULT 'DELIVERED' AFTER recipient_name,
  ADD COLUMN IF NOT EXISTS delivered_quantity INT NULL AFTER completion_status,
  ADD COLUMN IF NOT EXISTS vehicle_returned BOOLEAN NULL AFTER delivered_quantity,
  ADD COLUMN IF NOT EXISTS vehicle_return_status VARCHAR(40) NULL AFTER vehicle_returned;

