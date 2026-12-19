# ReliefLink — Emergency Relief Coordination and Resource Management System

ReliefLink is a full-stack emergency coordination platform connecting community residents, area-wise Field Coordinators, a central Main Coordinator, partner NGOs/organizations, system administrators, and field volunteers.

## Architecture & Directory Layout

```text
ReliefLink/
|-- relieflink-backend/       # Java 17 + Spring Boot 3.4.2 Maven project (STS-ready)
|-- relieflink-frontend/      # Standalone React + Vite + React Router + Axios frontend
|-- database/
|   |-- schema.sql            # MySQL Workbench DDL (13 tables)
|   |-- migration_update.sql  # Safe upgrade script for existing databases
|   |-- data.sql              # Optional academic demo seed records
|-- README.md
```

## Two-Level Emergency Coordination Workflow

1. **Partner Onboarding & Verification**: Organizations register with official NIT/registration credentials and verify their email. Administrators review credentials and approve or reject organizations. Only `APPROVED` organizations can publish `Resource_Offer` inventory.
2. **Community Request Submission**: Residents register within a geographical ward (automatically linked to the area `Field_Coordinator`) and submit emergency requirements. The Spring Boot service layer runs configurable-window duplicate detection and flags potential matches without auto-rejecting genuine requests.
3. **Field Verification & Automatic Forwarding**: Field Coordinators inspect local requests (View Details), mark `UNDER_REVIEW`, verify (`POST /api/field-coordinator/requests/{requestId}/verify` — saves `status = VERIFIED`, `escalation_status = ESCALATED`, `verified_at`, `escalated_at`, and `assigned_coordinator_id`), or reject (with reason). Manual multi-request consolidation into a `PENDING` `Aid_Need` remains available for unlinked verified requests.
4. **Central Approval & Atomic Allocation**: The Main Coordinator views **all** verified requests from every Field Coordinator and area directly inside **Resource Allocation** (and **Pending Escalations**) via `GET /api/main-coordinator/verified-requests` (alias `/escalated-requests`). Approving a verified request (`POST /api/main-coordinator/requests/{requestId}/approve`) atomically creates one linked `APPROVED` `Aid_Need` referencing `source_request_id` (unique FK preventing duplicates) and auto-selects it in the Allocation dropdown (`GET /api/main-coordinator/aid-needs/approved`). Rejecting (`POST /api/main-coordinator/requests/{requestId}/reject`) records the reason and removes it from the queue. Resource Allocation runs inside a `@Transactional` pessimistic write lock (`APPROVED` → `PARTIALLY_ALLOCATED` / `FULLY_ALLOCATED`), updates available stock, creates a `Dispatch_Task`, and moves the `Allocation` to `DISPATCHED`.
5. **Volunteer Dispatch & Delivery Acknowledgement**: Volunteers accept tasks and update status (`ASSIGNED -> ACCEPTED -> PICKED_UP -> IN_TRANSIT -> DELIVERED`) and submit signed `Delivery_Acknowledgement` receipts, marking the `Allocation` as `COMPLETED`. Updates propagate back to the Main Coordinator, Field Coordinator, and original Community User.

---

## 1. MySQL Database Setup (MySQL Workbench)

1. Open **MySQL Workbench** and connect to your local MySQL 8.x server.
2. Open `/ReliefLink/database/schema.sql` and execute the script to create `relieflink_db` and all 13 tables (`Users`, `Admin`, `Main_Coordinator`, `Field_Coordinator`, `Organization`, `Resource_Offer`, `Rescue_Vehicle`, `Aid_Need`, `Community_Request`, `Allocation`, `Volunteer`, `Dispatch_Task`, `Delivery_Acknowledgement`).
   - *Upgrading an existing database?* Run `/ReliefLink/database/migration_update.sql` (including Section 7 for `Food Packets`, `Rescue Vehicles`, and the `Rescue_Vehicle` unit tracking table) to upgrade schema columns, ENUMs, and categories safely.
3. *(Optional Demo Data)* Open `/ReliefLink/database/data.sql` and execute it to populate sample coordinators, organizations, offers, requests, allocations, and dispatch tasks.
   - On first Spring Boot startup, `DemoPasswordMigrationRunner` updates the placeholder BCrypt hash on seeded `@relieflink.org` demo accounts to `Relief@2026` (controlled by `relieflink.seed.demo-passwords=true`).

---

## 2. Backend Setup (Spring Tool Suite / STS)

1. Open **Spring Tool Suite (STS)**.
2. Select **File → Import → Maven → Existing Maven Projects**.
3. Browse to `ReliefLink/relieflink-backend` and click **Finish**.
4. Configure MySQL credentials via environment variables or edit `src/main/resources/application.properties`:
   - `DB_URL=jdbc:mysql://localhost:3306/relieflink_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`
   - `DB_USERNAME=root`
   - `DB_PASSWORD=your_mysql_password`
   - `JWT_SECRET=ReliefLinkAcademicProject2026SecureJWTSigningKeyValue`
5. Right-click `ReliefLinkApplication.java` → **Run As → Spring Boot App**.
6. The backend REST API runs on `http://localhost:8080`.

---

## 3. Standalone React Frontend Setup

1. Open a terminal inside `ReliefLink/relieflink-frontend`.
2. Copy `.env.example` to `.env` (optional; defaults to `http://localhost:8080/api`):
   ```bash
   VITE_API_BASE_URL=http://localhost:8080/api
   ```
3. Install dependencies and start the Vite development server:
   ```bash
   npm install
   npm run dev
   ```
