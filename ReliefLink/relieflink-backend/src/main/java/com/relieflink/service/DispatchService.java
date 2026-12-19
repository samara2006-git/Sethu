package com.relieflink.service;

import com.relieflink.dto.DeliveryAcknowledgementDto;
import com.relieflink.dto.DispatchTaskDto;
import com.relieflink.dto.VolunteerDto;
import java.util.List;
import java.util.Map;

public interface DispatchService {
    Map<String, Object> getVolunteerDashboard(String volunteerEmail);
    List<VolunteerDto> getAllVolunteers();
    List<DispatchTaskDto> getVolunteerTasks(String volunteerEmail);
    DispatchTaskDto acceptTask(String volunteerEmail, Long taskId);
    DispatchTaskDto createDispatchTask(DispatchTaskDto dto);
    List<DispatchTaskDto> getAllDispatchTasks(String userEmail);
    DispatchTaskDto updateTaskStatus(String userEmail, Long taskId, String status, String notes);
    DispatchTaskDto recordVehicleReturn(String userEmail, Long taskId, String returnLocation, String remarks);
    DeliveryAcknowledgementDto createAcknowledgement(String volunteerEmail, DeliveryAcknowledgementDto dto);
    List<DeliveryAcknowledgementDto> getAllAcknowledgements();
}
