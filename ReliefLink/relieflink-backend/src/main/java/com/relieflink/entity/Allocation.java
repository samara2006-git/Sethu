package com.relieflink.entity;

import com.relieflink.entity.enums.AllocationStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Allocation")
public class Allocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "allocation_id")
    private Long allocationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "need_id", nullable = false)
    private AidNeed aidNeed;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offer_id", nullable = false)
    private ResourceOffer resourceOffer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "main_coordinator_id", nullable = false)
    private MainCoordinator mainCoordinator;

    @Column(name = "allocated_quantity", nullable = false)
    private Integer allocatedQuantity;

    @Column(name = "allocated_region", nullable = false, length = 150)
    private String allocatedRegion;

    @Column(name = "vehicle_type", length = 80)
    private String vehicleType;

    @Column(name = "vehicle_capacity", length = 120)
    private String vehicleCapacity;

    @Column(name = "reserved_vehicle_ids", length = 255)
    private String reservedVehicleIds;

    @Column(name = "vehicles_returned", nullable = false)
    private boolean vehiclesReturned = false;

    @Column(name = "returned_at")
    private LocalDateTime returnedAt;

    @Column(name = "allocation_date", nullable = false, updatable = false)
    private LocalDateTime allocationDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private AllocationStatus status = AllocationStatus.CONFIRMED;

    @Column(name = "remarks", length = 400)
    private String remarks;

    @OneToMany(mappedBy = "allocation", fetch = FetchType.LAZY)
    private List<DispatchTask> dispatchTasks = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.allocationDate = LocalDateTime.now();
    }

    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }
    public AidNeed getAidNeed() { return aidNeed; }
    public void setAidNeed(AidNeed aidNeed) { this.aidNeed = aidNeed; }
    public ResourceOffer getResourceOffer() { return resourceOffer; }
    public void setResourceOffer(ResourceOffer resourceOffer) { this.resourceOffer = resourceOffer; }
    public MainCoordinator getMainCoordinator() { return mainCoordinator; }
    public void setMainCoordinator(MainCoordinator mainCoordinator) { this.mainCoordinator = mainCoordinator; }
    public Integer getAllocatedQuantity() { return allocatedQuantity; }
    public void setAllocatedQuantity(Integer allocatedQuantity) { this.allocatedQuantity = allocatedQuantity; }
    public String getAllocatedRegion() { return allocatedRegion; }
    public void setAllocatedRegion(String allocatedRegion) { this.allocatedRegion = allocatedRegion; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getVehicleCapacity() { return vehicleCapacity; }
    public void setVehicleCapacity(String vehicleCapacity) { this.vehicleCapacity = vehicleCapacity; }
    public String getReservedVehicleIds() { return reservedVehicleIds; }
    public void setReservedVehicleIds(String reservedVehicleIds) { this.reservedVehicleIds = reservedVehicleIds; }
    public boolean isVehiclesReturned() { return vehiclesReturned; }
    public void setVehiclesReturned(boolean vehiclesReturned) { this.vehiclesReturned = vehiclesReturned; }
    public LocalDateTime getReturnedAt() { return returnedAt; }
    public void setReturnedAt(LocalDateTime returnedAt) { this.returnedAt = returnedAt; }
    public LocalDateTime getAllocationDate() { return allocationDate; }
    public AllocationStatus getStatus() { return status; }
    public void setStatus(AllocationStatus status) { this.status = status; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public List<DispatchTask> getDispatchTasks() { return dispatchTasks; }
}
