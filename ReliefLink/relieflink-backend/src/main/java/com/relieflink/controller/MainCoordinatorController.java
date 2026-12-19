package com.relieflink.controller;

import com.relieflink.dto.*;
import com.relieflink.service.CoordinationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/main-coordinator")
@PreAuthorize("hasRole('MAIN_COORDINATOR')")
public class MainCoordinatorController {

    private final CoordinationService coordinationService;

    public MainCoordinatorController(CoordinationService coordinationService) {
        this.coordinationService = coordinationService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(coordinationService.getMainCoordinatorDashboard(auth.getName()));
    }

    @GetMapping("/field-coordinators")
    public ResponseEntity<List<FieldCoordinatorSummaryDto>> getFieldCoordinators() {
        return ResponseEntity.ok(coordinationService.getAllFieldCoordinators());
    }

    @GetMapping("/escalated-requests")
    public ResponseEntity<List<CommunityRequestDto>> getEscalatedRequests() {
        return ResponseEntity.ok(coordinationService.getEscalatedRequests());
    }

    @GetMapping("/verified-requests")
    public ResponseEntity<List<CommunityRequestDto>> getVerifiedRequests() {
        return ResponseEntity.ok(coordinationService.getVerifiedRequests());
    }

    @GetMapping("/aid-needs")
    public ResponseEntity<List<AidNeedDto>> getAidNeeds() {
        return ResponseEntity.ok(coordinationService.getAllAidNeeds());
    }

    @GetMapping("/aid-needs/approved")
    public ResponseEntity<List<AidNeedDto>> getApprovedAidNeeds() {
        return ResponseEntity.ok(coordinationService.getApprovedAidNeeds());
    }

    @GetMapping("/resources")
    public ResponseEntity<List<ResourceOfferDto>> getResources(
            @RequestParam(required = false) String resourceType,
            @RequestParam(required = false) Long organizationId,
            @RequestParam(required = false) Boolean onlyAvailable) {
        return ResponseEntity.ok(coordinationService.getMainCoordinatorResources(resourceType, organizationId, onlyAvailable));
    }

    @PostMapping("/aid-needs/approve")
    public ResponseEntity<AidNeedDto> approveAidNeed(@RequestBody ActionDecisionDto decision, Authentication auth) {
        boolean approve = decision.getStatus() == null || !"REJECTED".equalsIgnoreCase(decision.getStatus());
        String remarks = decision.getRemarks() != null ? decision.getRemarks() : decision.getReason();
        return ResponseEntity.ok(coordinationService.approveOrRejectAidNeed(auth.getName(), decision.getNeedId(), approve, remarks));
    }

    @RequestMapping(value = "/aid-needs/{id}/approve", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<AidNeedDto> approveAidNeedById(@PathVariable Long id,
                                                         @RequestBody(required = false) ActionDecisionDto decision,
                                                         Authentication auth) {
        String remarks = decision != null ? decision.getRemarks() : null;
        return ResponseEntity.ok(coordinationService.approveOrRejectAidNeed(auth.getName(), id, true, remarks));
    }

    @RequestMapping(value = "/aid-needs/{id}/reject", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<AidNeedDto> rejectAidNeedById(@PathVariable Long id,
                                                        @RequestBody(required = false) ActionDecisionDto decision,
                                                        Authentication auth) {
        String remarks = decision != null
                ? (decision.getReason() != null ? decision.getReason() : decision.getRemarks())
                : "Rejected by Main Coordinator.";
        return ResponseEntity.ok(coordinationService.approveOrRejectAidNeed(auth.getName(), id, false, remarks));
    }

    @RequestMapping(value = "/requests/{requestId}/approve", method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<AidNeedDto> approveRequestById(@PathVariable Long requestId,
                                                         @RequestBody(required = false) ActionDecisionDto decision,
                                                         Authentication auth) {
        String remarks = decision != null ? decision.getRemarks() : null;
        return ResponseEntity.ok(coordinationService.approveOrRejectRequest(auth.getName(), requestId, true, remarks));
    }

    @RequestMapping(value = "/requests/{requestId}/reject", method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<AidNeedDto> rejectRequestById(@PathVariable Long requestId,
                                                        @RequestBody ActionDecisionDto decision,
                                                        Authentication auth) {
        String remarks = decision.getReason() != null ? decision.getReason() : decision.getRemarks();
        return ResponseEntity.ok(coordinationService.approveOrRejectRequest(auth.getName(), requestId, false, remarks));
    }
}
