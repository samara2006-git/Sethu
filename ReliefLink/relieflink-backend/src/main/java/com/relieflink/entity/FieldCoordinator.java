package com.relieflink.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Field_Coordinator")
public class FieldCoordinator {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "coordinator_id")
    private Long coordinatorId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "main_coordinator_id", nullable = false)
    private MainCoordinator mainCoordinator;

    @Column(name = "assigned_area", nullable = false, unique = true, length = 120)
    private String assignedArea;

    @Column(name = "office_location", length = 180)
    private String officeLocation;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @OneToMany(mappedBy = "assignedCoordinator", fetch = FetchType.LAZY)
    private List<User> communityUsers = new ArrayList<>();

    @OneToMany(mappedBy = "assignedCoordinator", fetch = FetchType.LAZY)
    private List<CommunityRequest> communityRequests = new ArrayList<>();

    public Long getCoordinatorId() { return coordinatorId; }
    public void setCoordinatorId(Long coordinatorId) { this.coordinatorId = coordinatorId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public MainCoordinator getMainCoordinator() { return mainCoordinator; }
    public void setMainCoordinator(MainCoordinator mainCoordinator) { this.mainCoordinator = mainCoordinator; }
    public String getAssignedArea() { return assignedArea; }
    public void setAssignedArea(String assignedArea) { this.assignedArea = assignedArea; }
    public String getOfficeLocation() { return officeLocation; }
    public void setOfficeLocation(String officeLocation) { this.officeLocation = officeLocation; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public List<User> getCommunityUsers() { return communityUsers; }
    public List<CommunityRequest> getCommunityRequests() { return communityRequests; }
}
