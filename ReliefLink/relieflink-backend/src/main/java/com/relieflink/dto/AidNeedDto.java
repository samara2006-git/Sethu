package com.relieflink.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

public class AidNeedDto {
    private Long needId;
    private Long mainCoordinatorId;
    private Long fieldCoordinatorId;
    private String fieldCoordinatorName;
    private String fieldCoordinatorArea;
    private Long sourceRequestId;
    private String needDescription;
    private String resourceType;
    private String location;
    private String urgency;
    private String priorityLevel;
    private Integer priorityScore;
    private Integer affectedPeople;
    private Integer totalQuantityRequired;
    private Integer allocatedQuantity;
    private Integer remainingQuantity;
    private String approvalStatus;
    private String coordinatorRemarks;
    private LocalDateTime approvalDate;
    private List<Long> linkedRequestIds;

    // Escalation input fields
    private String remarks;

    public Long getNeedId() { return needId; }
    public void setNeedId(Long needId) { this.needId = needId; }
    public Long getMainCoordinatorId() { return mainCoordinatorId; }
    public void setMainCoordinatorId(Long mainCoordinatorId) { this.mainCoordinatorId = mainCoordinatorId; }
    public Long getFieldCoordinatorId() { return fieldCoordinatorId; }
    public void setFieldCoordinatorId(Long fieldCoordinatorId) { this.fieldCoordinatorId = fieldCoordinatorId; }
    public String getFieldCoordinatorName() { return fieldCoordinatorName; }
    public void setFieldCoordinatorName(String fieldCoordinatorName) { this.fieldCoordinatorName = fieldCoordinatorName; }
    public String getFieldCoordinatorArea() { return fieldCoordinatorArea; }
    public void setFieldCoordinatorArea(String fieldCoordinatorArea) { this.fieldCoordinatorArea = fieldCoordinatorArea; }
    public Long getSourceRequestId() { return sourceRequestId; }
    public void setSourceRequestId(Long sourceRequestId) { this.sourceRequestId = sourceRequestId; }
    public String getNeedDescription() { return needDescription; }
    public void setNeedDescription(String needDescription) { this.needDescription = needDescription; }
    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getUrgency() { return urgency; }
    public void setUrgency(String urgency) { this.urgency = urgency; }
    public String getPriorityLevel() { return priorityLevel; }
    public void setPriorityLevel(String priorityLevel) { this.priorityLevel = priorityLevel; }
    public Integer getPriorityScore() { return priorityScore; }
    public void setPriorityScore(Integer priorityScore) { this.priorityScore = priorityScore; }
    public Integer getAffectedPeople() { return affectedPeople; }
    public void setAffectedPeople(Integer affectedPeople) { this.affectedPeople = affectedPeople; }
    public Integer getTotalQuantityRequired() { return totalQuantityRequired; }
    public void setTotalQuantityRequired(Integer totalQuantityRequired) { this.totalQuantityRequired = totalQuantityRequired; }
    public Integer getAllocatedQuantity() { return allocatedQuantity; }
    public void setAllocatedQuantity(Integer allocatedQuantity) { this.allocatedQuantity = allocatedQuantity; }
    public Integer getRemainingQuantity() { return remainingQuantity; }
    public void setRemainingQuantity(Integer remainingQuantity) { this.remainingQuantity = remainingQuantity; }
    public String getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }
    public String getCoordinatorRemarks() { return coordinatorRemarks; }
    public void setCoordinatorRemarks(String coordinatorRemarks) { this.coordinatorRemarks = coordinatorRemarks; }
    public LocalDateTime getApprovalDate() { return approvalDate; }
    public void setApprovalDate(LocalDateTime approvalDate) { this.approvalDate = approvalDate; }
    public List<Long> getLinkedRequestIds() { return linkedRequestIds; }
    public void setLinkedRequestIds(List<Long> linkedRequestIds) { this.linkedRequestIds = linkedRequestIds; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