4. Access the application at `http://localhost:5173`.

---

## 4. Academic Demo Accounts (from `database/data.sql`)

All seeded accounts share password: `Relief@2026` (BCrypt hashed in MySQL).

| Role | Email | Assigned Area / Scope |
| :--- | :--- | :--- |
| Admin | `admin@relieflink.org` | Central HQ |
| Main Coordinator | `main.coord@relieflink.org` | Regional Command |
| Field Coordinator | `field.north@relieflink.org` | North River Basin |
| Field Coordinator | `field.south@relieflink.org` | South Valley District |
| Field Coordinator | `field.east@relieflink.org` | East Valley District |
| Field Coordinator | `field.central@relieflink.org` | Central District |
| Organization (Approved) | `mercymed@relieflink.org` | Central Depot |
| Organization (Pending) | `civicshelter@relieflink.org` | West Logistics Park |
| Community User | `community.elena@relieflink.org` | North River Basin |
| Volunteer | `volunteer.lucas@relieflink.org` | North River Basin |

---

## 5. REST API Endpoint Reference

### Authentication
- `POST /api/auth/register` — Register `COMMUNITY_USER`, `ORGANIZATION`, or `VOLUNTEER`
- `POST /api/auth/login` — Authenticate and issue JWT Bearer token
- `POST /api/auth/verify-email` — Verify email token
- `GET /api/auth/me` — Fetch authenticated user profile

### Admin
- `GET /api/admin/organizations` — List all registered organizations
- `PUT /api/admin/organizations/{id}/approve` — Approve organization NIT credentials
- `PUT /api/admin/organizations/{id}/reject` — Reject organization with remarks
- `GET /api/admin/users` — List all system accounts

### Organization & Resource Offers
- `GET /api/organizations/profile` / `PUT /api/organizations/profile` — Organization profile management
- `POST /api/resources` — Publish new resource offer (Admin-approved organizations only)
- `GET /api/resources` — List organization or system resource offers
- `GET /api/resources/available` — Query non-expired, available offers (includes `FOOD_PACKETS` and `RESCUE_VEHICLE` / `PARTIALLY_RESERVED`)
- `GET /api/resources/{id}/vehicles` — List individual `Rescue_Vehicle` units and availability status for a vehicle offer
- `GET /api/resources/{id}` / `PUT /api/resources/{id}` / `DELETE /api/resources/{id}`

### Community Requests
- `POST /api/requests` (alias `POST /api/community-requests`) — Submit emergency request (automatically routed to the active Field Coordinator matching the submitted location/area, with duplicate warning detection)
- `GET /api/requests/my-requests` — List resident's submitted requests
- `GET /api/requests/{id}` — Request details
- `GET /api/requests/area` — Requests in Field Coordinator's area
- `PUT/PATCH /api/requests/{id}/under-review` / `verify` / `reject` — Field review & verification actions

### Field & Main Coordinators
- `GET /api/field-coordinator/dashboard` / `/users` / `/requests` / `/available-resources`
- `POST/PUT/PATCH /api/field-coordinator/requests/{requestId}/verify` — Update existing request to `VERIFIED` (`escalation_status = ESCALATED`) with coordinator ID and timestamps
- `POST /api/field-coordinator/escalate` — Consolidate unlinked verified requests into a `PENDING` `Aid_Need`
- `GET /api/main-coordinator/verified-requests` (and `/escalated-requests`) — Returns all `VERIFIED` (plus legacy `VERIFIED_AND_ESCALATED` / `ESCALATED`) requests across every Field Coordinator and area awaiting decision
- `GET /api/main-coordinator/dashboard` / `/field-coordinators` / `/aid-needs` / `/resources`
- `POST/PUT/PATCH /api/main-coordinator/requests/{requestId}/approve` — Approve a verified request and atomically create a linked `APPROVED` `Aid_Need` (`source_request_id`, duplicate-protected)
- `POST/PUT/PATCH /api/main-coordinator/requests/{requestId}/reject` — Reject a verified request with reason and remove it from pending queues
- `GET /api/main-coordinator/aid-needs/approved` — Eligible `APPROVED` / `PARTIALLY_ALLOCATED` Aid Needs for allocation dropdown
- `POST /api/main-coordinator/aid-needs/approve` (and `PUT/PATCH /api/main-coordinator/aid-needs/{id}/approve|reject`) — Approve or reject escalated `Aid_Need`
- `GET /api/aid-needs` / `GET /api/aid-needs/approved` / `GET /api/aid-needs/{id}`

### Allocations, Volunteers & Delivery Acknowledgements
- `POST /api/allocations` — Transactional stock-locked resource allocation (`201 Created`) + automatic Volunteer `Dispatch_Task` assignment
- `GET /api/allocations` / `GET /api/allocations/{id}`
- `GET /api/volunteer/dashboard` / `/tasks` / `PUT/PATCH /api/volunteer/tasks/{id}/accept`
- `POST /api/dispatch-tasks` / `GET /api/dispatch-tasks` / `PUT/PATCH /api/dispatch-tasks/{id}/status` (supports `COMPLETED` for rescue operations)
- `POST/PUT/PATCH /api/dispatch-tasks/{id}/return` — Record rescue vehicle return, release reserved units back to `AVAILABLE`, and restore offer availability
- `POST /api/delivery-acknowledgements` / `GET /api/delivery-acknowledgements` (records `deliveredQuantity` for consumables/Food Packets or `completionStatus` / `vehicleReturned` / `returnLocation` for Rescue Vehicles)
