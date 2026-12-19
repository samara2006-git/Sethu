package com.relieflink.entity;

import com.relieflink.entity.enums.AidNeedStatus;
import com.relieflink.entity.enums.UrgencyLevel;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Aid_Need")
public class AidNeed {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "need_id")
    private Long needId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "main_coordinator_id", nullable = false)
    private MainCoordinator mainCoordinator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "field_coordinator_id")
    private FieldCoordinator fieldCoordinator;

    @Column(name = "source_request_id", unique = true)
    private Long sourceRequestId;

    @Column(name = "need_description", nullable = false, length = 500)
    private String needDescription;

    @Column(name = "resource_type", nullable = false, length = 100)
    private String resourceType;

    @Column(name = "location", nullable = false, length = 150)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "urgency", nullable = false)
    private UrgencyLevel urgency;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority_level", nullable = false)
    private UrgencyLevel priorityLevel;

    @Column(name = "priority_score", nullable = false)
    private Integer priorityScore = 0;

    @Column(name = "affected_people", nullable = false)
    private Integer affectedPeople = 0;

    @Column(name = "total_quantity_required", nullable = false)
    private Integer totalQuantityRequired;

    @Column(name = "allocated_quantity", nullable = false)
    private Integer allocatedQuantity = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", nullable = false)
    private AidNeedStatus approvalStatus = AidNeedStatus.PENDING;

    @Column(name = "coordinator_remarks", length = 500)
    private String coordinatorRemarks;

    @Column(name = "approval_date")
    private LocalDateTime approvalDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "aidNeed", fetch = FetchType.LAZY)
    private List<CommunityRequest> communityRequests = new ArrayList<>();

    @OneToMany(mappedBy = "aidNeed", fetch = FetchType.LAZY)
    private List<Allocation> allocations = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getNeedId() { return needId; }
    public void setNeedId(Long needId) { this.needId = needId; }
    public MainCoordinator getMainCoordinator() { return mainCoordinator; }
    public void setMainCoordinator(MainCoordinator mainCoordinator) { this.mainCoordinator = mainCoordinator; }
    public FieldCoordinator getFieldCoordinator() { return fieldCoordinator; }
    public void setFieldCoordinator(FieldCoordinator fieldCoordinator) { this.fieldCoordinator = fieldCoordinator; }
    public Long getSourceRequestId() { return sourceRequestId; }
    public void setSourceRequestId(Long sourceRequestId) { this.sourceRequestId = sourceRequestId; }
    public String getNeedDescription() { return needDescription; }
    public void setNeedDescription(String needDescription) { this.needDescription = needDescription; }
    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public UrgencyLevel getUrgency() { return urgency; }
    public void setUrgency(UrgencyLevel urgency) { this.urgency = urgency; }
    public UrgencyLevel getPriorityLevel() { return priorityLevel; }
    public void setPriorityLevel(UrgencyLevel priorityLevel) { this.priorityLevel = priorityLevel; }
    public Integer getPriorityScore() { return priorityScore; }
    public void setPriorityScore(Integer priorityScore) { this.priorityScore = priorityScore; }
    public Integer getAffectedPeople() { return affectedPeople; }
    public void setAffectedPeople(Integer affectedPeople) { this.affectedPeople = affectedPeople; }
    public Integer getTotalQuantityRequired() { return totalQuantityRequired; }
    public void setTotalQuantityRequired(Integer totalQuantityRequired) { this.totalQuantityRequired = totalQuantityRequired; }
    public Integer getAllocatedQuantity() { return allocatedQuantity; }
    public void setAllocatedQuantity(Integer allocatedQuantity) { this.allocatedQuantity = allocatedQuantity; }
    public AidNeedStatus getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(AidNeedStatus approvalStatus) { this.approvalStatus = approvalStatus; }
    public String getCoordinatorRemarks() { return coordinatorRemarks; }
    public void setCoordinatorRemarks(String coordinatorRemarks) { this.coordinatorRemarks = coordinatorRemarks; }
    public LocalDateTime getApprovalDate() { return approvalDate; }
    public void setApprovalDate(LocalDateTime approvalDate) { this.approvalDate = approvalDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<CommunityRequest> getCommunityRequests() { return communityRequests; }
    public List<Allocation> getAllocations() { return allocations; }
}
