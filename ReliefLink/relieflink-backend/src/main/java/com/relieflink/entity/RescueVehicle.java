package com.relieflink.entity;

import com.relieflink.entity.enums.VehicleAvailabilityStatus;
import jakarta.persistence.*;

@Entity
@Table(name = "Rescue_Vehicle")
public class RescueVehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicle_id")
    private Long vehicleId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offer_id", nullable = false)
    private ResourceOffer resourceOffer;

    @Column(name = "vehicle_code", nullable = false, unique = true, length = 80)
    private String vehicleCode;

    @Column(name = "vehicle_type", nullable = false, length = 80)
    private String vehicleType;

    @Column(name = "capacity", length = 120)
    private String capacity;

    @Column(name = "current_location", length = 180)
    private String currentLocation;

    @Enumerated(EnumType.STRING)
    @Column(name = "availability_status", nullable = false)
    private VehicleAvailabilityStatus availabilityStatus = VehicleAvailabilityStatus.AVAILABLE;

    @Column(name = "active_allocation_id")
    private Long activeAllocationId;

    @Column(name = "remarks", length = 300)
    private String remarks;

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public ResourceOffer getResourceOffer() { return resourceOffer; }
    public void setResourceOffer(ResourceOffer resourceOffer) { this.resourceOffer = resourceOffer; }
    public String getVehicleCode() { return vehicleCode; }
    public void setVehicleCode(String vehicleCode) { this.vehicleCode = vehicleCode; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getCapacity() { return capacity; }
    public void setCapacity(String capacity) { this.capacity = capacity; }
    public String getCurrentLocation() { return currentLocation; }
    public void setCurrentLocation(String currentLocation) { this.currentLocation = currentLocation; }
    public VehicleAvailabilityStatus getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(VehicleAvailabilityStatus availabilityStatus) { this.availabilityStatus = availabilityStatus; }
    public Long getActiveAllocationId() { return activeAllocationId; }
    public void setActiveAllocationId(Long activeAllocationId) { this.activeAllocationId = activeAllocationId; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
