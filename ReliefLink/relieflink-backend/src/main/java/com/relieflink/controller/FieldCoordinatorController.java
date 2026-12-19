package com.relieflink.controller;

import com.relieflink.dto.*;
import com.relieflink.service.CommunityRequestService;
import com.relieflink.service.CoordinationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/field-coordinator")
@PreAuthorize("hasRole('FIELD_COORDINATOR')")
public class FieldCoordinatorController {

    private final CoordinationService coordinationService;
    private final CommunityRequestService requestService;

    public FieldCoordinatorController(CoordinationService coordinationService,
                                      CommunityRequestService requestService) {
        this.coordinationService = coordinationService;
        this.requestService = requestService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(coordinationService.getFieldCoordinatorDashboard(auth.getName()));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserSummaryDto>> getUsers(Authentication auth) {
        return ResponseEntity.ok(coordinationService.getFieldCoordinatorUsers(auth.getName()));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<CommunityRequestDto>> getRequests(Authentication auth) {
        return ResponseEntity.ok(coordinationService.getFieldCoordinatorRequests(auth.getName()));
    }

    @RequestMapping(value = "/requests/{requestId}/verify", method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<CommunityRequestDto> verifyAndEscalate(@PathVariable Long requestId,
                                                                 @RequestBody(required = false) ActionDecisionDto decision,
                                                                 Authentication auth) {
        String notes = decision != null ? decision.getRemarks() : "Verified on-site and escalated to Main Coordinator.";
        return ResponseEntity.ok(requestService.verifyRequest(requestId, auth.getName(), notes));
    }

    @GetMapping("/available-resources")
    public ResponseEntity<List<ResourceOfferDto>> getAvailableResources() {
        return ResponseEntity.ok(coordinationService.getFieldCoordinatorAvailableResources());
    }

    @PostMapping("/escalate")
    public ResponseEntity<AidNeedDto> escalate(@Valid @RequestBody EscalationRequestDto dto, Authentication auth) {
        return ResponseEntity.ok(coordinationService.escalateRequests(auth.getName(), dto));
    }
}
