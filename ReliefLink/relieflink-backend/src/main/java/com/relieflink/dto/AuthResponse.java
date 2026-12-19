package com.relieflink.dto;

public class AuthResponse {
    private String token;
    private Long userId;
    private String fullName;
    private String email;
    private String role;
    private String area;
    private boolean emailVerified;
    private String verificationStatus;
    private Long assignedCoordinatorId;
    private String assignedCoordinatorName;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public Long getAssignedCoordinatorId() { return assignedCoordinatorId; }
    public void setAssignedCoordinatorId(Long assignedCoordinatorId) { this.assignedCoordinatorId = assignedCoordinatorId; }
    public String getAssignedCoordinatorName() { return assignedCoordinatorName; }
    public void setAssignedCoordinatorName(String assignedCoordinatorName) { this.assignedCoordinatorName = assignedCoordinatorName; }
}
