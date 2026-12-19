package com.relieflink.entity;

import com.relieflink.entity.enums.DispatchStatus;
import com.relieflink.entity.enums.UrgencyLevel;
import com.relieflink.entity.enums.VehicleReturnStatus;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "Dispatch_Task")
public class DispatchTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "task_id")
    private Long taskId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocation_id", nullable = false)
    private Allocation allocation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "volunteer_id", nullable = false)
    private Volunteer volunteer;

    @Column(name = "delivery_location", nullable = false, length = 200)
    private String deliveryLocation;

    @Column(name = "assigned_quantity", nullable = false)
    private Integer assignedQuantity;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private DispatchStatus status = DispatchStatus.ASSIGNED;

    @Column(name = "vehicle_type", length = 80)
    private String vehicleType;

    @Column(name = "vehicle_capacity", length = 120)
    private String vehicleCapacity;

    @Column(name = "operator_name", length = 120)
    private String operatorName;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_return_status", nullable = false)
    private VehicleReturnStatus vehicleReturnStatus = VehicleReturnStatus.NOT_APPLICABLE;

    @Column(name = "returned_at")
    private LocalDateTime returnedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    private UrgencyLevel priority = UrgencyLevel.MEDIUM;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "assigned_at", nullable = false, updatable = false)
    private LocalDateTime assignedAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "notes", length = 400)
    private String notes;

    @OneToOne(mappedBy = "dispatchTask", fetch = FetchType.LAZY)
    private DeliveryAcknowledgement deliveryAcknowledgement;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.assignedAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
    public Allocation getAllocation() { return allocation; }
    public void setAllocation(Allocation allocation) { this.allocation = allocation; }
    public Volunteer getVolunteer() { return volunteer; }
    public void setVolunteer(Volunteer volunteer) { this.volunteer = volunteer; }
    public String getDeliveryLocation() { return deliveryLocation; }
    public void setDeliveryLocation(String deliveryLocation) { this.deliveryLocation = deliveryLocation; }
    public Integer getAssignedQuantity() { return assignedQuantity; }
    public void setAssignedQuantity(Integer assignedQuantity) { this.assignedQuantity = assignedQuantity; }
    public DispatchStatus getStatus() { return status; }
    public void setStatus(DispatchStatus status) { this.status = status; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getVehicleCapacity() { return vehicleCapacity; }
    public void setVehicleCapacity(String vehicleCapacity) { this.vehicleCapacity = vehicleCapacity; }
    public String getOperatorName() { return operatorName; }
    public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
    public VehicleReturnStatus getVehicleReturnStatus() { return vehicleReturnStatus; }
    public void setVehicleReturnStatus(VehicleReturnStatus vehicleReturnStatus) { this.vehicleReturnStatus = vehicleReturnStatus; }
    public LocalDateTime getReturnedAt() { return returnedAt; }
    public void setReturnedAt(LocalDateTime returnedAt) { this.returnedAt = returnedAt; }
    public UrgencyLevel getPriority() { return priority; }
    public void setPriority(UrgencyLevel priority) { this.priority = priority; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public DeliveryAcknowledgement getDeliveryAcknowledgement() { return deliveryAcknowledgement; }
}
