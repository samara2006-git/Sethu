package com.relieflink.entity;

import com.relieflink.entity.enums.RequestStatus;
import com.relieflink.entity.enums.UrgencyLevel;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "Community_Request")
public class CommunityRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "request_id")
    private Long requestId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_coordinator_id", nullable = false)
    private FieldCoordinator assignedCoordinator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "aid_need_id")
    private AidNeed aidNeed;

    @Column(name = "resource_type", nullable = false, length = 100)
    private String resourceType;

    @Column(name = "required_quantity", nullable = false)
    private Integer requiredQuantity;

    @Column(name = "affected_people", nullable = false)
    private Integer affectedPeople = 1;

    @Column(name = "location", nullable = false, length = 180)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "urgency", nullable = false)
    private UrgencyLevel urgency;

    @Column(name = "severity", nullable = false, length = 40)
    private String severity = "MODERATE";

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "submission_date", nullable = false, updatable = false)
    private LocalDateTime submissionDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "escalation_status", nullable = false, length = 30)
    private String escalationStatus = "NONE";

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "field_notes", length = 500)
    private String fieldNotes;

    @Column(name = "duplicate_warning", nullable = false)
    private boolean duplicateWarning = false;

    @Column(name = "potential_duplicate_of_id")
    private Long potentialDuplicateOfId;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "escalated_at")
    private LocalDateTime escalatedAt;

    @PrePersist
    protected void onCreate() {
        this.submissionDate = LocalDateTime.now();
    }

    public Long getRequestId() { return requestId; }
    public void setRequestId(Long requestId) { this.requestId = requestId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public FieldCoordinator getAssignedCoordinator() { return assignedCoordinator; }
    public void setAssignedCoordinator(FieldCoordinator assignedCoordinator) { this.assignedCoordinator = assignedCoordinator; }
    public AidNeed getAidNeed() { return aidNeed; }
    public void setAidNeed(AidNeed aidNeed) { this.aidNeed = aidNeed; }
    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public Integer getRequiredQuantity() { return requiredQuantity; }
    public void setRequiredQuantity(Integer requiredQuantity) { this.requiredQuantity = requiredQuantity; }
    public Integer getAffectedPeople() { return affectedPeople; }
    public void setAffectedPeople(Integer affectedPeople) { this.affectedPeople = affectedPeople; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public UrgencyLevel getUrgency() { return urgency; }
    public void setUrgency(UrgencyLevel urgency) { this.urgency = urgency; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getSubmissionDate() { return submissionDate; }
    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus status) { this.status = status; }
    public String getEscalationStatus() { return escalationStatus; }
    public void setEscalationStatus(String escalationStatus) { this.escalationStatus = escalationStatus; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public String getFieldNotes() { return fieldNotes; }
    public void setFieldNotes(String fieldNotes) { this.fieldNotes = fieldNotes; }
    public boolean isDuplicateWarning() { return duplicateWarning; }
    public void setDuplicateWarning(boolean duplicateWarning) { this.duplicateWarning = duplicateWarning; }
    public Long getPotentialDuplicateOfId() { return potentialDuplicateOfId; }
    public void setPotentialDuplicateOfId(Long potentialDuplicateOfId) { this.potentialDuplicateOfId = potentialDuplicateOfId; }
    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
    public LocalDateTime getEscalatedAt() { return escalatedAt; }
    public void setEscalatedAt(LocalDateTime escalatedAt) { this.escalatedAt = escalatedAt; }
}
