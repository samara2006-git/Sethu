package com.relieflink.service;

import com.relieflink.dto.OrganizationDto;
import com.relieflink.dto.UserSummaryDto;
import java.util.List;
import java.util.Map;

public interface AdminService {
    List<OrganizationDto> getAllOrganizations();
    OrganizationDto approveOrganization(Long organizationId, String adminEmail, String remarks);
    OrganizationDto rejectOrganization(Long organizationId, String adminEmail, String remarks);
    List<UserSummaryDto> getAllUsers();
    Map<String, Object> getOverviewStats();
}
