package com.relieflink.controller;

import com.relieflink.dto.OrganizationDto;
import com.relieflink.service.ResourceOfferService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/organizations")
@PreAuthorize("hasRole('ORGANIZATION')")
public class OrganizationController {

    private final ResourceOfferService resourceOfferService;

    public OrganizationController(ResourceOfferService resourceOfferService) {
        this.resourceOfferService = resourceOfferService;
    }

    @GetMapping("/profile")
    public ResponseEntity<OrganizationDto> getProfile(Authentication auth) {
        return ResponseEntity.ok(resourceOfferService.getOrganizationProfile(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<OrganizationDto> updateProfile(@RequestBody OrganizationDto dto, Authentication auth) {
        return ResponseEntity.ok(resourceOfferService.updateOrganizationProfile(auth.getName(), dto));
    }
}
