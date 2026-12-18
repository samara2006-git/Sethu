# ReliefLink – Disaster Management and Resource Allocation System

## About the Project

ReliefLink is a web-based Disaster Management and Resource Allocation System designed to improve coordination between affected communities, relief organizations, coordinators, and volunteers during emergency situations.

The platform provides a centralized system where community members can submit emergency requests, relief organizations can publish available resources, and coordinators can verify requirements and manage resource allocation.

Field Coordinators verify requests from their assigned areas and forward the verified requirements to the Main Coordinator. The Main Coordinator evaluates the requirements, prioritizes urgent needs, approves aid requirements, and allocates available resources. Volunteers then handle the delivery of allocated resources and update the delivery status.

The main goal of ReliefLink is to make disaster relief operations more organized, transparent, and efficient.

## Objectives

- Provide a centralized platform for managing disaster relief activities.
- Allow affected communities to submit emergency requests.
- Enable area-based verification and coordination.
- Prioritize emergency requirements based on urgency and severity.
- Connect relief organizations with resource requirements.
- Support efficient resource allocation and distribution.
- Coordinate volunteers and monitor relief deliveries.
- Improve transparency and communication throughout the relief process.

## Key Features

- **Role-Based Access:** Separate dashboards and functionalities for different user roles.
- **Organization Verification:** Admin reviews and approves organization registrations.
- **Emergency Request Management:** Community users can submit and track emergency requests.
- **Area-Based Coordination:** Field Coordinators manage requests from their assigned areas.
- **Request Verification:** Field Coordinators verify local requirements and identify potential duplicate requests.
- **Emergency Prioritization:** Requirements are prioritized based on urgency and severity.
- **Resource Management:** Organizations can publish and manage available relief resources.
- **Resource Allocation:** Main Coordinator approves aid needs and allocates available resources.
- **Volunteer Management:** Volunteers can view and accept assigned delivery tasks.
- **Delivery Tracking:** Delivery progress can be monitored through status updates and acknowledgements.

## User Roles

ReliefLink supports six user roles, each with specific responsibilities within the disaster management process.

| User Role | Responsibilities |
|---|---|
| **Admin** | Manages the platform and reviews organization registrations, approving or rejecting them. |
| **Organization** | Registers on the platform and publishes available relief resources. |
| **Community User** | Registers, logs in, and submits emergency requests based on their needs and location. |
| **Field Coordinator** | Manages requests from assigned areas, verifies local requirements, identifies potential duplicates, and forwards verified requirements to the Main Coordinator. |
| **Main Coordinator** | Supervises Field Coordinators, reviews verified requirements, prioritizes aid needs, approves requirements, and allocates available resources. |
| **Volunteer** | Accepts assigned delivery tasks, collects and delivers relief materials, updates delivery status, and submits delivery acknowledgements. |

## Application Workflow

The application follows a structured workflow to ensure that emergency requests are verified, resources are allocated appropriately, and deliveries are monitored.

1. **Organization Registration:** Organizations register on the platform, verify their email, and submit their details for Admin approval.
2. **Resource Publication:** Approved organizations publish the relief resources available for distribution.
3. **Emergency Request Submission:** Community users register and submit emergency requests based on their requirements and location.
4. **Request Verification:** The assigned Field Coordinator reviews requests, verifies local conditions, and identifies possible duplicate requests.
5. **Requirement Forwarding:** Verified requirements are forwarded to the Main Coordinator for further evaluation.
6. **Aid Need Approval:** The Main Coordinator reviews requirements, prioritizes urgent needs, and approves the aid requirements.
7. **Resource Allocation:** Available resources are allocated to approved aid needs based on their priority and availability.
8. **Volunteer Assignment:** Dispatch tasks are created, and volunteers are assigned to deliver the allocated resources.
9. **Delivery Confirmation:** Volunteers update delivery status and submit delivery acknowledgements to confirm successful distribution.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Java, Spring Boot |
| API Communication | REST APIs |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, JWT |
| Build Tool | Maven |
| Backend IDE | Spring Tool Suite (STS) |
| Database Tool | MySQL Workbench |
| Version Control | Git and GitHub |

## System Architecture

ReliefLink follows a three-layer architecture:

**1. Presentation Layer – React.js**

Provides the user interface, dashboards, forms, and role-based functionalities.

**2. Application Layer – Spring Boot**

Handles business logic, authentication, authorization, request processing, resource allocation, and REST API communication.

**3. Database Layer – MySQL**

Stores user information, emergency requests, resource offers, aid needs, allocations, volunteer tasks, and delivery acknowledgements.

The frontend communicates with the backend through REST APIs, while the backend interacts with the MySQL database using Spring Data JPA and Hibernate.

**Architecture Flow:**

React.js → REST APIs → Spring Boot → Spring Data JPA / Hibernate → MySQL

## Database Overview

The database is designed to manage the major entities involved in the disaster relief process.

The main entities include:

- Users
- Admin
- Organization
- Main Coordinator
- Field Coordinator
- Community Requests
- Resource Offers
- Aid Needs
- Allocations
- Volunteer
- Dispatch Tasks
- Delivery Acknowledgements

The system maintains relationships between these entities to support request verification, resource management, allocation, and delivery tracking.

## Future Enhancements

- Real-time notifications for emergency requests and task updates.
- Map-based visualization of affected areas and resource locations.
- Improved emergency assessment and prioritization.
- Enhanced duplicate request identification.
- Resource allocation recommendations.
- Advanced reporting and disaster response analytics.

## Project Status

Currently under development.

## Conclusion

ReliefLink aims to provide a structured and reliable platform for coordinating disaster relief activities. By connecting communities, organizations, coordinators, and volunteers through a centralized system, it focuses on improving resource utilization, coordination, and the delivery of essential relief materials.

**ReliefLink – Connecting Communities, Coordinating Resources, Delivering Relief.**
