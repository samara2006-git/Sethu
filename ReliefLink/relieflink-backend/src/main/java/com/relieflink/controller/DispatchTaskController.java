package com.relieflink.controller;

import com.relieflink.dto.ActionDecisionDto;
import com.relieflink.dto.DispatchTaskDto;
import com.relieflink.service.DispatchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dispatch-tasks")
public class DispatchTaskController {

    private final DispatchService dispatchService;

    public DispatchTaskController(DispatchService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MAIN_COORDINATOR', 'FIELD_COORDINATOR')")
    public ResponseEntity<DispatchTaskDto> createTask(@Valid @RequestBody DispatchTaskDto dto) {
        return ResponseEntity.ok(dispatchService.createDispatchTask(dto));
    }

    @GetMapping
    public ResponseEntity<List<DispatchTaskDto>> getTasks(Authentication auth) {
        return ResponseEntity.ok(dispatchService.getAllDispatchTasks(auth.getName()));
    }

    @RequestMapping(value = "/{id}/status", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'FIELD_COORDINATOR', 'MAIN_COORDINATOR')")
    public ResponseEntity<DispatchTaskDto> updateStatus(@PathVariable Long id,
                                                        @RequestBody ActionDecisionDto dto,
                                                        Authentication auth) {
        return ResponseEntity.ok(dispatchService.updateTaskStatus(auth.getName(), id, dto.getStatus(), dto.getRemarks()));
    }

    @RequestMapping(value = "/{id}/return", method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'FIELD_COORDINATOR', 'MAIN_COORDINATOR', 'ORGANIZATION')")
    public ResponseEntity<DispatchTaskDto> recordReturn(@PathVariable Long id,
                                                        @RequestBody(required = false) ActionDecisionDto dto,
                                                        Authentication auth) {
        String loc = dto != null ? dto.getReturnLocation() : null;
        String rem = dto != null ? dto.getRemarks() : null;
        return ResponseEntity.ok(dispatchService.recordVehicleReturn(auth.getName(), id, loc, rem));
    }
}
