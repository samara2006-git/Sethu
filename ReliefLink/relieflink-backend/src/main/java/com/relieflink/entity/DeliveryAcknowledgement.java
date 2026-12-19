package com.relieflink.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "Delivery_Acknowledgement")
public class DeliveryAcknowledgement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "acknowledgement_id")
    private Long acknowledgementId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false, unique = true)
    private DispatchTask dispatchTask;

    @Column(name = "acknowledged_at", nullable = false, updatable = false)
    private LocalDateTime acknowledgedAt;

    @Column(name = "recipient_name", nullable = false, length = 120)
    private String recipientName;

    @Column(name = "completion_status", nullable = false, length = 40)
    private String completionStatus = "DELIVERED";

    @Column(name = "delivered_quantity")
    private Integer deliveredQuantity;

    @Column(name = "vehicle_returned")
    private Boolean vehicleReturned;

    @Column(name = "vehicle_return_status", length = 40)
    private String vehicleReturnStatus;

    @Column(name = "remarks", length = 500)
    private String remarks;

    @Column(name = "confirmed_by_coordinator", nullable = false)
    private boolean confirmedByCoordinator = true;

    @PrePersist
    protected void onCreate() {
        this.acknowledgedAt = LocalDateTime.now();
    }

    public Long getAcknowledgementId() { return acknowledgementId; }
    public void setAcknowledgementId(Long acknowledgementId) { this.acknowledgementId = acknowledgementId; }
    public DispatchTask getDispatchTask() { return dispatchTask; }
    public void setDispatchTask(DispatchTask dispatchTask) { this.dispatchTask = dispatchTask; }
    public LocalDateTime getAcknowledgedAt() { return acknowledgedAt; }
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
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public boolean isConfirmedByCoordinator() { return confirmedByCoordinator; }
    public void setConfirmedByCoordinator(boolean confirmedByCoordinator) { this.confirmedByCoordinator = confirmedByCoordinator; }
}
