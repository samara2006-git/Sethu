package com.relieflink.controller;

import com.relieflink.dto.DeliveryAcknowledgementDto;
import com.relieflink.service.DispatchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery-acknowledgements")
public class DeliveryAcknowledgementController {

    private final DispatchService dispatchService;

    public DeliveryAcknowledgementController(DispatchService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @PostMapping
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<DeliveryAcknowledgementDto> createAcknowledgement(
            @Valid @RequestBody DeliveryAcknowledgementDto dto,
            Authentication auth) {
        return ResponseEntity.ok(dispatchService.createAcknowledgement(auth.getName(), dto));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'FIELD_COORDINATOR', 'MAIN_COORDINATOR')")
    public ResponseEntity<List<DeliveryAcknowledgementDto>> getAcknowledgements() {
        return ResponseEntity.ok(dispatchService.getAllAcknowledgements());
    }
}
