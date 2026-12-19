package com.relieflink.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

public class AllocationDto {
    private Long allocationId;
    @NotNull
    private Long needId;
    @NotNull
    private Long offerId;
    private Long mainCoordinatorId;
    private String organizationName;
    private String resourceType;
    private String resourceCategory;
    @NotNull @Min(1)
    private Integer allocatedQuantity;
    @NotBlank
    private String allocatedRegion;
    private String vehicleType;
    private String vehicleCapacity;
    private List<Long> vehicleIds;
    private String reservedVehicleIds;
    private List<String> reservedVehicleCodes;
    private boolean vehiclesReturned;
    private LocalDateTime returnedAt;
    private LocalDateTime allocationDate;
    private String status;
    private String remarks;
    private Long volunteerId;
    private String operatorName;
    private Long assignedTaskId;
    private String assignedVolunteerName;
    private String dispatchStatus;
    private String vehicleReturnStatus;

    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }
    public Long getNeedId() { return needId; }
    public void setNeedId(Long needId) { this.needId = needId; }
    public Long getOfferId() { return offerId; }
    public void setOfferId(Long offerId) { this.offerId = offerId; }
    public Long getMainCoordinatorId() { return mainCoordinatorId; }
    public void setMainCoordinatorId(Long mainCoordinatorId) { this.mainCoordinatorId = mainCoordinatorId; }
    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public String getResourceCategory() { return resourceCategory; }
    public void setResourceCategory(String resourceCategory) { this.resourceCategory = resourceCategory; }
    public Integer getAllocatedQuantity() { return allocatedQuantity; }
    public void setAllocatedQuantity(Integer allocatedQuantity) { this.allocatedQuantity = allocatedQuantity; }
    public String getAllocatedRegion() { return allocatedRegion; }
    public void setAllocatedRegion(String allocatedRegion) { this.allocatedRegion = allocatedRegion; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getVehicleCapacity() { return vehicleCapacity; }
    public void setVehicleCapacity(String vehicleCapacity) { this.vehicleCapacity = vehicleCapacity; }
    public List<Long> getVehicleIds() { return vehicleIds; }
    public void setVehicleIds(List<Long> vehicleIds) { this.vehicleIds = vehicleIds; }
    public String getReservedVehicleIds() { return reservedVehicleIds; }
    public void setReservedVehicleIds(String reservedVehicleIds) { this.reservedVehicleIds = reservedVehicleIds; }
    public List<String> getReservedVehicleCodes() { return reservedVehicleCodes; }
    public void setReservedVehicleCodes(List<String> reservedVehicleCodes) { this.reservedVehicleCodes = reservedVehicleCodes; }
    public boolean isVehiclesReturned() { return vehiclesReturned; }
    public void setVehiclesReturned(boolean vehiclesReturned) { this.vehiclesReturned = vehiclesReturned; }
    public LocalDateTime getReturnedAt() { return returnedAt; }
    public void setReturnedAt(LocalDateTime returnedAt) { this.returnedAt = returnedAt; }
    public LocalDateTime getAllocationDate() { return allocationDate; }
    public void setAllocationDate(LocalDateTime allocationDate) { this.allocationDate = allocationDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Long getVolunteerId() { return volunteerId; }
    public void setVolunteerId(Long volunteerId) { this.volunteerId = volunteerId; }
    public String getOperatorName() { return operatorName; }
    public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
    public Long getAssignedTaskId() { return assignedTaskId; }
    public void setAssignedTaskId(Long assignedTaskId) { this.assignedTaskId = assignedTaskId; }
    public String getAssignedVolunteerName() { return assignedVolunteerName; }
    public void setAssignedVolunteerName(String assignedVolunteerName) { this.assignedVolunteerName = assignedVolunteerName; }
    public String getDispatchStatus() { return dispatchStatus; }
    public void setDispatchStatus(String dispatchStatus) { this.dispatchStatus = dispatchStatus; }
    public String getVehicleReturnStatus() { return vehicleReturnStatus; }
    public void setVehicleReturnStatus(String vehicleReturnStatus) { this.vehicleReturnStatus = vehicleReturnStatus; }
}
