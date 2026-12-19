package com.relieflink.controller;

import com.relieflink.dto.ActionDecisionDto;
import com.relieflink.dto.CommunityRequestDto;
import com.relieflink.service.CommunityRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/requests", "/api/community-requests"})
public class CommunityRequestController {

    private final CommunityRequestService requestService;

    public CommunityRequestController(CommunityRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    @PreAuthorize("hasRole('COMMUNITY_USER')")
    public ResponseEntity<CommunityRequestDto> createRequest(@Valid @RequestBody CommunityRequestDto dto,
                                                             Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requestService.createRequest(auth.getName(), dto));
    }

    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('COMMUNITY_USER')")
    public ResponseEntity<List<CommunityRequestDto>> getMyRequests(Authentication auth) {
        return ResponseEntity.ok(requestService.getMyRequests(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CommunityRequestDto> getRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(requestService.getRequestById(id));
    }

    @GetMapping("/area")
    @PreAuthorize("hasRole('FIELD_COORDINATOR')")
    public ResponseEntity<List<CommunityRequestDto>> getAreaRequests(Authentication auth) {
        return ResponseEntity.ok(requestService.getAreaRequests(auth.getName()));
    }

    @RequestMapping(value = "/{id}/under-review", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasRole('FIELD_COORDINATOR')")
    public ResponseEntity<CommunityRequestDto> markUnderReview(@PathVariable Long id,
                                                               @RequestBody(required = false) ActionDecisionDto decision,
                                                               Authentication auth) {
        String notes = decision != null ? decision.getRemarks() : null;
        return ResponseEntity.ok(requestService.markUnderReview(id, auth.getName(), notes));
    }

    @RequestMapping(value = "/{id}/verify", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasRole('FIELD_COORDINATOR')")
    public ResponseEntity<CommunityRequestDto> verifyRequest(@PathVariable Long id,
                                                             @RequestBody(required = false) ActionDecisionDto decision,
                                                             Authentication auth) {
        String notes = decision != null ? decision.getRemarks() : "Verified by field coordinator.";
        return ResponseEntity.ok(requestService.verifyRequest(id, auth.getName(), notes));
    }

    @RequestMapping(value = "/{id}/reject", method = {RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasRole('FIELD_COORDINATOR')")
    public ResponseEntity<CommunityRequestDto> rejectRequest(@PathVariable Long id,
                                                             @RequestBody ActionDecisionDto decision,
                                                             Authentication auth) {
        String reason = decision.getReason() != null ? decision.getReason() : decision.getRemarks();
        return ResponseEntity.ok(requestService.rejectRequest(id, auth.getName(), reason));
    }
}
