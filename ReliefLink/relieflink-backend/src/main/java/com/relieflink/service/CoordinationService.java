package com.relieflink.service;

import com.relieflink.dto.*;
import java.util.List;
import java.util.Map;

public interface CoordinationService {
    // Field Coordinator
    Map<String, Object> getFieldCoordinatorDashboard(String email);
    List<UserSummaryDto> getFieldCoordinatorUsers(String email);
    List<CommunityRequestDto> getFieldCoordinatorRequests(String email);
    List<ResourceOfferDto> getFieldCoordinatorAvailableResources();
    AidNeedDto escalateRequests(String email, EscalationRequestDto dto);

    // Main Coordinator
    Map<String, Object> getMainCoordinatorDashboard(String email);
    List<FieldCoordinatorSummaryDto> getAllFieldCoordinators();
    List<CommunityRequestDto> getEscalatedRequests();
    List<CommunityRequestDto> getVerifiedRequests();
    List<AidNeedDto> getAllAidNeeds();
    List<AidNeedDto> getApprovedAidNeeds();
    AidNeedDto getAidNeedById(Long needId);
    List<ResourceOfferDto> getMainCoordinatorResources(String resourceType, Long organizationId, Boolean onlyAvailable);
    AidNeedDto approveOrRejectAidNeed(String email, Long needId, boolean approve, String remarks);
    AidNeedDto approveOrRejectRequest(String email, Long requestId, boolean approve, String remarks);

    // Allocation
    AllocationDto createAllocation(String mainCoordinatorEmail, AllocationDto dto);
    List<AllocationDto> getAllocations(String email);
    AllocationDto getAllocationById(Long id);
}
