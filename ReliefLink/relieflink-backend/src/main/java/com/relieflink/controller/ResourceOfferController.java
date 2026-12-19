package com.relieflink.controller;

import com.relieflink.dto.ResourceOfferDto;
import com.relieflink.service.ResourceOfferService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceOfferController {

    private final ResourceOfferService resourceOfferService;

    public ResourceOfferController(ResourceOfferService resourceOfferService) {
        this.resourceOfferService = resourceOfferService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ORGANIZATION')")
    public ResponseEntity<ResourceOfferDto> createOffer(@Valid @RequestBody ResourceOfferDto dto, Authentication auth) {
        return ResponseEntity.ok(resourceOfferService.createOffer(auth.getName(), dto));
    }

    @GetMapping
    public ResponseEntity<List<ResourceOfferDto>> getAllOffers(Authentication auth) {
        return ResponseEntity.ok(resourceOfferService.getAllOffers(auth.getName()));
    }

    @GetMapping("/available")
    public ResponseEntity<List<ResourceOfferDto>> getAvailableOffers(
            @RequestParam(required = false) String resourceType,
            @RequestParam(required = false) Long organizationId) {
        return ResponseEntity.ok(resourceOfferService.getAvailableOffers(resourceType, organizationId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResourceOfferDto> getOfferById(@PathVariable Long id) {
        return ResponseEntity.ok(resourceOfferService.getOfferById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ORGANIZATION')")
    public ResponseEntity<ResourceOfferDto> updateOffer(@PathVariable Long id,
                                                        @RequestBody ResourceOfferDto dto,
                                                        Authentication auth) {
        return ResponseEntity.ok(resourceOfferService.updateOffer(auth.getName(), id, dto));
    }

    @GetMapping("/{id}/vehicles")
    public ResponseEntity<List<com.relieflink.dto.RescueVehicleDto>> getVehicles(@PathVariable Long id) {
        return ResponseEntity.ok(resourceOfferService.getVehiclesForOffer(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ORGANIZATION')")
    public ResponseEntity<Void> deleteOffer(@PathVariable Long id, Authentication auth) {
        resourceOfferService.deleteOffer(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
