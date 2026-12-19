-- Spring Boot SQL Schema (relieflink_db)
-- For MySQL Workbench execution, see /ReliefLink/database/schema.sql

CREATE TABLE IF NOT EXISTS Users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role ENUM('ADMIN', 'ORGANIZATION', 'MAIN_COORDINATOR', 'FIELD_COORDINATOR', 'VOLUNTEER', 'COMMUNITY_USER') NOT NULL,
    area VARCHAR(120),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_token VARCHAR(120),
    assigned_coordinator_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Admin (
    admin_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    department VARCHAR(120) NOT NULL,
    office_title VARCHAR(120) NOT NULL,
    CONSTRAINT fk_sb_admin_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Main_Coordinator (
    main_coordinator_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    command_center VARCHAR(150) NOT NULL,
    jurisdiction VARCHAR(150) NOT NULL,
    CONSTRAINT fk_sb_main_coord_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Field_Coordinator (
    coordinator_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    main_coordinator_id BIGINT NOT NULL,
    assigned_area VARCHAR(120) NOT NULL UNIQUE,
    office_location VARCHAR(180),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_sb_field_coord_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_sb_field_coord_main FOREIGN KEY (main_coordinator_id) REFERENCES Main_Coordinator(main_coordinator_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Organization (
    organization_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    organization_name VARCHAR(180) NOT NULL,
    registration_number VARCHAR(80) NOT NULL UNIQUE,
    organization_type VARCHAR(80) NOT NULL,
    address VARCHAR(255) NOT NULL,
    contact_person VARCHAR(120) NOT NULL,
    verification_status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    verified_by_admin_id BIGINT NULL,
    verification_remarks VARCHAR(500),
    verified_at TIMESTAMP NULL,
    CONSTRAINT fk_sb_org_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_sb_org_admin FOREIGN KEY (verified_by_admin_id) REFERENCES Admin(admin_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Resource_Offer (
    offer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_category VARCHAR(40) NOT NULL DEFAULT 'CONSUMABLE',
    description VARCHAR(300),
    unit VARCHAR(40) NOT NULL DEFAULT 'Units',
    total_quantity INT NOT NULL,
    available_quantity INT NOT NULL,
    expiry_date DATE NULL,
    storage_location VARCHAR(180) NULL,
    vehicle_type VARCHAR(80) NULL,
    vehicle_capacity VARCHAR(120) NULL,
    current_location VARCHAR(180) NULL,
    remarks VARCHAR(400) NULL,
    status ENUM('AVAILABLE', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED', 'PARTIALLY_RESERVED', 'RESERVED', 'EXPIRED') NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_sb_offer_org FOREIGN KEY (organization_id) REFERENCES Organization(organization_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Aid_Need (
    need_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    main_coordinator_id BIGINT NOT NULL,
    field_coordinator_id BIGINT NULL,
    source_request_id BIGINT NULL UNIQUE,
    need_description VARCHAR(500) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    location VARCHAR(150) NOT NULL,
    urgency ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL,
    priority_level ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL,
    priority_score INT NOT NULL DEFAULT 0,
    affected_people INT NOT NULL DEFAULT 0,
    total_quantity_required INT NOT NULL,
    allocated_quantity INT NOT NULL DEFAULT 0,
    approval_status ENUM('PENDING', 'APPROVED', 'PARTIALLY_ALLOCATED', 'FULLY_ALLOCATED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    coordinator_remarks VARCHAR(500),
    approval_date TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sb_need_main_coord FOREIGN KEY (main_coordinator_id) REFERENCES Main_Coordinator(main_coordinator_id),
    CONSTRAINT fk_sb_need_field_coord FOREIGN KEY (field_coordinator_id) REFERENCES Field_Coordinator(coordinator_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Community_Request (
    request_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    assigned_coordinator_id BIGINT NOT NULL,
    aid_need_id BIGINT NULL,
    resource_type VARCHAR(100) NOT NULL,
    required_quantity INT NOT NULL,
    affected_people INT NOT NULL DEFAULT 1,
    location VARCHAR(180) NOT NULL,
    urgency ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL,
    severity VARCHAR(40) NOT NULL DEFAULT 'MODERATE',
    description TEXT NOT NULL,
    submission_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'VERIFIED_AND_ESCALATED', 'ESCALATED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    escalation_status ENUM('NONE', 'ESCALATED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'NONE',
    rejection_reason VARCHAR(500),
    field_notes VARCHAR(500),
    duplicate_warning BOOLEAN NOT NULL DEFAULT FALSE,
    potential_duplicate_of_id BIGINT NULL,
    verified_at TIMESTAMP NULL,
    escalated_at TIMESTAMP NULL,
    CONSTRAINT fk_sb_req_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_sb_req_coord FOREIGN KEY (assigned_coordinator_id) REFERENCES Field_Coordinator(coordinator_id),
    CONSTRAINT fk_sb_req_need FOREIGN KEY (aid_need_id) REFERENCES Aid_Need(need_id) ON DELETE SET NULL
) ENGINE=InnoDB;

ALTER TABLE Aid_Need
    ADD CONSTRAINT fk_sb_need_source_request
    FOREIGN KEY (source_request_id) REFERENCES Community_Request(request_id)
    ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS Allocation (
    allocation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    need_id BIGINT NOT NULL,
    offer_id BIGINT NOT NULL,
    main_coordinator_id BIGINT NOT NULL,
    allocated_quantity INT NOT NULL,
    allocated_region VARCHAR(150) NOT NULL,
    vehicle_type VARCHAR(80) NULL,
    vehicle_capacity VARCHAR(120) NULL,
    reserved_vehicle_ids VARCHAR(255) NULL,
    vehicles_returned BOOLEAN NOT NULL DEFAULT FALSE,
    returned_at TIMESTAMP NULL,
    allocation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('PENDING', 'CONFIRMED', 'DISPATCHED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'CONFIRMED',
    remarks VARCHAR(400),
    CONSTRAINT fk_sb_alloc_need FOREIGN KEY (need_id) REFERENCES Aid_Need(need_id),
    CONSTRAINT fk_sb_alloc_offer FOREIGN KEY (offer_id) REFERENCES Resource_Offer(offer_id),
    CONSTRAINT fk_sb_alloc_main_coord FOREIGN KEY (main_coordinator_id) REFERENCES Main_Coordinator(main_coordinator_id)
) ENGINE=InnoDB;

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
    CONSTRAINT fk_sb_rv_offer FOREIGN KEY (offer_id) REFERENCES Resource_Offer(offer_id) ON DELETE CASCADE,
    CONSTRAINT fk_sb_rv_alloc FOREIGN KEY (active_allocation_id) REFERENCES Allocation(allocation_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Volunteer (
    volunteer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    skills VARCHAR(255) NOT NULL,
    availability_status VARCHAR(40) NOT NULL DEFAULT 'AVAILABLE',
    assigned_area VARCHAR(120),
    vehicle_type VARCHAR(80),
    emergency_contact VARCHAR(60),
    CONSTRAINT fk_sb_volunteer_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Dispatch_Task (
    task_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    allocation_id BIGINT NOT NULL,
    volunteer_id BIGINT NOT NULL,
    delivery_location VARCHAR(200) NOT NULL,
    assigned_quantity INT NOT NULL,
    priority ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL DEFAULT 'MEDIUM',
    due_date DATE NULL,
    status ENUM('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'ASSIGNED',
    vehicle_type VARCHAR(80) NULL,
    vehicle_capacity VARCHAR(120) NULL,
    operator_name VARCHAR(120) NULL,
    vehicle_return_status ENUM('NOT_APPLICABLE', 'RESERVED', 'DEPLOYED', 'RETURNED') NOT NULL DEFAULT 'NOT_APPLICABLE',
    returned_at TIMESTAMP NULL,
    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    notes VARCHAR(400),
    CONSTRAINT fk_sb_task_alloc FOREIGN KEY (allocation_id) REFERENCES Allocation(allocation_id),
    CONSTRAINT fk_sb_task_volunteer FOREIGN KEY (volunteer_id) REFERENCES Volunteer(volunteer_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Delivery_Acknowledgement (
    acknowledgement_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL UNIQUE,
    acknowledged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    recipient_name VARCHAR(120) NOT NULL,
    completion_status VARCHAR(40) NOT NULL DEFAULT 'DELIVERED',
    delivered_quantity INT NULL,
    vehicle_returned BOOLEAN NULL,
    vehicle_return_status VARCHAR(40) NULL,
    remarks VARCHAR(500),
    confirmed_by_coordinator BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_sb_ack_task FOREIGN KEY (task_id) REFERENCES Dispatch_Task(task_id) ON DELETE CASCADE
) ENGINE=InnoDB;
