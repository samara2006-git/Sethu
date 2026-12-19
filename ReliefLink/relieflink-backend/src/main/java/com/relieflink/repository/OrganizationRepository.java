package com.relieflink.repository;

import com.relieflink.entity.Organization;
import com.relieflink.entity.enums.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByUserUserId(Long userId);
    boolean existsByRegistrationNumber(String registrationNumber);
    List<Organization> findByVerificationStatus(VerificationStatus status);
}
