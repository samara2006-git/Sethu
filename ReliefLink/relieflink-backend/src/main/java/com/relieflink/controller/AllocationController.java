package com.relieflink.controller;

import com.relieflink.dto.AllocationDto;
import com.relieflink.service.CoordinationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/allocations")
public class AllocationController {

    private final CoordinationService coordinationService;

    public AllocationController(CoordinationService coordinationService) {
        this.coordinationService = coordinationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('MAIN_COORDINATOR')")
    public ResponseEntity<AllocationDto> createAllocation(@Valid @RequestBody AllocationDto dto,
                                                          Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(coordinationService.createAllocation(auth.getName(), dto));
    }

    @GetMapping
    public ResponseEntity<List<AllocationDto>> getAllocations(Authentication auth) {
        return ResponseEntity.ok(coordinationService.getAllocations(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AllocationDto> getAllocationById(@PathVariable Long id) {
        return ResponseEntity.ok(coordinationService.getAllocationById(id));
    }
}
