package com.relieflink.controller;

import com.relieflink.dto.AidNeedDto;
import com.relieflink.service.CoordinationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/aid-needs")
public class AidNeedController {

    private final CoordinationService coordinationService;

    public AidNeedController(CoordinationService coordinationService) {
        this.coordinationService = coordinationService;
    }

    @GetMapping
    public ResponseEntity<List<AidNeedDto>> getAllAidNeeds() {
        return ResponseEntity.ok(coordinationService.getAllAidNeeds());
    }

    @GetMapping("/approved")
    public ResponseEntity<List<AidNeedDto>> getApprovedAidNeeds() {
        return ResponseEntity.ok(coordinationService.getApprovedAidNeeds());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AidNeedDto> getAidNeedById(@PathVariable Long id) {
        return ResponseEntity.ok(coordinationService.getAidNeedById(id));
    }
}
