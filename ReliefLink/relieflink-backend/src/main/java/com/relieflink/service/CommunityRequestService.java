package com.relieflink.service;

import com.relieflink.dto.CommunityRequestDto;
import java.util.List;

public interface CommunityRequestService {
    CommunityRequestDto createRequest(String userEmail, CommunityRequestDto dto);
    List<CommunityRequestDto> getMyRequests(String userEmail);
    CommunityRequestDto getRequestById(Long id);
    List<CommunityRequestDto> getAreaRequests(String coordinatorEmail);
    CommunityRequestDto markUnderReview(Long id, String coordinatorEmail, String fieldNotes);
    CommunityRequestDto verifyRequest(Long id, String coordinatorEmail, String fieldNotes);
    CommunityRequestDto rejectRequest(Long id, String coordinatorEmail, String reason);
}
