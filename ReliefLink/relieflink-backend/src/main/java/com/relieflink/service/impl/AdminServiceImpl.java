package com.relieflink.service.impl;

import com.relieflink.dto.OrganizationDto;
import com.relieflink.dto.UserSummaryDto;
import com.relieflink.entity.Admin;
import com.relieflink.entity.Organization;
import com.relieflink.entity.User;
import com.relieflink.entity.enums.VerificationStatus;
import com.relieflink.exception.ResourceNotFoundException;
import com.relieflink.repository.AdminRepository;
import com.relieflink.repository.OrganizationRepository;
import com.relieflink.repository.UserRepository;
import com.relieflink.service.AdminService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminServiceImpl implements AdminService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final AdminRepository adminRepository;

    public AdminServiceImpl(OrganizationRepository organizationRepository,
                            UserRepository userRepository,
                            AdminRepository adminRepository) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.adminRepository = adminRepository;
    }

    @Override
    public List<OrganizationDto> getAllOrganizations() {
        return organizationRepository.findAll().stream().map(this::toDto).toList();
    }

    @Override
    @Transactional
    public OrganizationDto approveOrganization(Long organizationId, String adminEmail, String remarks) {
        return updateOrganizationVerification(organizationId, adminEmail, VerificationStatus.APPROVED, remarks);
    }

    @Override
    @Transactional
    public OrganizationDto rejectOrganization(Long organizationId, String adminEmail, String remarks) {
        return updateOrganizationVerification(organizationId, adminEmail, VerificationStatus.REJECTED, remarks);
    }

    private OrganizationDto updateOrganizationVerification(Long organizationId, String adminEmail,
                                                         VerificationStatus status, String remarks) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));
        User adminUser = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
        Admin admin = adminRepository.findByUserUserId(adminUser.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Admin profile not found."));

        org.setVerificationStatus(status);
        org.setVerifiedByAdmin(admin);
        org.setVerificationRemarks(remarks);
        org.setVerifiedAt(LocalDateTime.now());
        return toDto(organizationRepository.save(org));
    }

    @Override
    public List<UserSummaryDto> getAllUsers() {
        return userRepository.findAll().stream().map(u -> {
            UserSummaryDto dto = new UserSummaryDto();
            dto.setUserId(u.getUserId());
            dto.setFullName(u.getFullName());
            dto.setEmail(u.getEmail());
            dto.setPhone(u.getPhone());
            dto.setRole(u.getRole().name());
            dto.setArea(u.getArea());
            dto.setEmailVerified(u.isEmailVerified());
            dto.setCreatedAt(u.getCreatedAt());
            if (u.getAssignedCoordinator() != null) {
                dto.setAssignedCoordinatorId(u.getAssignedCoordinator().getCoordinatorId());
                dto.setAssignedCoordinatorName(u.getAssignedCoordinator().getUser().getFullName());
            }
            return dto;
        }).toList();
    }

    @Override
    public Map<String, Object> getOverviewStats() {
        List<Organization> orgs = organizationRepository.findAll();
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalOrganizations", orgs.size());
        stats.put("pendingVerifications", orgs.stream().filter(o -> o.getVerificationStatus() == VerificationStatus.PENDING).count());
        stats.put("approvedOrganizations", orgs.stream().filter(o -> o.getVerificationStatus() == VerificationStatus.APPROVED).count());
        stats.put("rejectedOrganizations", orgs.stream().filter(o -> o.getVerificationStatus() == VerificationStatus.REJECTED).count());
        stats.put("totalUsers", userRepository.count());
        return stats;
    }

    private OrganizationDto toDto(Organization org) {
        OrganizationDto dto = new OrganizationDto();
        dto.setOrganizationId(org.getOrganizationId());
        dto.setUserId(org.getUser().getUserId());
        dto.setOrganizationName(org.getOrganizationName());
        dto.setRegistrationNumber(org.getRegistrationNumber());
        dto.setOrganizationType(org.getOrganizationType());
        dto.setAddress(org.getAddress());
        dto.setContactPerson(org.getContactPerson());
        dto.setEmail(org.getUser().getEmail());
        dto.setPhone(org.getUser().getPhone());
        dto.setEmailVerified(org.getUser().isEmailVerified());
        dto.setVerificationStatus(org.getVerificationStatus().name());
        dto.setVerificationRemarks(org.getVerificationRemarks());
        dto.setVerifiedAt(org.getVerifiedAt());
        return dto;
    }
}
