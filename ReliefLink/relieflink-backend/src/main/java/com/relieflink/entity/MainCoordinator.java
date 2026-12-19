package com.relieflink.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Main_Coordinator")
public class MainCoordinator {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "main_coordinator_id")
    private Long mainCoordinatorId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "command_center", nullable = false, length = 150)
    private String commandCenter;

    @Column(name = "jurisdiction", nullable = false, length = 150)
    private String jurisdiction;

    @OneToMany(mappedBy = "mainCoordinator", fetch = FetchType.LAZY)
    private List<FieldCoordinator> fieldCoordinators = new ArrayList<>();

    @OneToMany(mappedBy = "mainCoordinator", fetch = FetchType.LAZY)
    private List<AidNeed> aidNeeds = new ArrayList<>();

    @OneToMany(mappedBy = "mainCoordinator", fetch = FetchType.LAZY)
    private List<Allocation> allocations = new ArrayList<>();

    public Long getMainCoordinatorId() { return mainCoordinatorId; }
    public void setMainCoordinatorId(Long mainCoordinatorId) { this.mainCoordinatorId = mainCoordinatorId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getCommandCenter() { return commandCenter; }
    public void setCommandCenter(String commandCenter) { this.commandCenter = commandCenter; }
    public String getJurisdiction() { return jurisdiction; }
    public void setJurisdiction(String jurisdiction) { this.jurisdiction = jurisdiction; }
    public List<FieldCoordinator> getFieldCoordinators() { return fieldCoordinators; }
    public List<AidNeed> getAidNeeds() { return aidNeeds; }
    public List<Allocation> getAllocations() { return allocations; }
}
