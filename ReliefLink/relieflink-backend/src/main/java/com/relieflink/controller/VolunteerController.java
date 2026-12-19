package com.relieflink.controller;

import com.relieflink.dto.DispatchTaskDto;
import com.relieflink.dto.VolunteerDto;
import com.relieflink.service.DispatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/volunteer")
public class VolunteerController {

    private final DispatchService dispatchService;

    public VolunteerController(DispatchService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(dispatchService.getVolunteerDashboard(auth.getName()));
    }

    @GetMapping("/tasks")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<List<DispatchTaskDto>> getTasks(Authentication auth) {
        return ResponseEntity.ok(dispatchService.getVolunteerTasks(auth.getName()));
    }

    @RequestMapping(value = "/tasks/{id}/accept", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<DispatchTaskDto> acceptTask(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(dispatchService.acceptTask(auth.getName(), id));
    }

    @GetMapping("/directory")
    @PreAuthorize("hasAnyRole('MAIN_COORDINATOR', 'FIELD_COORDINATOR', 'ADMIN')")
    public ResponseEntity<List<VolunteerDto>> listVolunteers() {
        return ResponseEntity.ok(dispatchService.getAllVolunteers());
    }
}
