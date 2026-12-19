package com.relieflink.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Volunteer")
public class Volunteer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "volunteer_id")
    private Long volunteerId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "skills", nullable = false, length = 255)
    private String skills;

    @Column(name = "availability_status", nullable = false, length = 40)
    private String availabilityStatus = "AVAILABLE";

    @Column(name = "assigned_area", length = 120)
    private String assignedArea;

    @Column(name = "vehicle_type", length = 80)
    private String vehicleType;

    @Column(name = "emergency_contact", length = 60)
    private String emergencyContact;

    @OneToMany(mappedBy = "volunteer", fetch = FetchType.LAZY)
    private List<DispatchTask> dispatchTasks = new ArrayList<>();

    public Long getVolunteerId() { return volunteerId; }
    public void setVolunteerId(Long volunteerId) { this.volunteerId = volunteerId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
    public String getAssignedArea() { return assignedArea; }
    public void setAssignedArea(String assignedArea) { this.assignedArea = assignedArea; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
    public List<DispatchTask> getDispatchTasks() { return dispatchTasks; }
}
