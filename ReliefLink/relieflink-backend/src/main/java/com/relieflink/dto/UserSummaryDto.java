package com.relieflink.dto;

import java.time.LocalDateTime;

public class UserSummaryDto {
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private String area;
    private boolean emailVerified;
    private Long assignedCoordinatorId;
    private String assignedCoordinatorName;
    private LocalDateTime createdAt;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public Long getAssignedCoordinatorId() { return assignedCoordinatorId; }
    public void setAssignedCoordinatorId(Long assignedCoordinatorId) { this.assignedCoordinatorId = assignedCoordinatorId; }
    public String getAssignedCoordinatorName() { return assignedCoordinatorName; }
    public void setAssignedCoordinatorName(String assignedCoordinatorName) { this.assignedCoordinatorName = assignedCoordinatorName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
