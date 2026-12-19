package com.relieflink.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class DispatchTaskDto {
    private Long taskId;
    @NotNull
    private Long allocationId;
    @NotNull
    private Long volunteerId;
    private String volunteerName;
    private String resourceType;
    private String resourceCategory;
    private String organizationName;
    private String destinationArea;
    @NotBlank
    private String deliveryLocation;
    @NotNull @Min(1)
    private Integer assignedQuantity;
    private String status;
    private String vehicleType;
    private String vehicleCapacity;
    private String reservedVehicleCodes;
    private String operatorName;
    private String vehicleReturnStatus;
    private LocalDateTime returnedAt;
    private String priority;
    private LocalDate dueDate;
    private LocalDateTime assignedAt;
    private LocalDateTime updatedAt;
    private String notes;
    private boolean acknowledged;
    private LocalDateTime acknowledgedAt;
    private String acknowledgementRemarks;
    private Integer deliveredQuantity;

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }
    public Long getVolunteerId() { return volunteerId; }
    public void setVolunteerId(Long volunteerId) { this.volunteerId = volunteerId; }
    public String getVolunteerName() { return volunteerName; }
    public void setVolunteerName(String volunteerName) { this.volunteerName = volunteerName; }
    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public String getResourceCategory() { return resourceCategory; }
    public void setResourceCategory(String resourceCategory) { this.resourceCategory = resourceCategory; }
    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
    public String getDestinationArea() { return destinationArea; }
    public void setDestinationArea(String destinationArea) { this.destinationArea = destinationArea; }
    public String getDeliveryLocation() { return deliveryLocation; }
    public void setDeliveryLocation(String deliveryLocation) { this.deliveryLocation = deliveryLocation; }
    public Integer getAssignedQuantity() { return assignedQuantity; }
    public void setAssignedQuantity(Integer assignedQuantity) { this.assignedQuantity = assignedQuantity; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getVehicleCapacity() { return vehicleCapacity; }
    public void setVehicleCapacity(String vehicleCapacity) { this.vehicleCapacity = vehicleCapacity; }
    public String getReservedVehicleCodes() { return reservedVehicleCodes; }
    public void setReservedVehicleCodes(String reservedVehicleCodes) { this.reservedVehicleCodes = reservedVehicleCodes; }
    public String getOperatorName() { return operatorName; }
    public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
    public String getVehicleReturnStatus() { return vehicleReturnStatus; }
    public void setVehicleReturnStatus(String vehicleReturnStatus) { this.vehicleReturnStatus = vehicleReturnStatus; }
    public LocalDateTime getReturnedAt() { return returnedAt; }
    public void setReturnedAt(LocalDateTime returnedAt) { this.returnedAt = returnedAt; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public boolean isAcknowledged() { return acknowledged; }
    public void setAcknowledged(boolean acknowledged) { this.acknowledged = acknowledged; }
    public LocalDateTime getAcknowledgedAt() { return acknowledgedAt; }
    public void setAcknowledgedAt(LocalDateTime acknowledgedAt) { this.acknowledgedAt = acknowledgedAt; }
    public String getAcknowledgementRemarks() { return acknowledgementRemarks; }
    public void setAcknowledgementRemarks(String acknowledgementRemarks) { this.acknowledgementRemarks = acknowledgementRemarks; }
    public Integer getDeliveredQuantity() { return deliveredQuantity; }
    public void setDeliveredQuantity(Integer deliveredQuantity) { this.deliveredQuantity = deliveredQuantity; }
}
