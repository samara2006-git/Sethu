package com.relieflink.dto;

import com.relieflink.entity.enums.UrgencyLevel;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class CommunityRequestDto {
    private Long requestId;
    private Long userId;
    private String requesterName;
    private String requesterPhone;
    private Long assignedCoordinatorId;
    private String assignedCoordinatorName;
    private String assignedArea;
    private Long aidNeedId;
    @NotBlank
    private String resourceType;
    @NotNull @Min(1)
    private Integer requiredQuantity;
    @Min(1)
    private Integer affectedPeople = 1;
    @NotBlank
    private String location;
    @NotNull
    private UrgencyLevel urgency;
    private String severity;
    @NotBlank
    private String description;
    private LocalDateTime submissionDate;
    private String status;
    private String escalationStatus;
    private LocalDateTime verifiedAt;
    private LocalDateTime escalatedAt;
    private String rejectionReason;
    private String fieldNotes;
    private boolean duplicateWarning;
    private Long potentialDuplicateOfId;
    private String potentialDuplicateSummary;
    private String aidNeedStatus;
    private Integer totalQuantityRequired;
    private Integer allocatedQuantity;
    private String deliveryStatus;
    private String assignedVolunteerName;
    private LocalDate dueDate;
    private LocalDateTime acknowledgedAt;
    private String acknowledgementRemarks;

    public Long getRequestId() { return requestId; }
    public void setRequestId(Long requestId) { this.requestId = requestId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getRequesterName() { return requesterName; }
    public void setRequesterName(String requesterName) { this.requesterName = requesterName; }
    public String getRequesterPhone() { return requesterPhone; }
    public void setRequesterPhone(String requesterPhone) { this.requesterPhone = requesterPhone; }
    public Long getAssignedCoordinatorId() { return assignedCoordinatorId; }
    public void setAssignedCoordinatorId(Long assignedCoordinatorId) { this.assignedCoordinatorId = assignedCoordinatorId; }
    public String getAssignedCoordinatorName() { return assignedCoordinatorName; }
    public void setAssignedCoordinatorName(String assignedCoordinatorName) { this.assignedCoordinatorName = assignedCoordinatorName; }
    public String getAssignedArea() { return assignedArea; }
    public void setAssignedArea(String assignedArea) { this.assignedArea = assignedArea; }
    public Long getAidNeedId() { return aidNeedId; }
    public void setAidNeedId(Long aidNeedId) { this.aidNeedId = aidNeedId; }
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
    public void setSubmissionDate(LocalDateTime submissionDate) { this.submissionDate = submissionDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getEscalationStatus() { return escalationStatus; }
    public void setEscalationStatus(String escalationStatus) { this.escalationStatus = escalationStatus; }
    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
    public LocalDateTime getEscalatedAt() { return escalatedAt; }
    public void setEscalatedAt(LocalDateTime escalatedAt) { this.escalatedAt = escalatedAt; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public String getFieldNotes() { return fieldNotes; }
    public void setFieldNotes(String fieldNotes) { this.fieldNotes = fieldNotes; }
    public boolean isDuplicateWarning() { return duplicateWarning; }
    public void setDuplicateWarning(boolean duplicateWarning) { this.duplicateWarning = duplicateWarning; }
    public Long getPotentialDuplicateOfId() { return potentialDuplicateOfId; }
    public void setPotentialDuplicateOfId(Long potentialDuplicateOfId) { this.potentialDuplicateOfId = potentialDuplicateOfId; }
    public String getPotentialDuplicateSummary() { return potentialDuplicateSummary; }
    public void setPotentialDuplicateSummary(String potentialDuplicateSummary) { this.potentialDuplicateSummary = potentialDuplicateSummary; }
    public String getAidNeedStatus() { return aidNeedStatus; }
    public void setAidNeedStatus(String aidNeedStatus) { this.aidNeedStatus = aidNeedStatus; }
    public Integer getTotalQuantityRequired() { return totalQuantityRequired; }
    public void setTotalQuantityRequired(Integer totalQuantityRequired) { this.totalQuantityRequired = totalQuantityRequired; }
    public Integer getAllocatedQuantity() { return allocatedQuantity; }
    public void setAllocatedQuantity(Integer allocatedQuantity) { this.allocatedQuantity = allocatedQuantity; }
    public String getDeliveryStatus() { return deliveryStatus; }
    public void setDeliveryStatus(String deliveryStatus) { this.deliveryStatus = deliveryStatus; }
    public String getAssignedVolunteerName() { return assignedVolunteerName; }
    public void setAssignedVolunteerName(String assignedVolunteerName) { this.assignedVolunteerName = assignedVolunteerName; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public LocalDateTime getAcknowledgedAt() { return acknowledgedAt; }
    public void setAcknowledgedAt(LocalDateTime acknowledgedAt) { this.acknowledgedAt = acknowledgedAt; }
    public String getAcknowledgementRemarks() { return acknowledgementRemarks; }
    public void setAcknowledgementRemarks(String acknowledgementRemarks) { this.acknowledgementRemarks = acknowledgementRemarks; }
}
