package com.relieflink.controller;

import com.relieflink.dto.ActionDecisionDto;
import com.relieflink.dto.OrganizationDto;
import com.relieflink.dto.UserSummaryDto;
import com.relieflink.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/organizations")
    public ResponseEntity<List<OrganizationDto>> getAllOrganizations() {
        return ResponseEntity.ok(adminService.getAllOrganizations());
    }

    @PutMapping("/organizations/{id}/approve")
    public ResponseEntity<OrganizationDto> approveOrganization(@PathVariable Long id,
                                                               @RequestBody(required = false) ActionDecisionDto decision,
                                                               Authentication auth) {
        String remarks = decision != null ? decision.getRemarks() : "Official registration verified.";
        return ResponseEntity.ok(adminService.approveOrganization(id, auth.getName(), remarks));
    }

    @PutMapping("/organizations/{id}/reject")
    public ResponseEntity<OrganizationDto> rejectOrganization(@PathVariable Long id,
                                                              @RequestBody(required = false) ActionDecisionDto decision,
                                                              Authentication auth) {
        String remarks = decision != null && decision.getRemarks() != null
                ? decision.getRemarks()
                : (decision != null ? decision.getReason() : "Registration details could not be verified.");
        return ResponseEntity.ok(adminService.rejectOrganization(id, auth.getName(), remarks));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserSummaryDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(adminService.getOverviewStats());
    }
}
