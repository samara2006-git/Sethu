package com.relieflink.repository;

import com.relieflink.entity.ResourceOffer;
import com.relieflink.entity.enums.ResourceStatus;
import com.relieflink.entity.enums.VerificationStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ResourceOfferRepository extends JpaRepository<ResourceOffer, Long> {

    List<ResourceOffer> findByOrganizationOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    @Query("SELECT r FROM ResourceOffer r WHERE r.availableQuantity > 0 " +
           "AND r.status IN :statuses " +
           "AND (r.expiryDate IS NULL OR r.expiryDate >= :today) " +
           "AND r.organization.verificationStatus = :orgStatus")
    List<ResourceOffer> findAvailableActiveOffers(@Param("today") LocalDate today,
                                                  @Param("statuses") List<ResourceStatus> statuses,
                                                  @Param("orgStatus") VerificationStatus orgStatus);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM ResourceOffer r WHERE r.offerId = :offerId")
    Optional<ResourceOffer> findByIdForUpdate(@Param("offerId") Long offerId);

    List<ResourceOffer> findByStatus(ResourceStatus status);
}
