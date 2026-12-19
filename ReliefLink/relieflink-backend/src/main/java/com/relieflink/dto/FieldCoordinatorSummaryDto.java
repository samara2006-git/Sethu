package com.relieflink.dto;

public class FieldCoordinatorSummaryDto {
    private Long coordinatorId;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String assignedArea;
    private String officeLocation;
    private boolean active;
    private long communityUserCount;
    private long pendingRequests;
    private long verifiedRequests;
    private long escalatedRequests;

    public Long getCoordinatorId() { return coordinatorId; }
    public void setCoordinatorId(Long coordinatorId) { this.coordinatorId = coordinatorId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAssignedArea() { return assignedArea; }
    public void setAssignedArea(String assignedArea) { this.assignedArea = assignedArea; }
    public String getOfficeLocation() { return officeLocation; }
    public void setOfficeLocation(String officeLocation) { this.officeLocation = officeLocation; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public long getCommunityUserCount() { return communityUserCount; }
    public void setCommunityUserCount(long communityUserCount) { this.communityUserCount = communityUserCount; }
    public long getPendingRequests() { return pendingRequests; }
    public void setPendingRequests(long pendingRequests) { this.pendingRequests = pendingRequests; }
    public long getVerifiedRequests() { return verifiedRequests; }
    public void setVerifiedRequests(long verifiedRequests) { this.verifiedRequests = verifiedRequests; }
    public long getEscalatedRequests() { return escalatedRequests; }
    public void setEscalatedRequests(long escalatedRequests) { this.escalatedRequests = escalatedRequests; }
}
