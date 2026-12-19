package com.relieflink.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class DeliveryAcknowledgementDto {
    private Long acknowledgementId;
    @NotNull
    private Long taskId;
    private LocalDateTime acknowledgedAt;
    @NotBlank
    private String recipientName;
    private String completionStatus;
    private Integer deliveredQuantity;
    private Boolean vehicleReturned;
    private String vehicleReturnStatus;
    private String returnLocation;
    private String remarks;
    private boolean confirmedByCoordinator;
    private String deliveryLocation;
    private String volunteerName;
    private String resourceType;
    private String resourceCategory;

    public Long getAcknowledgementId() { return acknowledgementId; }
    public void setAcknowledgementId(Long acknowledgementId) { this.acknowledgementId = acknowledgementId; }
    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
    public LocalDateTime getAcknowledgedAt() { return acknowledgedAt; }
    public void setAcknowledgedAt(LocalDateTime acknowledgedAt) { this.acknowledgedAt = acknowledgedAt; }
    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }
    public String getCompletionStatus() { return completionStatus; }
    public void setCompletionStatus(String completionStatus) { this.completionStatus = completionStatus; }
    public Integer getDeliveredQuantity() { return deliveredQuantity; }
    public void setDeliveredQuantity(Integer deliveredQuantity) { this.deliveredQuantity = deliveredQuantity; }
    public Boolean getVehicleReturned() { return vehicleReturned; }
    public void setVehicleReturned(Boolean vehicleReturned) { this.vehicleReturned = vehicleReturned; }
    public String getVehicleReturnStatus() { return vehicleReturnStatus; }
    public void setVehicleReturnStatus(String vehicleReturnStatus) { this.vehicleReturnStatus = vehicleReturnStatus; }
    public String getReturnLocation() { return returnLocation; }
    public void setReturnLocation(String returnLocation) { this.returnLocation = returnLocation; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public boolean isConfirmedByCoordinator() { return confirmedByCoordinator; }
    public void setConfirmedByCoordinator(boolean confirmedByCoordinator) { this.confirmedByCoordinator = confirmedByCoordinator; }
    public String getDeliveryLocation() { return deliveryLocation; }
    public void setDeliveryLocation(String deliveryLocation) { this.deliveryLocation = deliveryLocation; }
    public String getVolunteerName() { return volunteerName; }
    public void setVolunteerName(String volunteerName) { this.volunteerName = volunteerName; }
    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public String getResourceCategory() { return resourceCategory; }
    public void setResourceCategory(String resourceCategory) { this.resourceCategory = resourceCategory; }
}
