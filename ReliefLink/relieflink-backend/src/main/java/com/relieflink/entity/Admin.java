package com.relieflink.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Admin")
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "admin_id")
    private Long adminId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "department", nullable = false, length = 120)
    private String department;

    @Column(name = "office_title", nullable = false, length = 120)
    private String officeTitle;

    @OneToMany(mappedBy = "verifiedByAdmin", fetch = FetchType.LAZY)
    private List<Organization> verifiedOrganizations = new ArrayList<>();

    public Long getAdminId() { return adminId; }
    public void setAdminId(Long adminId) { this.adminId = adminId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getOfficeTitle() { return officeTitle; }
    public void setOfficeTitle(String officeTitle) { this.officeTitle = officeTitle; }
    public List<Organization> getVerifiedOrganizations() { return verifiedOrganizations; }
}
